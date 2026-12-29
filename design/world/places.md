# Places

The kinds of place a road can lead to, the conditions that can lie over them, and the way to make more. Written from `places.js` by `make-places.js`: change the data, not this page.

A place is where a road leads. It decides which enemies, wares and events can appear, and it has **one law** that holds for the whole stay. A stay is three to seven steps: the fight at the gate, then columns that alternate between places to go and fights, then the guardian at the way out, and after the guardian a parting that closes the stay. A place to go is a set of doors (take one, the others close), a single service, or an unknown.

**Reading an entry.** The line under the name is what the road card says in italics. *On the road card* is what the player is shown before choosing the road: kinds of gain and risk, never numbers. *The law* is rules text. *The guardian* is the harder fight at the way out, and its twist is what makes that fight belong to this place. *The parting* is the event after it. Enemies marked \* are new and are listed under [New opponents](#new-opponents); the rest are in `design/combat/opponents.md` or in the playable road.

**Tiers.** How often a kind lies on the roads: Common (grey), Uncommon (blue, marked U), Rare (gold, R), Legendary (ember, L: a rare, named kind that a long run will usually meet once), Mythic (black opal and royal purple, M: one named place, with a condition on finding it).

## Contents

- [All kinds by family and depth](#all-kinds-by-family-and-depth)
- [The kinds](#the-kinds): [Town](#town), [Hold](#hold), [Holy](#holy), [Wild](#wild), [Ruin](#ruin), [War](#war), [Under](#under), [Water](#water), [Uncanny](#uncanny), [Outcast](#outcast)
- [New opponents](#new-opponents)
- [States](#states)
- [Making a new place](#making-a-new-place): [the recipe](#the-recipe), [law mechanisms](#law-mechanisms), [a good law](#a-good-law), [depth](#how-depth-changes-a-place), [partings](#partings)

## All kinds by family and depth

Empty cells are gaps. A kind of any depth is built at the depth of the road it lies on.

| Family | Early | Mid | Late | Any depth | Kinds |
|---|---|---|---|---|---|
| **Town** | Hamlet, Village | Walled city (U), Port (U) | Old capital (L) | Market town | 6 |
| **Hold** | Toll bridge, Watchtower (U) | Keep, Garrison, Tourney field (R) | Castle (U) | (none) | 6 |
| **Holy** | Wayside shrine, Hermitage (U) | Abbey | Cathedral close (U), Penitents’ stair (L) | Pilgrim road | 6 |
| **Wild** | King’s forest, Heath | Moor, Fen | Wolf-wood, Mountain pass | (none) | 6 |
| **Ruin** | Barrow field | Fallen hall (U), Drowned village (U) | Dead city (R), The Hollow Court (M) | Old road | 6 |
| **War** | Gallows hill, Burnt land | Battlefield, Siege camp (U) | Sacked town (U) | (none) | 5 |
| **Under** | Cave | Mine, Cistern (U) | Catacomb (U), Sunk abbey (R) | (none) | 5 |
| **Water** | Ford, Ferry (U) | Wreckers’ coast, Salt marsh (U), Wreck (U) | Ice road (U) | (none) | 6 |
| **Uncanny** | (none) | Witch-wood (U), The house that was not there (L) | The Dead Men’s Fair (M) | Standing stones (U), Crossroads (U) | 5 |
| **Outcast** | Outlaw camp | Leper house (U), Plague village, Fair of thieves (U) | Liberty (U) | (none) | 5 |
| **All** | 15 | 22 | 14 | 5 | 56 |

| | Common | Uncommon | Rare | Legendary | Mythic | All |
|---|---|---|---|---|---|---|
| Kinds of place | 26 | 22 | 3 | 3 | 2 | 56 |
| States | 10 | 14 | 1 | 0 | 1 | 26 |

Laws that cut both ways: 43. Laws that only help: 7. Laws that only hurt: 6. Length of stay: 2 of 3 steps, 6 of 4 steps, 21 of 5 steps, 14 of 6 steps, 13 of 7 steps.

Marked as the best of the catalogue: [Old road](#old-road), [Fallen hall](#fallen-hall), [The Hollow Court](#hollow-court), [Ferry](#ferry), [Wreck](#wreck), [Standing stones](#standing-stones), [The house that was not there](#house-not-there), The lord is dead (a state).

## The kinds

### Town

*Where people still live together, and what that costs.*

<a id="hamlet"></a>
#### Hamlet

*Forty souls, one well, and no change for silver.*

`hamlet` · Town · Early · Common · 4 steps · danger 1

**On the road card.** Rest, mending, small troubles. Coin is little use here; a strong back is. It may hold: Rest, Mending, A follower, Rumours.

**The law: A day’s work.** Nobody here has change for silver. Every price in the hamlet is paid in labour: 1 Health for each 3 coin asked, rounded up. Coin buys nothing.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `price-in-body`.
- On the sheet: Health is the purse, so a high maximum Health is wealth and a hurt character is poor. Labour cannot take you below 1 Health. Once in the stay a follower may work in your place: the price is paid, and their card is out of your next fight.

**The stay.** gate → places → places → way out.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Well-Head | unknown | Gossip, a child nobody claims, now and then worse | Choice |
| The Reeve’s Barn | service | A bed in the straw, and a Wound seen to | Price |
| The Forge | service | A plain blade, a mended strap, an old soldier’s one lesson | Price |
| The Boundary Stone | door | A quarrel to judge: a favour, or a grudge | Choice |
| The Threshing Floor | door | A wrestling match for a name, a meal for the loser | Wager |
| The Midwife’s House | service | Salve, and what she knows about everyone | Price |
| The Common | unknown | A stray dog, a stranger, a strip nobody will plough | Choice |

**The gate: The Lane In.** A man in the hedge who has not eaten since the war. Bars it: The Starved Deserter, The Beggar King’s Boys, The Footpad.

**The guardian: The Far Field.** Whoever the hamlet is more afraid of than you. Bars it: The Poacher, The Drunk Knight, The Bailiff’s Men.

- Twist: The hamlet watches from the hedge. For each price you paid here in labour, one of them comes out to stand behind you: 2 Guard at the start of every round, each.

**The parting: What there is.** They have nothing, and give it. Your maximum Health rises by 1 for each price you paid here in labour, to 3 at most. If you paid none, the reeve nods, and that is all.

- On the card: The hamlet’s thanks, in the only coin it has. Mechanism: `labour-repaid`.

**Enemies inside.** The Starved Deserter, The Beggar King’s Boys, The Footpad, The Cutpurse and Her Brother, The Hedge-Witch.

**Names.** Harrow, Netherby, Dunthorpe, Crowstead, Ashwick, Withern, Mireham, Oldstead, Rookby, Sallowden.

**Leads to.** Village, Market town, King’s forest, Heath, Ford, Wayside shrine, Gallows hill, Barrow field. **Reached from.** Village, Toll bridge, Wayside shrine, Hermitage, Pilgrim road, King’s forest, Heath, Fen, Barrow field, Old road, Drowned village, Burnt land, Ford, Wreckers’ coast, Salt marsh, Wreck, Crossroads, Witch-wood, Outlaw camp, Plague village.

<a id="village"></a>
#### Village

*A church, a mill, a reeve, and a long memory for strangers.*

`village` · Town · Early · Common · 6 steps · danger 1

**On the road card.** A mill, a reeve’s court, a brawl for a purse. Nobody dies inside the bounds. It may hold: Rest, Trade, Coin, Rumours.

**The law: The reeve’s peace.** No killing inside the bounds. Every fight between the gate and the way out is to first blood: whoever loses 10 or more Health in one round has lost. Nobody dies, and the loser pays the winner 8 coin.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `first-blood`.
- On the sheet: One clean exchange decides it. A heavy blow or a stack of Hex wins outright, and a slow deck must guard every round until it can strike. An enemy beaten this way is broken, not slain: Ransom pays, Guilt does not come. Your own Wound line still stands at 7.

**The stay.** gate → places → fight → places → fight → way out. Two fights under the peace. The second runs straight on to the bridge, where the peace stops. Fights at: The Green, The Alehouse Yard.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Mill | service | Flour, a bed in the loft, the miller’s thumb on the scale | Price |
| The Reeve’s Court | door | A fine to pay, a case to plead, a writ to carry | Deal |
| The Alehouse | door | A wager, a rumour, a hand for hire | Wager |
| The Churchyard | unknown | A burial, a confession, something dug up | Choice |
| The Smithy | service | Gear bought or mended | Price |
| The Pound | unknown | A stray: a dog, a horse, a child | Choice |
| The Tithe Barn | door | Grain to guard, or to lift | Check |

**The gate: The Bounds.** The reeve’s men want to know your business. All of it. Bars it: The Bailiff’s Men, The Toll-Men, The Cutpurse and Her Brother.

**The guardian: The Mill Bridge.** Outside the bounds, the peace is nobody’s concern. Bars it: The Drunk Knight, The Poacher, The Hedge Knight.

- Twist: The peace ends at the bridge. This is the one fight of the stay that is to the end, and he carries every fine the village took today: 8 coin more in his purse for each fight fought inside.

**The parting: The reeve’s reckoning.** The reeve counts your stay aloud: a mark for you for each fight inside won at first blood without a Foul card, a mark against for each foul choice or broken bargain. More for than against: you are named a friend of the village, and a bed and a mending are free in every hamlet and village for the rest of the road. More against: a fine of 10 coin. Even: he wishes you a short road.

- On the card: The reeve says, before everyone, what kind of stranger you were. Mechanism: `judgement`.

**Enemies inside.** The Beggar King’s Boys, The Drunk Knight, The Cutpurse and Her Brother, The Road Preacher, The Footpad, The Fair’s Champion.

**Names.** Thornby, Kettlewick, Aldersham, Yarrowden, Longstead, Stonethorpe, Elderwick, Coldham, Marrowby, Quillham.

**Leads to.** Hamlet, Market town, Abbey, Keep, King’s forest, Ford, Old road, Battlefield. **Reached from.** Hamlet, Market town, Toll bridge, Keep, Tourney field, Wayside shrine, Abbey, King’s forest, Old road, Gallows hill, Battlefield, Ford, Ferry, Crossroads, Outlaw camp.

<a id="market-town"></a>
#### Market town

*Everything is for sale, and some of it is real.*

`market-town` · Town · Any depth · Common · 5 steps · danger 2

**On the road card.** Trade, a lesson, a bed. Trouble here can be paid to go away. It may hold: Trade, Gear, A card, Rest, Mending.

**The law: The peace of the market.** Steel stays sheathed inside the walls. Once during your stay, a fight can be bought off for 40 coin.

- Holds: after the gate fight, the way out included. Helps. Mechanism: `buy-off`.
- On the sheet: A fight bought off pays no spoils and teaches nothing, and the way out can be bought like any other. The Branded pay a quarter more, as for everything. For Hire loses its 4 coin with the fight.
- By depth: Mid: 40 coin. Early: 30. Late: 60, and the Reeve’s Champion remembers it.

**The stay.** gate → places → fight → places → way out. Seven steps in late depth: a second fight and a third column of places. Fights at: The Back Lanes, The Fighting Pit.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Stalls | service | Wares, gear, a card | Price |
| The Well | unknown | Whoever is waiting there for someone like you | Choice |
| The Leech’s Door | service | A Wound mended, at a price | Price |
| The Shrine | unknown | A saint, a beggar, a hand in your purse | Choice |
| The Guildhall Vault | door | What the guilds lock up, and who watches it | Venture |
| The Fencing-Master’s Yard | service | A lesson that hurts | Price |
| The Counting-House | door | A loan, a debt bought, a ledger altered | Deal |
| The Knucklebone Tables | door | The house always wins. You are not playing the house | Wager |

**The gate: The Gate.** They take what the gate is worth to you. Bars it: The Toll-Men, The Cutpurse and Her Brother, The Bailiff’s Men, The Tax Farmer and His Guard.

**The guardian: The Way Out.** The town’s man, paid to see strangers off. Bars it: The Reeve’s Champion\*, The Pit’s Favourite, The Thief-Taker, The Headsman, The Champion of the Lists, The Lord’s Champion.

- Twist: The town’s own man. He fights you as the town found you: if you bought off a fight inside, he opens with 14 Guard; if you bought none, he breaks at 15 Health, not 8.

**The parting: The closing bell.** The market is closing. Every service you did not use during the stay offers you one thing now, at half its price. Buy any, all, or none.

- On the card: The stalls you walked past make their last offers. Mechanism: `unsold-at-half`.

**Enemies inside.** The Cutpurse and Her Brother, The Beggar King’s Boys, The Knife-Man, The Pit’s Favourite, The Duellist, The Fair’s Champion, The Bailiff’s Men.

**Names.** Coldbury, Ravengate, Wolfmarket, Dunbury, Greygate, Ashbury, Kettlemere, Stonemarket, Rookmarket, Elderbury.

**Leads to.** Village, Walled city, Port, Keep, Toll bridge, Abbey, Fair of thieves, Old road, Pilgrim road. **Reached from.** Hamlet, Village, Walled city, Port, Toll bridge, Keep, Tourney field, Pilgrim road, Abbey, Old road, Gallows hill, Mine, Ferry, Crossroads, Leper house, Fair of thieves.

<a id="walled-city"></a>
#### Walled city

*Ten thousand people, and one gate that still closes.*

`walled-city` · Town · Mid · Uncommon · 7 steps · danger 2

**On the road card.** The best gear and the best leeches. Your steel is sealed at the gate. It may hold: Gear, A card, Mending, Trade, Something worse.

**The law: Peace-bonded.** At the gate the watch seals your steel. Your 3 strongest attack cards (highest tier, then highest cost) are out of your deck for every fight inside the walls, and come back for the way out. Nobody inside may draw freely either: enemies within the walls deal 3 less with every attack.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `cards-sealed`.
- On the sheet: Curses, tricks, guards and companions are not steel, so a Crone walks in whole and a Sworn walks in half-armed. A Forged Seal or Presence 4 keeps one of the three unsealed. A weapon’s signature card is sealed first.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The Shambles, The Wall Walk.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Cloth Hall | service | Gear of a better kind, at a city price | Price |
| The Guild of Leeches | service | Wounds, the Pox, and what it costs | Price |
| The Moneylenders’ Row | door | Coin now, a Debt later | Deal |
| The Watch-House | door | A bounty to take, a fine to pay, a man to bail | Choice |
| The Fencing School | service | A card taught, a bad habit unlearned | Price |
| The Minster Steps | unknown | Beggars, preachers, and whoever works the crowd | Choice |
| The Sinks | unknown | What the city keeps below its streets | Venture |
| The Scriveners’ Lane | door | A forged seal, a letter to carry, a name looked up | Deal |

**The gate: The Barbican.** A sergeant, a brazier, and a pot of sealing wax. Bars it: The Bailiff’s Men, The Sergeant-at-Arms, The Tax Farmer and His Guard.

**The guardian: The Postern.** Your steel is handed back. You will want it. Bars it: The Thief-Taker, The Free Company’s Captain, The Assassin\*.

- Twist: Your steel is handed back at the postern, and you have missed it: the three sealed cards are in your first hand. Word of what they are has gone ahead of you: he opens with 10 Guard.

**The parting: The freedom of the city.** For 20 coin, take the mark of one guild, for the rest of the road. Armourers: gear costs a fifth less everywhere. Leeches: every mending costs 2 less. Scriveners: once in each place, one check on Wits or Presence is passed without asking.

- On the card: A guild will sell you its mark, and what the mark is worth. Mechanism: `guild-mark`.

**Enemies inside.** The Knife-Man, The Cutpurse and Her Brother, The Duellist, The Grey Sister, The Beggar King’s Boys, The Sergeant-at-Arms, The Pit’s Favourite.

**Names.** Carrowgate, Greyminster, Kingsgarth, Blackminster, Ravenmoot, Marrowgate, Elderholm, Wenlow, Highgarth.

**Leads to.** Market town, Port, Cathedral close, Castle, Cistern, Old road, Liberty, Old capital, Siege camp. **Reached from.** Market town, Port, Old capital, Tourney field, Castle, Cathedral close, Old road, Siege camp, Cistern, Catacomb, Crossroads, Liberty.

<a id="port"></a>
#### Port

*Salt, tar, and a customs man with clean hands.*

`port` · Town · Mid · Uncommon · 5 steps · danger 2

**On the road card.** Goods from everywhere, hands for hire, passage by sea. The customs man counts your purse. It may hold: Trade, Gear, A follower, Rumours, Passage.

**The law: Customs.** Declare your purse at the gate and pay 1 coin in every 10 you declare. Inside the port you can spend only what you declared. Coin you earn inside is yours to spend freely, and pays no duty.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `declare-purse`.
- On the sheet: A wager on your own appetite: declare low and the best thing on the quay may be out of reach. Undeclared coin is sealed until the way out. With Finesse 4, a Forged Seal, or a thief among your followers, 15 coin goes past the customs man unseen. The Branded are searched: they declare everything.

**The stay.** gate → places → fight → places → way out. Fights at: The Rope-Walk, The Low Quay.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Customs House | door | A seized cargo for sale, a duty to dodge, a writ | Deal |
| The Chandlers’ Quay | service | Rope, lantern, salve, goods for the pack | Price |
| The Crane Wharf | door | A load on the treadwheel crane: work, cargo, or something dropped | Check |
| The Sailors’ Rest | door | Hands for hire, a wager, news of far roads | Wager |
| The Factor’s Office | service | Passage by sea: the next roads drawn from any coast | Price |
| The Fish Stairs | unknown | What the tide and the press-gang leave | Choice |
| The Shipwrights’ Yard | service | A shield, a hull’s worth of nails, gear mended | Price |
| The Hulks | unknown | Men kept below decks, and the reason | Choice |

**The gate: The Customs Gate.** He will count it twice. He is paid by the count. Bars it: The Toll-Men, The Tax Farmer and His Guard, The Sergeant-at-Arms.

**The guardian: The Harbour Mouth.** Whoever came in on the tide looking for cargo. Bars it: The Jarl and His Hearth-Men, The Slaver and His Crew\*, The Free Company’s Captain, The Creditor.

- Twist: Word goes from the customs house to the harbour mouth. For each 20 coin you declared at the gate, whoever waits there has 5 more Health, and 5 more coin on him when he falls.

**The parting: A share in a voyage.** Before you leave you may buy a share in a voyage: any sum up to 30 coin. At the third place from here, if you reach it, a factor’s man finds you and pays it back doubled.

- On the card: A factor will take your coin to sea, and bring back more, if you are there to meet it. Mechanism: `invest-for-later`.

**Enemies inside.** The Cutpurse and Her Brother, The Knife-Man, The Drowned Man, The Reavers, The Pit’s Favourite, The Slaver and His Crew\*.

**Names.** Saltmere, Sallowhaven, Corbiestaithe, Wrackmouth, Blackstaithe, Gullhaven, Tarhaven, Sorrowmouth, Eelhithe, Marrowhithe.

**Leads to.** Wreckers’ coast, Salt marsh, Ferry, Market town, Walled city, Wreck, Fair of thieves, Toll bridge. **Reached from.** Market town, Walled city, Old road, Cistern, Ferry, Wreckers’ coast, Salt marsh, Wreck, Ice road, Crossroads, Fair of thieves, Liberty.

<a id="old-capital"></a>
#### Old capital

*Two banners on one wall, and the crown under neither.*

`old-capital` · Town · Late · Legendary · 7 steps · danger 3

**On the road card.** Rare arms, office, the tombs of kings. Two masters: you wear one badge or pay for none. It may hold: Gear, A relic, A card, Mending, A title, Something worse.

**The law: Two badges.** At the gate, pin on 1 badge of 2, or none; it cannot be changed. The Regent’s: every price is halved, and you fight only the Bishop’s people. The Bishop’s: mending and the lifting of burdens are free, and you fight only the Regent’s men. Bare: every price is doubled, both sides are in the pool, and each side pays you 8 coin for a fight won against the other.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `choose-a-law`.
- On the sheet: The Regent’s men serve a lord and wear Armour; the Bishop’s people are Fearless and sing. Choose by your deck as much as by your purse: Fear and a Forged Seal work on one side only, heavy blows and Hex on the other. The Oathbound wears the badge of whoever holds the oath, or none.
- Condition: There is one old capital. It is met once in a run at the most.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The Processional Way, The Bridge of Heads, The Old Exchequer.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Empty Throne | unknown | A crown’s leavings, a claim, something sitting where no one should | Choice |
| The Mint | door | Coin, clipped or true, and the dies that strike it | Venture |
| The Regent’s Table | door | Office, a writ, a bounty, a place at court | Deal |
| The Bishop’s Almonry | service | Mending, and burdens lifted | Price |
| The Armourers’ Street | service | Rare harness and blades | Price |
| The College of Heralds | service | A name recorded, a lesson, a lineage bought | Price |
| The Royal Tombs | unknown | Kings buried with more than they needed | Venture |
| The Lists | door | A stake against a champion | Wager |

**The gate: The King’s Gate.** Two sets of guards, watching each other more than you. Bars it: The Sergeant-at-Arms, The Deacon and His Choir, The Thief-Taker.

**The guardian: The Traitors’ Gate.** Whichever side you did not choose has had time to hear of it. Bars it: The Lord’s Champion, The Flayed Prior, The Inquisitor’s Mute, The Last Lord.

- Twist: The side you did not choose sends its best. The side you chose sends one man to stand with you: a companion card for this fight, which deals 6 or gives 6 Guard. Bare of a badge, nobody sends anyone.

**The parting: An audience.** The Regent’s badge earns a title: you leave Landed. The Bishop’s token earns absolution: every Guilt and Shame leaves your deck. Bare, neither will see you, and you have learned to keep your own counsel: your Nerve holds 1 more.

- On the card: Whoever you served receives you. One grants standing, the other forgiveness. Mechanism: `audience`.

**Enemies inside.** The Sergeant-at-Arms, The Men-at-Arms\*, The Thief-Taker, The Free Company’s Captain, The Tax Farmer and His Guard, The Deacon and His Choir, The Grey Sister, The Flagellants\*, The Pale Saint, The Assassin\*.

**Names.** Kingsrest, Aldcrown, Thronemoot, Old Wend, Highmoot, Crownhithe, Dunmoot, Sorrowgate.

**Leads to.** Castle, Cathedral close, Liberty, Catacomb, Dead city, Sacked town, Old road, Walled city. **Reached from.** Walled city, Castle, Cathedral close, Old road, Dead city, The Hollow Court, Sacked town, Cistern, Catacomb, Crossroads, Liberty.

### Hold

*Walls, and the men paid to stand on them.*

<a id="toll-bridge"></a>
#### Toll bridge

*One way across, and a man paid to count what crosses.*

`toll-bridge` · Hold · Early · Common · 3 steps · danger 1

**On the road card.** A crossing and little else. The toll is reckoned on what you carry. It may hold: Rumours, Rest, Something laid down, Trade.

**The law: By the head and by the load.** The toll is counted on what you carry. Before the way out, pay 1 coin for every card in your fight deck and 3 for every follower. For each 5 coin you are short, the bridge-reeve keeps a card: the newest in your deck first.

- Holds: after the gate fight, the way out included. Hurts. Mechanism: `tax-on-deck`.
- On the sheet: A lean deck crosses cheap, and every card taken on the bridge raises the bill. Burdens are counted as cards and he will not take one in payment. A card laid down here saves a coin on top of what it does for the deck.

**The stay.** gate → places → way out.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Toll-House | service | A card laid down for a fee, and a stamped pass | Price |
| The Bridge Chapel | service | A blessing for the crossing, a burden heard | Price |
| The Carters’ Inn | door | A bed, a wager, news of both banks | Choice |
| Under the Arches | unknown | Those who cross without paying | Choice |
| The Pedlar’s Pitch | door | A tray of small things, and one wrapped thing | Price |
| The Weigh-Beam | door | Goods to carry over for somebody, for a share | Deal |

**The gate: The Chain.** A chain, three staves, and a toll that went up this morning. Bars it: The Toll-Men, The Footpad.

**The guardian: The Far Bank.** A second collector, with no office and a maul. Bars it: The Toll-Breaker\*, The Drunk Knight, The Sergeant-at-Arms.

- Twist: Guard above 10 is wasted on his maul. If you paid the toll in full he has no quarrel worth dying for, and breaks at half Health. If the reeve kept cards of yours, they are in the Toll-Breaker’s belt: beat him and they come back.

**The parting: A stamped pass.** If you paid the whole toll in coin, your pass is stamped. Show it at the gate of the next town or hold: there is no gate fight, and no spoils from one. If the reeve kept a card, there is no stamp.

- On the card: Paid in full, the reeve’s stamp is good at one more gate. Mechanism: `gate-pass`.

**Enemies inside.** The Toll-Men, The Cutpurse and Her Brother, The Footpad, The Starved Deserter.

**Names.** Gallowbridge, Longspan, Chainbridge, Grey Toll, Mirebridge, Stonearch, Wolfbridge, Kettle Toll, Sorrow Bridge, Widow’s Span.

**Leads to.** Market town, Village, Keep, Ford, King’s forest, Old road, Hamlet, Ferry. **Reached from.** Market town, Port, Keep, Pilgrim road, Old road, Ford, Ferry, Outlaw camp, Fair of thieves.

<a id="watchtower"></a>
#### Watchtower

*Built to watch a border that has since moved.*

`watchtower` · Hold · Early · Uncommon · 4 steps · danger 2

**On the road card.** A climb, a fight on every stair, and a long view of the roads beyond. It may hold: Rumours, Gear, Rest.

**The law: From the top.** There is one stair: fights, with a single room between, and no way out but the top. Win the top and you see the land: the next roads are 4, not 3, each with its gate enemy, its law and its state shown, and you may have 1 of the 4 drawn again.

- Holds: from the gate fight to the way out. Helps. Mechanism: `next-roads`.
- On the sheet: The stay pays in knowledge, not goods: it is worth most to a character with a plan and an ambition to route for. The Sight already sees two roads on; with it, two of the four may be drawn again.

**The stay.** gate → places → fight → way out. One room, then two fights back to back: the tower gives no second rest. Fights at: The Second Stair.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Guardroom | service | A cot, a brazier, a Wound bound | Price |
| The Arms Chest | door | A crossbow nobody claimed, a shield, bolts | Check |
| The Signal Fire | door | Light it, and something answers | Choice |
| The Captain’s Roll | unknown | Who came this way, and who did not come back | Choice |
| The Store Cellar | unknown | Stores, a prisoner, something left to starve | Choice |
| The Pigeon Loft | service | A message sent ahead: a favour waiting at the next hold or town | Price |

**The gate: The Door at the Foot.** Nobody told him the border had moved. Bars it: The Lost Soldier, The Starved Deserter, The Levy\*.

**The guardian: The Top.** He can see you coming for the whole of the stair. Bars it: The Black Fletcher, The Crossbowmen\*, The Hedge Knight.

- Twist: He shoots down the stair. In round 1 his bolt lands before you play a card; from round 2 he is a man with a knife on a narrow roof.

**The parting: The captain’s strongbox.** Besides the view, the top holds the tower’s strongbox. Take one: the crossbow nobody claimed (gear), the pay chest (25 coin), or the captain’s roll (the state of every place on the next roads, and of the roads after those).

- On the card: The tower’s chest, with room in your pack for one thing out of it. Mechanism: `one-of-three-kinds`.

**Enemies inside.** The Lost Soldier, The Starved Deserter, The Black Fletcher, The Crossbowmen\*, The Levy\*.

**Names.** Greywatch, Crowsperch, The Lone Finger, Coldbeacon, Wolfwatch, Farsight, Ravenperch, The Marchstone, Bleak Tor, Widow’s Watch.

**Leads to.** Keep, Garrison, Heath, Moor, Mountain pass, Battlefield, Old road, Barrow field. **Reached from.** Heath, Moor, Mountain pass, Old road, Ice road.

<a id="keep"></a>
#### Keep

*Forty men, one well, and pay three months behind.*

`keep` · Hold · Mid · Common · 5 steps · danger 2

**On the road card.** Drill, an armoury, work for a fighter. The castellan lends a card to those who will use it. It may hold: A lesson, Gear, A card, A follower, Coin.

**The law: Lent arms.** At the gate the castellan lends you one card of three from his armoury. It is in your deck while you are here. Play it at least once in every fight inside his walls, the way out included, and it is yours. Miss one fight and it goes back on the rack, with 5 coin for the wear.

- Holds: after the gate fight, the way out included. Helps. Mechanism: `lent-card`.
- On the sheet: A thin deck sees the card in every fight; a fat one must dig for it, and Nerve is the shovel. A quick kill is no kindness: finish an enemy before the card comes up and it is lost. The three offered lean to guard cards and Oaths.

**The stay.** gate → places → fight → places → way out. Fights at: The Outer Ward, The Postern.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Drill Yard | service | Might or Finesse, taught the hard way | Price |
| The Armoury | service | What the dead no longer need | Price |
| The Castellan’s Table | door | A bounty, a writ, a hearing | Deal |
| The Stocks | unknown | A deserter with a story, a man worth buying out | Choice |
| The Barracks | service | A cot, and a blade for hire | Price |
| The Chapel of Arms | door | An oath to swear, or to witness | Choice |
| The Undercroft | unknown | Stores, prisoners, a sealed door | Venture |

**The gate: The Gatehouse.** A sergeant with a low opinion of travellers. Bars it: The Bailiff’s Men, The Sergeant-at-Arms, The Hedge Knight.

**The guardian: The Sally Port.** He sends you out against what the keep is afraid of. Bars it: The Reavers, The Oath-Breaker, The Jarl and His Hearth-Men, The Free Company’s Captain.

- Twist: You go out by the sally port with the castellan’s men on the wall above. If the lent card is in your hand, it costs nothing to play in this fight.

**The parting: Paid off.** The castellan pays what the keep owes you. Take 20 coin, or one of his men: a Hired Blade who follows you and asks no pay until you have passed the next way out.

- On the card: The castellan settles: in silver, or in a man he can spare. Mechanism: `coin-or-man`.

**Enemies inside.** The Sergeant-at-Arms, The Hedge Knight, The Duellist, The Drunk Knight, The Men-at-Arms\*, The Reavers.

**Names.** Greyhold, Ironguard, Harrow Keep, Stonehold, Wolfguard, Coldkeep, Blackhold, Ravenkeep, Dun Tower, Witherhold.

**Leads to.** Village, Market town, Garrison, Castle, Tourney field, Battlefield, King’s forest, Moor, Toll bridge, Mine. **Reached from.** Village, Market town, Toll bridge, Watchtower, Garrison, Tourney field, Castle, King’s forest, Moor, Old road, Fallen hall, Mine.

<a id="garrison"></a>
#### Garrison

*A wall of shields is only as brave as its worst man.*

`garrison` · Hold · Mid · Common · 5 steps · danger 2

**On the road card.** Arms sold by weight, drill, a captain’s pay. Inside, you fight in the line. It may hold: Gear, A lesson, A follower, Coin.

**The law: In the line.** Here you fight in rank. In every fight you may play no more than 3 cards a round, and you begin every round with 5 Guard from the men either side of you.

- Holds: after the gate fight, the way out included. Cuts both ways. Mechanism: `cards-per-round`.
- On the sheet: Three cards a round makes a card that costs nothing worth less and a card that costs 2 worth more: quick hands starve, heavy blows eat. Companions’ cards count toward the three. With Presence 4 you are given the centre of the line: 7 Guard, not 5.

**The stay.** gate → places → fight → places → way out. Fights at: The Palisade, The Ditch.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Quartermaster | service | Shields, spears, mail, sold by weight | Price |
| The Muster Field | service | Drill: a guard card, or Might | Price |
| The Sutlers’ Row | door | Drink, dice, salve, a camp-follower’s news | Wager |
| The Punishment Post | unknown | A flogging to stop, to watch, or to take | Choice |
| The Captain’s Tent | door | Pay for a fight nobody else wants | Deal |
| The Farrier | service | Boots, straps, a Wound closed with hot iron | Price |
| The Engine Park | door | A catapult to crew: a stone thrown at whatever bars the way out | Check |

**The gate: The Picket.** Six frightened men with spears, and one who is not frightened. Bars it: The Levy\*, The Bailiff’s Men, The Sergeant-at-Arms.

**The guardian: The Breach in the Wall.** What the wall was built against, coming through it. Bars it: The Reavers, The Free Company’s Captain, The Jarl and His Hearth-Men.

- Twist: The whole line fights it with you. You are still held to 3 cards and still begin each round with 5 Guard, and the men either side deal 4 to the enemy every round. Fall below half Health and the line gives: they stop.

**The parting: Sharing by lot.** Six lots go into a helmet, and you are shown them: 2 of gear, 2 of 10 coin, 2 blank. Draw 3. With Presence 4, draw 4.

- On the card: The spoil of the breach is shared by lot. Soldiers’ luck. Mechanism: `lots-drawn`.

**Enemies inside.** The Levy\*, The Sergeant-at-Arms, The Men-at-Arms\*, The Crossbowmen\*, The Starved Deserter, The Lost Soldier, The Black Fletcher.

**Names.** Marchgarth, Coldmuster, Ironpale, The Long Pale, Spearhold, Wardstone, Mustergate, Harrowmarch, Greymuster, Stakewall.

**Leads to.** Keep, Battlefield, Siege camp, Mountain pass, Moor, Old road, Burnt land, Castle, Mine. **Reached from.** Watchtower, Keep, Mountain pass, Old road, Burnt land, Battlefield, Siege camp, Mine.

<a id="tourney-field"></a>
#### Tourney field

*Forty tents, one field, and every man’s harness on the table.*

`tourney-field` · Hold · Mid · Rare · 5 steps · danger 2

**On the road card.** Harness to win or to lose in the lists. Nobody dies here. It may hold: Gear, A follower, Coin, A wager.

**The law: Three passes.** Every fight on the field lasts 3 rounds, with the enemy’s 3 moves shown from the start. Whoever has lost less Health wins; nobody dies. Before each fight you and your opponent each stake 1 piece of gear, slot for slot: the winner takes both.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `fixed-length-fights`.
- On the sheet: Nine Effort, fifteen cards, three known blows. Hex, Litany and Held cards have no time; every point of Guard is a point of the score. You choose which piece you stake, and the slot decides what you can win. With no gear to stake, the stake is 15 coin. A blow that would kill leaves you at 1 Health, beaten.

**The stay.** gate → places → fight → places → way out. Fights at: The Tilt, The Barriers.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Armourers’ Tents | service | Harness fitted, a lost piece bought back | Price |
| The Heralds’ Table | door | Enter under your own name, a false one, or somebody’s colours | Deal |
| The Betting Rail | door | Coin on yourself, or against | Wager |
| The Surgeons’ Pavilion | service | Wounds dressed between passes | Price |
| The Ladies’ Gallery | unknown | A favour to wear, and the errand that comes with it | Choice |
| The Losers’ Row | door | Forfeit gear going cheap, a squire without a knight | Price |
| The Common Ground | unknown | A brawl of the unhorsed for whatever is on the grass | Venture |

**The gate: The Challenge Shield.** Strike the shield and somebody must answer. Bars it: The Drunk Knight, The Hedge Knight, The Duellist.

**The guardian: The Last Pass.** Forty tourneys. One loss, which he will explain. Bars it: The Champion of the Lists, The Lord’s Champion.

- Twist: The champion stakes the prize harness itself, a Rare piece. You stake everything you won on the field today. Three passes, his moves shown, and a level score goes to him.

**The parting: Ransoms.** Each piece of gear you won on the field may be ransomed back to the man who lost it for 12 coin (20 for a Rare piece), or kept. Decide piece by piece. What you lost may be bought back at the same price.

- On the card: Every man you beat wants his harness back, and will pay. Mechanism: `ransom-the-winnings`.

**Enemies inside.** The Hedge Knight, The Duellist, The Drunk Knight, The Pit’s Favourite, The Oath-Breaker.

**Names.** The Harrow Lists, Kingsmead, The Red Meadow, Lancefield, The Field of Broken Lances, Gauntlet Green, Saint Aldric’s Meadow, Splintermead, Heraldsfield.

**Leads to.** Castle, Keep, Market town, Walled city, Village, Old road, Fair of thieves. **Reached from.** Keep, Castle, Old road, Fair of thieves.

<a id="castle"></a>
#### Castle

*The lord is just. Ask anyone who is still here.*

`castle` · Hold · Late · Uncommon · 6 steps · danger 3

**On the road card.** A lord’s favour, rare arms, an oath. Nothing foul passes in his sight. It may hold: Gear, A follower, A title, Something laid down, A card.

**The law: Before the court.** Everything inside the castle is done in the lord’s sight. Play a Foul card and that fight is forfeit: it ends at once, with no spoils, and you are Branded. Oath cards deal 3 more and block 3 more here.

- Holds: after the gate fight, the way out included. Cuts both ways. Mechanism: `foul-forfeits`.
- On the sheet: A dirty deck has dead cards in the castle; an honest one is paid for it, for once. A foul choice at a door counts as a Foul card. Poison in the pack is found at the gate and held until you leave.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Bailey, The Trial Ground.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Great Hall | door | A hearing, a seat, a quarrel between better men | Deal |
| The Lord’s Armoury | service | Rare arms, for those the steward likes | Price |
| The Chapel | service | An oath sworn, a burden heard and lifted | Price |
| The Solar | unknown | What the lord’s family wants done quietly | Choice |
| The Oubliette | unknown | Someone forgotten on purpose | Choice |
| The Mews and Kennels | service | A hound, and a keeper’s lesson | Price |
| The Steward’s Counting-Room | door | An office to buy, a debt to settle | Deal |
| The Wall | door | Stand a watch for pay | Check |

**The gate: The Drawbridge.** Your name, your business, and your knife, in that order. Bars it: The Sergeant-at-Arms, The Hedge Knight, The Thief-Taker.

**The guardian: The Judgement.** God defends the right. The lord has made sure of God’s champion. Bars it: The Lord’s Champion, The Oath-Breaker, The Gaoler\*, The Last Lord.

- Twist: Trial by combat, before the lord. If no Foul card of yours was seen in the whole stay, God is held to favour you: the champion breaks at 12 more Health. If one was, it is remembered: he has 12 more.

**The parting: The lord’s boon.** Ask one boon: a pardon (the Brand lifted, or one Debt struck out), arms (a Rare piece from his armoury), or a man (a Squire to follow you). Whichever you take, you swear for it: Sworn Man joins your deck and cannot be laid down. It is an Oath card: 1 Effort, gain 8 Guard. While it is in your deck, every Foul card costs you 1 more, anywhere.

- On the card: Kneel and ask. He grants it, and takes your oath for it. Mechanism: `boon-with-oath`.

**Enemies inside.** The Sergeant-at-Arms, The Men-at-Arms\*, The Duellist, The Hedge Knight, The Lord’s Champion, The Gaoler\*.

**Names.** Castle Wend, Dun Carrow, Harrowgard, Blackmantle, Greymantle, Castle Aldric, Thornkeep, Castle Dolour, Ironmantle.

**Leads to.** Old capital, Tourney field, Walled city, Keep, King’s forest, Gallows hill, Siege camp, Cathedral close. **Reached from.** Walled city, Old capital, Keep, Garrison, Tourney field, Cathedral close, King’s forest, Old road, Fallen hall, Gallows hill, Siege camp.

### Holy

*Ground somebody swore was different.*

<a id="wayside-shrine"></a>
#### Wayside shrine

*A saint in a niche, a candle stub, and somebody’s unanswered prayer.*

`wayside-shrine` · Holy · Early · Common · 3 steps · danger 1

**On the road card.** A prayer, a spring, a short stay. Those who kneel first fight better after. It may hold: A blessing, Mending, Rumours, A relic.

**The law: Kneel first.** In any fight at the shrine you may spend the first round on your knees: play no cards that round, and have 4 Effort in every round after it.

- Holds: from the gate fight to the way out. Helps. Mechanism: `kneel`.
- On the sheet: The enemy’s first move is shown before you decide. Kneel through a wind-up or a feint and it is free; kneel through a lance and it is a Wound. Guard from armour still counts while you kneel. The Oathbound kneels for 5 Guard besides.

**The stay.** gate → places → way out.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Niche | service | A prayer: Nerve restored, a Dread lifted | Price |
| The Offering Box | door | Give, or take | Choice |
| The Pilgrim’s Bench | unknown | Whoever is resting there | Choice |
| The Spring | service | Water that mends, they say | Check |
| The Votive Tree | door | Rags, crutches, a blade left in thanks | Choice |
| The Lean-To | unknown | A man who gave up everything and has opinions about it | Choice |

**The gate: The Stile.** The end is coming. He would like it noted that he said so first. Bars it: The Road Preacher, The Resurrection Men, The Footpad.

**The guardian: The Road Beyond.** Somebody leaving faster than a pilgrim should. Bars it: The Relic-Thief\*, The Mad Hermit, The Deacon and His Choir.

- Twist: He is leaving with the saint’s finger. Each round he does not lose 8 Health he is a step further off, and at three steps he is gone with it. A round on your knees is a round he runs.

**The parting: The saint’s finger.** If you broke the thief, you hold the relic. Put it back: your Nerve is full, and holds 1 more until you have passed three more ways out. Or keep it: a relic for the charm slot (once a fight, kneel for a round as the law of the shrine allows, wherever you are), and a Guilt.

- On the card: Something of the saint’s is in your hand. It could go back in the niche. Mechanism: `give-back-or-keep`.

**Enemies inside.** The Road Preacher, The Footpad, The Resurrection Men, The Relic-Thief\*.

**Names.** Saint Hild’s Niche, The Weeping Stone, Our Lady of the Ditch, Saint Neot’s Spring, The Crutch Tree, Saint Ivo at the Stile, The Roadside Martyr, Saint Osyth’s Candle, The Blind Saint, Maren’s Rest.

**Leads to.** Pilgrim road, Hermitage, Abbey, Hamlet, Village, Heath, Barrow field, Old road. **Reached from.** Hamlet, Hermitage, Pilgrim road, Barrow field, Crossroads, Leper house.

<a id="hermitage"></a>
#### Hermitage

*One cell, one man, and thirty years of saying nothing.*

`hermitage` · Holy · Early · Uncommon · 5 steps · danger 1

**On the road card.** Mending and quiet, and a card laid down. You go in alone. It may hold: Something laid down, Mending, A blessing, A lesson.

**The law: Nothing follows you in.** Nothing follows you into the hermitage. Your followers wait at the gate, and so do your Dread, Guilt and Shame: none of those cards is in your deck while you are here. In the quiet your Nerve holds 1 more, and is full at the start of every step.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `left-at-the-gate`.
- On the sheet: One fight on the hill is fought alone and with a clean deck: a haunted character is whole for it, and a well-attended one is not. Wounds and Debts are of the body and the purse and come in with you. What waits at the gate is waiting at the way out.

**The stay.** gate → places → fight → places → way out. Fights at: The Scree.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Cell | service | A card laid down, a lesson in keeping still | Price |
| The Herb Plot | service | A Wound mended, salve | Price |
| The Cold Spring | service | A burden of the mind washed off for good | Price |
| The Cave Behind | unknown | What he came out here to get away from | Choice |
| The Visitor’s Stone | door | One question answered: the road ahead, or yourself | Choice |
| The Bone Shelf | unknown | The hermits before him, and what they kept | Venture |

**The gate: The Goat Track.** Something that lives between him and the village. Bars it: The Hedge-Witch, The Road Preacher, The Wildman\*.

**The guardian: The Descent.** What he keeps out is waiting for whoever leaves. Bars it: The Mad Hermit, The Child on the Road, The Fen Lights.

- Twist: What you left at the gate is waiting there, with what the hermit keeps out. For this fight your followers are back beside you, and your Dread, Guilt and Shame are back in your deck.

**The parting: What did not wait.** When you collect what you left, one of the burdens has gone: choose one Dread, Guilt or Shame, and it is out of your deck for good. If you left none there, the hermit breaks thirty years of silence for one sentence: you are shown everything the next place holds.

- On the card: Not everything you left at the gate is still there. Mechanism: `one-burden-stays`.

**Enemies inside.** The Hedge-Witch, The Road Preacher, The Wildman\*, The Mad Hermit.

**Names.** Brannoc’s Cell, The Stylite’s Rock, Saint Cuth’s Cave, The Silent Croft, Anchor Hole, Rook Scar Cell, Sidwell’s Hollow, The Bare Cell, Neot’s Ledge, Withern Head.

**Leads to.** Wayside shrine, Pilgrim road, Moor, Mountain pass, Heath, Cave, Standing stones, Hamlet. **Reached from.** Wayside shrine, Penitents’ stair, Moor, Wolf-wood, Mountain pass, Cave, Ice road, Standing stones, Crossroads, Witch-wood, Leper house.

<a id="pilgrim-road"></a>
#### Pilgrim road

*Everyone on it will be forgiven. Most are robbed first.*

`pilgrim-road` · Holy · Any depth · Common · 7 steps · danger 2

**On the road card.** Stations, relic-sellers, and a shrine at the end that answers what you gave. It may hold: Mending, A blessing, A card, A relic, A follower.

**The law: Answered in kind.** At each station on the road you may leave one offering: coin, blood (Health), or a card laid down. Beat what bars the shrine and it answers in kind: for every 8 coin left, a Wound is mended; for every 4 Health, your maximum Health rises by 1; for each card, you choose one of three a tier higher.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `offerings-answered`.
- On the sheet: Blood given leaves you weaker for the fights between the stations, so every offering is a wager that you reach the end. Yield at the shrine and the offerings stay where you left them. Burdens cannot be offered as cards. With the Pilgrim among your followers the first answer is doubled.
- By depth: Early: 5 steps, two stations. Late: 7 steps, three stations, and the shrine answers a fourth kind: a follower left at a station returns with a Rare card of their own.

**The stay.** gate → places → fight → places → fight → places → way out. Five steps in early depth, with two stations. Fights at: The Robbers’ Dip, The Narrow Way.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The First Cross | service | An offering box and a monk with a tally | Price |
| The Hospice | service | A bed, bread, feet washed | Price |
| The Relic-Sellers’ Booths | door | A saint’s finger, probably | Deal |
| The Penitents’ Camp | unknown | Flagellants, a preacher, somebody who wants company | Choice |
| The Station of the Stone | service | Carry the stone to the next station: blood given there counts double | Check |
| The Pilgrims’ Ford | unknown | Someone who cannot cross alone | Choice |
| The Badge-Maker | door | A pilgrim’s badge: the doors it opens, the eyes it draws | Price |
| The Last Mile | door | On your knees, or on your feet | Choice |

**The gate: The First Milestone.** The road is holy. The men beside it are not. Bars it: The Footpad, The Road Preacher, The Resurrection Men, The Flagellants\*.

**The guardian: The Shrine Steps.** Whatever stands between the faithful and the bones. Bars it: The Deacon and His Choir, The Flayed Prior, The Pale Saint, The Weeping Saint, The Witchfinder.

- Twist: What bars the shrine has watched the stations. For each station where you left nothing, it has 6 more Health. Leave something at every one and it opens with its lightest move.

**The parting: The vigil.** After the shrine has answered, you may keep the vigil: no healing of any kind reaches you until you have passed the next gate, and one card of your choice is made better (its upgraded form), for good.

- On the card: A night awake before the bones. No rest in it, and something sharpened by it. Mechanism: `vigil-upgrade`.

**Enemies inside.** The Footpad, The Cutpurse and Her Brother, The Road Preacher, The Flagellants\*, The Relic-Thief\*, The Grey Sister, The Knife-Man.

**Names.** The Way of Saint Orran, The Barefoot Road, Hild’s Mile, The Long Penance, The Road of Crutches, Saint Wend’s Way, The Shriving Road, The Candle Road, The Way of Ashes, Martyrs’ Walk.

**Leads to.** Abbey, Cathedral close, Penitents’ stair, Wayside shrine, Market town, Leper house, Hamlet, Toll bridge. **Reached from.** Market town, Wayside shrine, Hermitage, Abbey, Cathedral close, Penitents’ stair, Ferry, Crossroads, Leper house.

<a id="abbey"></a>
#### Abbey

*Bread, bells, and a crypt they would rather you left alone.*

`abbey` · Holy · Mid · Common · 5 steps · danger 2

**On the road card.** Healing, learning, a sealed crypt. No one may be killed on its ground. It may hold: Mending, A lesson, A relic, A blessing, Something laid down.

**The law: Sanctuary.** No blood may be spilled to the death on abbey ground. Every enemy here breaks at 10 more Health. Slay one anyway and the brothers shut their doors: every service is closed to you for the rest of the stay, and a Guilt joins your deck.

- Holds: after the gate fight, the way out included. Cuts both ways. Mechanism: `no-slaying`.
- On the sheet: The last blow needs measuring. Hex ticks at the round’s end and does not stop for mercy, so a curse deck must count. The Dead and the Fearless do not break and may be destroyed freely: the rule protects the living. Fear raises the break point further, as it always does.

**The stay.** gate → places → fight → places → way out. Fights at: The Cloister Garth, The Lay Brothers’ Yard.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Infirmary | service | Wounds, the Pox, Grave-Rot; donations are noticed | Price |
| The Scriptorium | service | Wits, or a bad habit unlearned | Price |
| The Chained Shelf | door | A curse, for those who can read it | Check |
| The Sealed Crypt | unknown | Plate, relics, and what was sealed in with them | Venture |
| The Abbot’s Parlour | door | A blessing, a confession, a bargain | Deal |
| The Almonry Gate | door | The poor, and what they will do for bread | Choice |
| The Brewhouse | service | A night’s rest, soundly | Price |
| The Bell Tower | unknown | Why it rings when nobody pulls | Choice |

**The gate: The Gatehouse Arch.** Men with a cart, come for what the brothers buried. Bars it: The Resurrection Men, The Relic-Thief\*, The Bailiff’s Men, The Road Preacher.

**The guardian: The Lych Gate.** One of their own, gone further than the rule allows. Bars it: The Deacon and His Choir, The Grey Sister, The Flayed Prior, The Pale Saint.

- Twist: One of their own, gone further than the rule allows. The brothers watch and will not help. Break him and they take him back. Slay him, even now, and no abbey opens its infirmary to you again on this road.

**The parting: Guest-house and tithe.** You sleep in the guest-house: Health full, and one Wound mended. In the morning the abbot asks his tithe: one thing you gained inside these walls (a card, a piece of gear, a relic), your choice which, or 12 coin in its place.

- On the card: A night in the guest-house, and in the morning the abbot’s tenth. Mechanism: `rest-then-tithe`.

**Enemies inside.** The Relic-Thief\*, The Grey Sister, The Deacon and His Choir, The Resurrection Men, The Beggar King’s Boys, The Knife-Man.

**Names.** St. Orran’s, Wend Abbey, St. Hild’s, Cuthmere Priory, St. Aldric’s, Maren Abbey, St. Osyth’s, Ivo’s Minster, Brannoc Priory, St. Sidwell’s.

**Leads to.** Pilgrim road, Village, Market town, Cathedral close, Catacomb, Leper house, King’s forest, Fallen hall, Sunk abbey. **Reached from.** Village, Market town, Wayside shrine, Pilgrim road, Cathedral close, Penitents’ stair, Fen, Fallen hall, Catacomb, Sunk abbey, Crossroads, Leper house, Plague village.

<a id="cathedral-close"></a>
#### Cathedral close

*Forgiveness has a price list, and it is nailed to the door.*

`cathedral-close` · Holy · Late · Uncommon · 7 steps · danger 3

**On the road card.** Burdens bought off at a listed price. Relics. Blood spilled here raises every price. It may hold: Something laid down, A relic, A blessing, A card, Something worse.

**The law: Indulgences.** Any burden may be bought out of your deck at any step in the close: a Wound for 12 coin; a Dread, Guilt or Shame for 8; a Debt for 4. Sin is priced too: each enemy you slay inside the close adds 4 coin to every price for the rest of your stay.

- Holds: after the gate fight, the way out included. Cuts both ways. Mechanism: `burdens-for-coin`.
- On the sheet: Coin is absolution, so a rich character can fight carelessly here and a poor one cannot. Break enemies and the prices hold. Blood Price and Reckoning read differently when a Wound is 12 coin.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The West Front, The Cloister of the Dead.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Pardoner’s Table | service | Burdens bought off at the listed price | Price |
| The Treasury | door | A relic shown, lent, or lifted | Check |
| The Chapter House | door | A judgement sought, an office in the church | Deal |
| The Choir School | unknown | Voices. One of them is wrong | Choice |
| The Masons’ Lodge | service | Work on the spire: Might, and a long way down | Check |
| The Bishop’s Prison | unknown | Heretics, and what they know | Choice |
| The Shrine of the Founder | service | A Litany taught, Nerve restored | Price |
| The Charnel House | unknown | Bones sorted by size | Venture |

**The gate: The Close Gate.** The old hymns, with new words. Bars it: The Deacon and His Choir, The Sergeant-at-Arms, The Witchfinder.

**The guardian: The Bishop’s Door.** He does not ask the questions. He is what happens after them. Bars it: The Inquisitor\*, The Pale Saint, The Inquisitor’s Mute, The Weeping Saint.

- Twist: He has read the pardoner’s ledger. For each burden you bought off in the close, he needs one round fewer of silence before he must release you: three, less one for each, and never fewer than one.

**The parting: The plenary.** The Bishop offers the plenary indulgence: every burden in your deck is lifted together. It costs your whole purse, and the purse must hold at least 30 coin.

- On the card: Everything forgiven at once. The price is everything you have. Mechanism: `all-burdens-for-purse`.

**Enemies inside.** The Deacon and His Choir, The Grey Sister, The Flayed Prior, The Witchfinder, The Relic-Thief\*, The Flagellants\*, The Fallen Paladin\*.

**Names.** Wendminster Close, The Close at Carrow, Saint Aldric’s Close, Highminster, The Bishop’s Ward, Hildminster, The Close of the Holy Thorn, Orranminster, The Canons’ Ward.

**Leads to.** Walled city, Old capital, Pilgrim road, Penitents’ stair, Catacomb, Liberty, Abbey, Castle. **Reached from.** Walled city, Old capital, Castle, Pilgrim road, Abbey, Penitents’ stair, Cistern, Catacomb, Sunk abbey, Crossroads, Leper house, Liberty.

<a id="penitents-stair"></a>
#### Penitents’ stair

*A thousand steps, cut by people who took pain for a currency.*

`penitents-stair` · Holy · Late · Legendary · 7 steps · danger 3

**On the road card.** No rest and no way back. What the climb costs you is paid back at the top. It may hold: A blessing, Something laid down, A relic, Something worse.

**The law: Suffering counted.** There is no way off the stair but the top, and no healing on it by any means. Every point of Health an enemy takes from you on the stair is counted. At the top, for every 10 counted you choose one: maximum Health 2 more, a burden lifted, or Nerve that holds 1 more.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `pain-counted`.
- On the sheet: Guard is a choice here, not a reflex: each blow let through is paid toward the top, and nothing closes it until you get there. Health you pay to your own cards (Pact, Blood Price) is not counted. A Wound taken on the stair counts 5 more.
- Condition: Met once in a run at the most.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The Narrow Flight, The Broken Flight.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The First Landing | door | Leave something heavy for the brothers: gear, or coin | Choice |
| The Cell of the Counter | service | Your tally read out, and a wager on the rest of the climb | Wager |
| The Fallen Pilgrim | unknown | Someone who stopped halfway | Choice |
| The Scourging Post | door | Add to the count by your own hand: 1 counted for each 2 Health | Price |
| The Wind Chapel | service | Nerve restored, a Litany learned | Price |
| The Ossuary Niche | unknown | Those who did not reach the top | Venture |
| The Bell at the Turn | door | Ring it, and something comes down to meet you | Choice |

**The gate: The Foot of the Stair.** They went up once. They did not like what they were given. Bars it: The Flagellants\*, The Deacon and His Choir, The Flayed Prior.

**The guardian: The Last Step.** It has not moved from the niche in two hundred years. It has moved now. Bars it: The Fallen Paladin\*, The Pale Saint, The Weeping Saint.

- Twist: The count is still open on the last step, and here it is doubled: every point of Health he takes from you counts as 2. He heals as much as you guard. Guarding is how you lose.

**The parting: A name in the wall.** After the count is paid: if it reached 40, the brothers cut your name in the wall, and for the rest of the road every holy place mends you for nothing. Under 40, they give you water.

- On the card: Those who suffered enough on the way up are remembered at the top. Mechanism: `threshold-honour`.

**Enemies inside.** The Flagellants\*, The Flayed Prior, The Grey Sister, The Fallen Paladin\*, The Mad Hermit.

**Names.** Saint Orran’s Stair, The Thousand Steps, The Stair of Knees, Hild’s Ladder, The Red Stair, Martyr’s Climb, The Barefoot Stair, Aldric’s Thousand.

**Leads to.** Hermitage, Mountain pass, Cathedral close, Pilgrim road, Standing stones, Abbey. **Reached from.** Pilgrim road, Cathedral close, Mountain pass, Crossroads.

### Wild

*Nobody’s land, which means anybody’s.*

<a id="kings-forest"></a>
#### King’s forest

*Every deer in it belongs to a man who has never seen one.*

`kings-forest` · Wild · Early · Common · 5 steps · danger 1

**On the road card.** Game, timber, a keeper’s lodge. Everything you take is counted against you. It may hold: Food, Coin, Gear, A follower.

**The law: Forest law.** Everything in the forest is the king’s. Each thing you take here (game, a find, a door’s gain) is 1 Trespass. The Verderer bars the way out with 34 Health, and for each Trespass he has 8 more and one aimed shot (18) before he closes. With no Trespass he stands aside: no fight, and no spoils.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `trespass-tally`.
- On the sheet: Services you pay for are not Trespass; what is found, hunted or lifted is. The Landed have rights of chase: their first Trespass is not counted. A Forged Seal passes for a warrant: 2 struck off. The Hound finds more game, which is more to take.

**The stay.** gate → places → fight → places → way out. Fights at: The Deep Ride, The Holloway.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Charcoal Pits | service | A fire, a bed of bracken, news of who is in the wood | Price |
| The Deer Lawn | door | Venison on the hoof: food, or coin at the next town | Check |
| The Keeper’s Lodge | service | A licence bought: one Trespass struck off for 6 coin. A hound | Price |
| The King’s Oak | unknown | Whoever is hiding in it, or hanging from it | Choice |
| The Warren | door | Snares already set, by somebody | Venture |
| The Fallen Lodge | door | A hunting lodge with the roof in, and a chest under the roof | Check |
| The Hollow Way | unknown | A lost child, an outlaw, a man gone wild | Choice |

**The gate: The Forest Pale.** A man with a bow and a sack, who thought he was alone. Bars it: The Poacher, The Footpad, The Wildman\*.

**The guardian: The Verderer’s Gate.** He has counted the deer. He will count them again as you leave. Bars it: The Verderer\*.

- Twist: He is as strong as you were greedy: 8 Health and one aimed shot more for each Trespass. With none he stands aside, and there is no fight at all.

**The parting: The swainmote.** The forest court sits at the gate, whether or not its officer is on his feet. For each Trespass, pay 5 coin, or carry the charge out: one Debt for every 2 Trespass, rounded up. If you carried none, the court pays you an informer’s fee: 10 coin.

- On the card: The forest court sits on what you carry out. Clean hands are paid. Mechanism: `fine-or-debt`.

**Enemies inside.** The Poacher, The Footpad, The Wildman\*, The Starved Deserter, The Hedge-Witch.

**Names.** The King’s Chase, Harrow Forest, The Royal Hay, Elderwood, The Verderer’s Wood, Greyshaw, Thornwood, Ravenshaw, The Forbidden Chase, Kingsholt.

**Leads to.** Hamlet, Village, Keep, Outlaw camp, Heath, Witch-wood, Castle, Wolf-wood, Cave. **Reached from.** Hamlet, Village, Toll bridge, Keep, Castle, Abbey, Heath, Wolf-wood, Old road, Fallen hall, Cave, Ford, Standing stones, Crossroads, Witch-wood, The house that was not there, Outlaw camp.

<a id="heath"></a>
#### Heath

*Nothing taller than a sheep for a day’s walk in any direction.*

`heath` · Wild · Early · Common · 5 steps · danger 1

**On the road card.** Open ground. You see everything that is here, and everything here sees you. It may hold: Rest, Rumours, Trade, Mending.

**The law: Open ground.** Nothing hides on the heath. Every “?” is shown for what it is, and every door shows what is behind it before you choose. You are seen as well: each fight column holds one fight, not a choice of them, and that enemy has had time to make ready: it starts with 6 Guard.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `all-shown`.
- On the sheet: The whole stay can be planned from the gate, which pays a character who knows what they lack. The Sight has nothing left to show here; with it, the way-out enemy’s first three moves are shown instead.

**The stay.** gate → places → fight → places → way out. Fights at: The Sheep Track.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Shepherd’s Fold | service | A fire of gorse roots, mutton, a night out of the wind | Price |
| The Lone Thorn | door | Rags tied on it, and under it whatever was left with the rags | Choice |
| The Tinkers’ Fire | service | Gear mended, small wares, a rumour for a drink | Price |
| The Dew Pond | service | A Wound washed and bound | Price |
| The Beacon Mound | door | Light it, and see who comes | Choice |
| The Turf-Cutters’ Huts | unknown | A family, a fugitive, a body under the turf stack | Choice |
| The Gibbet Post | unknown | What hangs there, and what it still has on it | Choice |

**The gate: The Heath Road.** You saw him a mile off. He saw you first. Bars it: The Footpad, The Starved Deserter, The Poacher.

**The guardian: The Far Stone.** A horseman, standing where the road must pass, since morning. Bars it: The Hedge Knight, The Fair’s Champion, The Drunk Knight, The Reavers, The Host\*.

- Twist: You have watched each other since the gate. His first three moves are shown before you play a card, and he starts with 6 Guard, like everything else here.

**The parting: A night in the open.** Sleep on the heath: heal 8 and wake with your Nerve full. Or walk through the night: you reach the next place before dawn, and its gate enemy is not ready: it does nothing in round 1.

- On the card: Sleep under the sky, or use the dark to arrive before you are expected. Mechanism: `rest-or-march`.

**Enemies inside.** The Footpad, The Starved Deserter, The Poacher, The Beggar King’s Boys, The Lost Soldier.

**Names.** Harrow Heath, Crowdown, The Long Common, Witherdown, Furzeholm, Dun Heath, Gorse Common, Yarrow Down, Rookdown, Bitter Heath.

**Leads to.** Hamlet, Moor, Barrow field, Standing stones, Gallows hill, Watchtower, Old road, Crossroads, King’s forest. **Reached from.** Hamlet, Watchtower, Wayside shrine, Hermitage, King’s forest, Moor, Barrow field, Old road, Gallows hill, Ford, Standing stones, Crossroads, The house that was not there, The Dead Men’s Fair, Outlaw camp.

<a id="moor"></a>
#### Moor

*The mist comes down at noon and stays till somebody is missing.*

`moor` · Wild · Mid · Common · 5 steps · danger 2

**On the road card.** Peat, mist, a drover’s cache. You cannot see what is coming, and it cannot see you. It may hold: Coin, A follower, Rest, Something worse.

**The law: Blind in the mist.** In the first two rounds of every fight on the moor the enemy’s move is hidden, and blind blows fall short: every attack in those rounds, yours and theirs, deals 4 less. With a Horn Lantern, the Hound or the Sight you are not blind: you see the move, and your own blows land in full.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `hidden-moves`.
- On the sheet: Two rounds of guessing, softened on both sides. Guard played blind is often wasted; a wind-up you could not see lands in round three. A torchbearer among your followers counts as a lantern.

**The stay.** gate → places → fight → places → way out. Fights at: The Sheep-Walk, The Black Tarn.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Peat Cuttings | door | Bog oak, a cutter’s spade, a body the peat has kept | Venture |
| The Shieling | service | A roof, a peat fire, sour milk | Price |
| The Drovers’ Cairn | door | A cache under the stones: coin, or a message | Check |
| The Mist Stone | unknown | Somebody calling from the wrong direction | Choice |
| The Sinking Track | unknown | A traveller to the waist in the mire | Choice |
| The Hound-Keeper’s Bothy | service | A hound for sale, and how to follow one | Price |
| The Old Gibbet | unknown | Empty irons, swinging, with no wind | Choice |

**The gate: The Moor Gate.** A shape in the mist that has not decided what it is. *(Not shown on the road card.)* Bars it: The Poacher, The Lost Soldier, The Starved Deserter.

**The guardian: The Far Edge.** A light, moving as a lantern moves when someone carries it. Bars it: The Fen Lights, The Hanged Men, The Barrow-Wight, The Child on the Road.

- Twist: At the far edge the mist is thickest: its move is hidden in every round, not two, and blind blows fall short for the whole fight. Light, the Hound and the Sight still see through.

**The parting: The mist lifts.** As you come off the moor it clears, and every door and “?” you did not take is shown for what it was. You may go back for one of them. The way out must then be passed again: the same enemy, at half its Health, with no spoils.

- On the card: The mist lifts behind you and shows what you walked past. Mechanism: `go-back-for-one`.

**Enemies inside.** The Poacher, The Lost Soldier, The Fen Lights, The Wildman\*, The Child on the Road, The Hanged Men.

**Names.** Witherfell, Sorrow Moor, The Blind Moor, Rookfell, Greyfell, Crow Moss, Bitter Moor, Houndsfell, Dusk Moor, Hag Moor.

**Leads to.** Heath, Fen, Mountain pass, Standing stones, Barrow field, Watchtower, Hermitage, Wolf-wood, Keep, Mine. **Reached from.** Watchtower, Keep, Garrison, Hermitage, Heath, Fen, Wolf-wood, Mountain pass, Barrow field, Old road, Fallen hall, Drowned village, Cave, Mine, Standing stones, Crossroads, Witch-wood, The house that was not there.

<a id="fen"></a>
#### Fen

*Half water, half ground, and no telling which half you are standing on.*

`fen` · Wild · Mid · Common · 7 steps · danger 2

**On the road card.** Eels, reeds, things given to the water. Whatever is heavy sinks. It may hold: Food, Mending, A relic, Something worse.

**The law: Weight sinks.** Each fight inside the fen starts with 1 Fen-Water in your deck for each of these you bring: body armour of Uncommon make or better, a shield, and each follower but the Hound. After the gate fight you may leave any of them with the eel-men, to be had back before the way out for 2 coin each.

- Holds: between the gate and the way out. Hurts. Mechanism: `weight-sinks`.
- On the sheet: Fen-Water, when drawn, makes your guard cards block 2 less that round. So the heaviest character chooses between armour that works badly and no armour at all. What is left with the eel-men is out of your deck and off your sheet until it is handed back.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The Black Water, The Reed Maze.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Eel-Men’s Stilts | service | Smoked eel, a dry floor, a punt | Price |
| The Reed-Cutters’ Island | door | Work, a guide, a quarrel over a boundary nobody can see | Choice |
| The Bog Oak | door | Things given to the water, a long time ago | Venture |
| The Herbwife’s Punt | service | Salve, a Wound mended, something for the ague | Price |
| The Sunken Causeway | unknown | A way across, and what uses it | Choice |
| The Corpse Road | unknown | A bier, four bearers, and nobody leading | Choice |
| The Decoy Pond | door | A trap for wildfowl, or for men | Check |

**The gate: The Causeway End.** Something standing in the water, waiting for the water to settle. Bars it: The Drowned Man, The Poacher, The Fen Lights.

**The guardian: The Last Dry Ground.** She has the keeping of whatever the fen takes. Bars it: The Bog-Witch\*, The Fen Lights, The Thing in the Fen.

- Twist: Your gear is handed back on the last dry ground, and she has had the keeping of it: one piece you left, the dearest, is hers until she falls. Each round the first card you play goes into the bog.

**The parting: The eel-men’s offer.** Any gear you left with the eel-men, they will buy: the full price it would cost new, in coin, piece by piece. If you left nothing, they sell you smoked eel for 3 coin: heal 10, when you choose.

- On the card: The eel-men liked the look of what you left with them. Mechanism: `sell-stowed-at-full`.

**Enemies inside.** The Drowned Man, The Fen Lights, The Hedge-Witch, The Poacher, The Child on the Road.

**Names.** Mirefen, The Sallow Fen, Eelmere, Black Carr, Sorrow Fen, Widow’s Carr, The Drowned Hundred, Marrow Fen, Reedholm, Hagmere.

**Leads to.** Moor, Salt marsh, Ferry, Drowned village, Hamlet, Witch-wood, Ford, Abbey, Sunk abbey. **Reached from.** Moor, Old road, Drowned village, Sunk abbey, Ford, Ferry, Salt marsh, Standing stones, Crossroads, Witch-wood, The house that was not there, Plague village.

<a id="wolf-wood"></a>
#### Wolf-wood

*They have followed you since the tree line. They can count.*

`wolf-wood` · Wild · Late · Common · 7 steps · danger 3

**On the road card.** A trapper’s line, a barred cot, a fire. Every stop lets what follows you come closer. It may hold: Gear, Rest, A follower, Something worse.

**The law: Hunted.** The Winter Pack is 3 steps behind you at the gate, or 2 if you carry a Wound. Each place to go you stop at brings it 1 step closer, and so does each fight that runs past round 4. You may walk past any place. If it reaches you, you fight it there and then.

- Holds: from the gate fight to the way out. Hurts. Mechanism: `hunted`.
- On the sheet: The map shows the tracks, so the distance is always known. With three places on the way, you may stop at two if your fights are quick, and at none if they are not. Fire holds it off: a torch or a torchbearer buys 1 step, once. The Hound knows before the map does: with it you see which fight will run long.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The Deadfall, The White Ride.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Woodcutter’s Cot | service | A barred door and a night’s sleep | Price |
| The Charcoal Stack | service | Fire to carry: a torch, and a warm hour | Price |
| The Trapper’s Line | door | Pelts, snares, a winter cloak | Check |
| The Kill | unknown | What the pack left, and what it left it for | Choice |
| The Hollow Oak | unknown | Somebody who has been in there two days | Choice |
| The Frozen Shrine | service | A blessing, said quickly | Price |
| The Wolf-Pit | door | Something in the pit. It is not a wolf | Choice |

**The gate: The Tree Line.** The last man out of the wood. He did not all come out. Bars it: The Wildman\*, The Mad Hermit, The Child on the Road, The Oath-Breaker.

**The guardian: The Last Trees.** What the wolves themselves keep clear of. Bars it: The Night Mother, The Pale Rider, The Famine.

- Twist: If the Pack has not caught you, it catches you here: it joins the way-out fight at the start of round 4, unless the fight is over. If you have already beaten it, what is left of it keeps off.

**The parting: Bounty.** The wood-wards pay 4 coin for each wolf you killed in the wood, and 30 for the whole Pack. If you bring no heads, they sell you a winter cloak at what it cost them: 8 coin.

- On the card: At the tree line, people who pay for wolves by the head. Mechanism: `bounty-by-count`.

**Enemies inside.** The Wildman\*, The Mad Hermit, The Child on the Road, The Hanged Men, The Oath-Breaker, The Winter Pack\*.

**Names.** The Wolfwood, Greyfang Wood, Howling Shaw, The Winter Wood, Hunger Wood, The White Shaw, Carrion Wood, Dimshaw, The Lean Wood, Marrowshaw.

**Leads to.** Mountain pass, Moor, King’s forest, Witch-wood, Ice road, Hermitage, Fallen hall, Outlaw camp. **Reached from.** King’s forest, Moor, Mountain pass, Old road, Ice road, Standing stones, Crossroads, Witch-wood, The house that was not there.

<a id="mountain-pass"></a>
#### Mountain pass

*The only road over, and it knows it.*

`mountain-pass` · Wild · Late · Common · 6 steps · danger 3

**On the road card.** A refuge hut, a guide, a train lost under snow. Every fight starts out of breath. It may hold: Rest, A lesson, Gear, Coin, Rumours.

**The law: Thin air.** You fight uphill and out of breath. In every fight here you have 2 Effort in the first round, 3 in the second, and 4 in every round from the third.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `effort-ramp`.
- On the sheet: A deck that wins in two rounds loses its two rounds; a deck that sets up, holds cards, or swears before it strikes gains a third of its strength from round three. Nerve spent on a fresh hand in round one buys cards you cannot yet afford.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Switchbacks, The Saddle.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Refuge Hut | service | Four walls, a stove, somebody’s last firewood | Price |
| The Guide’s Fire | service | A guide for hire: the next roads shown more plainly | Price |
| The Cairn of Names | unknown | A stone added for each who did not come down | Choice |
| The Rope Bridge | door | The short way, over the long drop | Check |
| The Frozen Train | unknown | Mules, packs and drovers, under the snow since autumn | Venture |
| The Customs Post | door | Abandoned in a hurry: papers, a chest, a seal | Check |
| The Hermit’s Ledge | service | A lesson in Will, taught by saying nothing | Price |

**The gate: The Foot of the Pass.** They hold the bottom. They say they hold the top as well. Bars it: The Reavers, The Oath-Breaker, The Hedge Knight.

**The guardian: The High Gate.** Somebody fresh, on the higher ground, who did not have to climb. Bars it: The Jarl and His Hearth-Men, The Free Company’s Captain, The Pale Rider, The Famine.

- Twist: On the higher ground, in the thinnest air. The climb is slower here: 2 Effort in rounds 1 and 2, 3 in round 3, 4 from round 4. His blows deal 3 more until you have taken 15 Health from him, and the ground with it.

**The parting: Two ways down.** Choose your descent. The mule road: heal 6, and the next roads are drawn as usual. The goat track: Finesse 3 or lose 6 Health, and one of the next roads leads a depth band further on than it should, with everything it holds a tier better.

- On the card: A long safe road down, or a goat track to somewhere deeper. Mechanism: `descent-choice`.

**Enemies inside.** The Reavers, The Lost Soldier, The Mad Hermit, The Oath-Breaker, The Crossbowmen\*, The Wildman\*.

**Names.** Crow Pass, The Cold Gate, Harrow Saddle, The Throat, Ravenscar Pass, Stonegap, The Lean Pass, Wolf Gap, The Grey Saddle, Bitter Gap.

**Leads to.** Watchtower, Garrison, Hermitage, Mine, Ice road, Wolf-wood, Penitents’ stair, Cave, Moor. **Reached from.** Watchtower, Garrison, Hermitage, Penitents’ stair, Moor, Wolf-wood, Old road, Cave, Mine, Ice road, Standing stones, Crossroads, The house that was not there.

### Ruin

*What was built to last, lasting.*

<a id="barrow-field"></a>
#### Barrow field

*Kings under grass, buried with everything but company.*

`barrow-field` · Ruin · Early · Common · 5 steps · danger 2

**On the road card.** Grave goods, old gold, a hedge-priest who will not stay the night. Fear does not leave here. It may hold: A relic, Gear, Coin, Something worse.

**The law: The dead do not let go.** Dread that joins your deck in the barrow field stays in it from fight to fight, and leaves only when you have passed the way out. At any step you may spend 1 Nerve to cast out 2.

- Holds: from the gate fight to the way out. Hurts. Mechanism: `dread-stays`.
- On the sheet: Elsewhere a fright is over when the fight is. Here it piles up, and the mound’s owner feeds on it at the end. Nerve is the only broom: a character with Will carries the stay, and one without buys the hedge-priest’s time.

**The stay.** gate → places → fight → places → way out. Fights at: The Hollow between the Mounds.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Open Mound | door | Grave goods, and the reason the last digger stopped | Venture |
| The Robbers’ Trench | door | Somebody else’s digging: tools, a lantern, a body | Choice |
| The Long Barrow | door | A sealed door stone that wants a bar and a back | Check |
| The Shepherd’s Hurdle | service | A fire, a fleece, a man who will not sleep here himself | Price |
| The Standing Post | service | A hedge-priest who lays the dead: Dread lifted, for a fee | Price |
| The King’s Barrow | unknown | The biggest mound, and the only one nobody has touched | Choice |
| The Ring Ditch | unknown | Lights, low down, at dusk | Choice |

**The gate: The Field Edge.** Men with shovels who do not want a witness. Bars it: The Resurrection Men, The Footpad, The Hedge-Witch.

**The guardian: The Great Mound.** He was buried with his sword for a reason. Bars it: The Barrow-Wight, The Hanged Men, The Barrow-King.

- Twist: The mound’s owner feeds on what the field has put in you. Each time you draw a Dread in this fight, he heals 4. Cast them out before you go in.

**The parting: Grave goods.** Take one, two or three pieces of what he was buried with. The first is Common, the second Uncommon, the third Rare. Each piece carries a Dread of its own that stays in your deck, past the way out, until a holy place lifts it.

- On the card: The mound is open. You may take as much as you can bear to carry. Mechanism: `take-more-for-dread`.

**Enemies inside.** The Resurrection Men, The Barrow-Wight, The Hanged Men, The Hedge-Witch, The Relic-Thief\*.

**Names.** The Kings’ Sleep, Harrow Howes, The Nine Mounds, Wightlow, Elderlow, The Green Graves, Crowlow, Marrow Howes, Dunlow, The Hollow Hills.

**Leads to.** Heath, Moor, Standing stones, Hamlet, Old road, Fallen hall, Gallows hill, Wayside shrine. **Reached from.** Hamlet, Watchtower, Wayside shrine, Heath, Moor, Old road, Fallen hall, Dead city, The Hollow Court, Gallows hill, Battlefield, Cave, Standing stones, Crossroads, The house that was not there, The Dead Men’s Fair.

<a id="old-road"></a>
#### Old road ★

*Built by an empire nobody remembers, and still the straightest thing for miles.*

`old-road` · Ruin · Any depth · Common · 7 steps · danger 2

**On the road card.** A long march between other places. No camp: one fight runs into the next. It may hold: Coin, Gear, Rumours, Rest.

**The law: The long march.** There is no camp on the old road. Your deck is not gathered up between fights: the draw pile, the discards and every card used up stay as they lay, from the gate fight to the way out. So does your Guard: what you hold when one fight ends, to 15 at most, you hold when the next begins.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `deck-carries`.
- On the sheet: The fights of the road are one fight with pauses. Your best card played at the gate may not come round again before the way out; a wall of Guard built against a weak enemy walks with you into a strong one. When the draw pile runs out it is shuffled as in any fight: the road only refuses to do it early. Count the pile before you choose which fight to take.
- By depth: Early: 5 steps. Late: 7 steps, and Hex laid on you carries from fight to fight as well.

**The stay.** gate → places → fight → places → fight → places → way out. Five steps in early depth. Fights at: The Cutting, The Causeway.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Waystation | service | A roofless inn: a rest, and for 4 coin your deck gathered and shuffled | Price |
| The Broken Cart | door | A load nobody came back for | Venture |
| The Tinker | service | Gear mended, small wares, a blade ground | Price |
| The Culvert | door | Something stashed under the road, or someone | Check |
| The Milestone | unknown | A name scratched over a name scratched over a name | Choice |
| The Roadside Graves | unknown | A burial party, short of a bearer | Choice |
| The Stone Bridge | door | Still standing. Somebody takes credit for that | Deal |
| The Signal Post | unknown | A fire laid ready, and nobody to light it | Choice |

**The gate: The Paved Mile.** A soldier, still holding a road for a war that ended. Bars it: The Lost Soldier, The Starved Deserter, The Footpad, The Toll-Men.

**The guardian: The Last Milestone.** Others use the road. They are faster than you. Bars it: The Hedge Knight, The Reavers, The Oath-Breaker, The Ashen Host, The Creditor.

- Twist: The last fight of the march, with whatever the road has left of your deck. If your draw pile is empty when it begins you may stop to gather the deck, once, and the enemy takes a free blow at you (10) while you do.

**The parting: Under the milestone.** Three cards lie under the last milestone, left by others, and you see them: one Common, one Uncommon, one of either. Leave one card of your own in their place and take one. Burdens cannot be left.

- On the card: Travellers leave under the last stone what they are tired of carrying. Mechanism: `swap-a-card`.

**Enemies inside.** The Lost Soldier, The Starved Deserter, The Footpad, The Plague Cart, The Reavers, The Levy\*.

**Names.** The Legion Road, The King’s Old Road, The Paved Way, Dead Men’s Mile, The Stone Street, The Long Straight, The Elder Way, The Salt Road, Carters’ Bane, The Grey Street.

**Leads to.** any town place, any hold place, any war place, any ruin place, any wild place, Crossroads. **Reached from.** Village, Market town, Walled city, Old capital, Toll bridge, Watchtower, Garrison, Tourney field, Wayside shrine, Heath, Barrow field, Fallen hall, Drowned village, Dead city, The Hollow Court, Burnt land, Battlefield, Siege camp, Sacked town, Ford, Crossroads, The house that was not there, The Dead Men’s Fair, Outlaw camp, Plague village, Fair of thieves.

<a id="fallen-hall"></a>
#### Fallen hall ★

*The roof fell in. The watch was never stood down.*

`fallen-hall` · Ruin · Mid · Uncommon · 6 steps · danger 3

**On the road card.** A lord’s hall, plate still on the table. One guardian, met again and again. It may hold: Gear, A relic, A title, Coin.

**The law: The one who is left.** One enemy holds the hall: the Revenant Knight, in every fight of the stay. He has 90 Health for the whole of it and none comes back; Hex and Fear stay on him too. He leaves each meeting but the last after 3 rounds, and pays nothing until he falls: then he pays for every meeting at once.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `one-enemy`.
- On the sheet: His three moves never change order (Salute, Cut, Overhand), so what you learn at the gate is true at the way out. Each early meeting is a choice between hurting him for later and sparing yourself now. Bring him down before the last meeting and the columns left are empty: the hall is yours.

**The stay.** gate → places → fight → places → places → way out. Three meetings: the gate, one fight column, the way out. Fights at: The Screens Passage.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The High Table | door | Plate, or a seat at it | Choice |
| The Armoury Stair | door | A rusted rack, and one piece the rust did not want | Check |
| The Chapel of the House | service | His lord’s tomb. A prayer said here: he omits the Salute at the next meeting | Price |
| The Buttery | service | A cellar that still holds: a rest behind a door that bars | Price |
| The Muniment Room | unknown | Deeds: who owns this, and who says so | Choice |
| The Minstrels’ Gallery | unknown | A tune, from nobody | Choice |
| The Kennels | unknown | Bones, chains, and one chain that is taut | Choice |

**The gate: The Porch.** He asks your name and your lord’s. Neither answer relieves him. Bars it: The Revenant Knight\*.

**The guardian: The Dais.** The last place he was told to hold. Bars it: The Revenant Knight\*.

- Twist: The last meeting is to the end, and he does not withdraw. He has whatever Health you left him, and every Hex and Fear you put on him at the earlier meetings.

**The parting: The watch relieved.** Say the words that relieve a sentry (Will 3, or a priest among your followers): every Dread leaves your deck, and none can join it until you have passed the next way out. Or strip him: his harness is a Rare piece of armour, and it comes with a Guilt.

- On the card: He is down. He could be given rest, or relieved of his harness. Mechanism: `lay-or-strip`.

**Enemies inside.** The Revenant Knight\*.

**Names.** Harrowhall, The Hall at Dun Wend, Roofless Carrow, Greymantle Hall, The Hall of the Last Watch, Thornhall, Aldric’s Seat, Witherhall, The Empty Dais.

**Leads to.** Barrow field, Castle, Keep, King’s forest, Old road, Moor, Abbey, Dead city. **Reached from.** Abbey, Wolf-wood, Barrow field, Old road, Crossroads, The house that was not there.

<a id="drowned-village"></a>
#### Drowned village

*The river took it in a night. At low water the bell still rings.*

`drowned-village` · Ruin · Mid · Uncommon · 6 steps · danger 2

**On the road card.** A whole village under water, untouched. You can have as much of it as you have breath for. It may hold: Gear, Coin, A relic, A follower, Something worse.

**The law: Held breath.** Every place to go here is under water, and your breath is your Nerve. At each you may take more than one of its three doors: the first as usual, and each one after for 1 Nerve. Nerve spent as breath does not come back until you have left the village.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `doors-for-nerve`.
- On the sheet: A character with Will can strip the place: all nine doors, for six Nerve. Every door taken that way is a fresh hand not drawn in the fights still to come, and the fight in the nave is where you will want one.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Village Street.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Mill under Water | door | The miller’s strongbox, and the wheel still turning | Check |
| The Drowned Inn | door | Bottles, a till, the guests still at table | Venture |
| The Drowned Forge | door | Tools and blades the water has not had long enough to ruin | Check |
| The Reeve’s House | unknown | Rolls, seals, and whoever stayed to save them | Choice |
| The Sunk Churchyard | unknown | Graves the water has opened | Choice |
| The Belfry | service | The one dry room: a fire, and the woman who lives in it | Price |
| The Fish Weir | service | Food, and a fisherman who knows which doors are worth the breath | Price |

**The gate: The Water’s Edge.** Others have come for what the village left. Bars it: The Drowned Man, The Poacher, The Cutpurse and Her Brother.

**The guardian: The Nave.** She was to be married here the morning after. Bars it: The Grave-Bride\*, The Drowned Man, The Fen Lights.

- Twist: The nave is flooded to the chest. Each round you may spend 1 Nerve to go under: her move that round does not touch you. The Nerve you spent on doors is Nerve you do not have for this.

**The parting: The woman in the belfry.** The woman from the belfry asks to leave with you. She is a follower, and counts against Presence. While she is with you every “?” in any place by water is shown for what it is, and her card, once a fight, returns a card from your discards to your hand.

- On the card: Somebody has lived above the water since the night it came. Mechanism: `guide-joins`.

**Enemies inside.** The Drowned Man, The Fen Lights, The Child on the Road, The Hanged Men.

**Names.** Sunk Netherby, Drowned Thornby, The Village in the Mere, Low Withern, Marrowmere, Bellwater, Under-Ashwick, Lostwick Water, The Nine Roofs.

**Leads to.** Fen, Ferry, Ford, Sunk abbey, Salt marsh, Hamlet, Old road, Moor. **Reached from.** Fen, Old road, Sunk abbey, Ford, Ferry, Salt marsh, Crossroads, The house that was not there.

<a id="dead-city"></a>
#### Dead city

*Nobody sacked it. They locked their doors, and then there was nobody.*

`dead-city` · Ruin · Late · Rare · 7 steps · danger 3

**On the road card.** Everything still behind its lock, untouched. Each lock asks something different of you. It may hold: Gear, A relic, Coin, A card, Something worse.

**The law: Shut doors.** Every place to go in the city is locked, and the map shows what each lock asks: one attribute at 4 or more, or the tool that answers it, or 8 Health to force it. Nothing here has been touched: whatever is behind a lock is one tier better than it would be elsewhere.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `locks`.
- On the sheet: The tools: a crowbar for Might, picks for Finesse, a key or a cipher for Wits, a light for Will, a seal for Presence. A follower may answer one lock in the stay with their own skill. A character strong in one thing sees a third of the city; a rounded one, or a well-packed one, sees it all.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The Street of Shut Doors, The Forum.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Mint Stair | door | Blanks, dies, and coin never issued | Venture |
| The Sealed Granary | door | Grain gone to dust, and what was hidden under it | Check |
| The Bath-House | service | The spring still runs hot: a Wound mended, a long rest | Price |
| The Locksmiths’ Hall | service | Every tool the city’s locks ask for, on the wall | Price |
| The Library of Ashes | unknown | One shelf did not burn | Choice |
| The Governor’s House | door | Office, plate, a letter never sent | Venture |
| The Temple Treasury | door | Relics behind three doors | Check |
| The Plague Wall | unknown | Bricked up from the outside. Something inside is patient | Choice |

**The gate: The Fallen Gate.** It fell outward. Nobody was trying to get in. Bars it: The Hanged Men, The Oath-Breaker, The Inquisitor’s Mute.

**The guardian: The Citadel Steps.** The garrison did not leave either. Bars it: The Barrow-King, The Ashen Host, The Famine.

- Twist: The citadel is the last lock, and it asks the attribute you used least at the city’s doors. Meet it at 4 and the garrison wakes slowly: it does nothing in round 1. Fail, and it is awake and waiting: it opens with its heaviest move.

**The parting: The inner treasury.** The guardian’s key opens the stair, not the vaults. There are three, each asking a different attribute at 5, and you are shown which. Tools do not answer these and they cannot be forced. Behind each one you can open is a Rare thing: take them all.

- On the card: Three vaults under the citadel, three locks, and no tools accepted. Mechanism: `vaults-by-attribute`.

**Enemies inside.** The Hanged Men, The Barrow-Wight, The Resurrection Men, The Inquisitor’s Mute, The Grave-Bride\*, The Pale Saint.

**Names.** Old Carrow, The Silent City, Wendfall, Aldmere the Empty, The City of Shut Doors, Dun Sorrow, Kingsfall, Hollowgate.

**Leads to.** Old capital, Catacomb, Cistern, Old road, Battlefield, The Hollow Court, Sacked town, Barrow field. **Reached from.** Old capital, Old road, Fallen hall, The Hollow Court, Sacked town, Cistern, Catacomb, Ice road, Crossroads, The house that was not there.

<a id="hollow-court"></a>
#### The Hollow Court ★

*The king is dead. Court is still held, and attendance is not optional.*

`hollow-court` · Ruin · Late · Mythic · 6 steps · danger 3

**On the road card.** The court of a dead king. Here, and only here, what weighs on you fights for you. It may hold: A relic, A title, Something laid down, A change in you, Something worse.

**The law: A retinue of burdens.** At the Hollow Court your burdens are your retinue, and they may be played, each for no Effort. A Wound: deal 8. A Dread: gain 8 Guard. A Debt: gain 1 Effort. Any other burden: draw a card. A burden played is not gone: it goes to the discards as any card does.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `burdens-playable`.
- On the sheet: The one place on the road where a ruined character is the strong one. Every burden lifted before you came is a courtier dismissed. The King holds the same court: at the way out he counts them too.
- Condition: One of a kind. It is on no road until late depth, and then only before a character who carries 4 burdens or more. Once entered, it is not seen again in that run.
- After: Beat the King and the Hollow Crown is on the floor. Whoever lifts it takes the law with them.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Presence Chamber.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Petitioners’ Hall | door | Courtiers who will take a burden off you, for another | Deal |
| The Banquet | unknown | Forty covers laid, and something on the plates | Venture |
| The Chamberlain | service | One burden given a place at court: it is played for 2 more, here | Price |
| The Royal Chapel | service | A burden laid down for good. The price is not coin | Price |
| The Crown Vault | door | Regalia, guarded by the men buried with it | Venture |
| The Gallery of Kings | unknown | Every king but one has a face | Choice |
| The Fool’s Stool | unknown | The only living man at court, and he will not say how long | Choice |

**The gate: The Hollow Gate.** A herald with no face asks who you bring with you. Bars it: The Ashen Host, The Barrow-King.

**The guardian: The Throne.** The crown is still on. There is nothing under it. Bars it: The Hollow King.

- Twist: He holds the same court you do. Crownfall already counts your Dread and your Wounds; here every burden in your deck adds 2 to each of his blows. The retinue that carried you to the throne is what he strikes you with.

**The parting: The Hollow Crown.** Lift the crown: it takes the charm slot and cannot be put down, and the law of the Court goes with you. Your burdens may be played in every fight from now on, and no burden can be lifted from your deck again by any means. Or break it: every burden in your deck is lifted at once, and the Court is gone.

- On the card: The crown is on the floor. It can be lifted, or it can be broken. Mechanism: `crown-or-release`.

**Enemies inside.** The Barrow-King, The Ashen Host, The Hanged Men, The Grave-Bride\*, The Inquisitor’s Mute.

**Name.** The Hollow Court. Also called: The Court of the Last King, The Sitting That Did Not Rise, Crownfall.

**Leads to.** Dead city, Old capital, Catacomb, Barrow field, Old road. **Reached from.** Old road, Dead city, Crossroads, The house that was not there.

### War

*Where the armies are, or were this morning.*

<a id="gallows-hill"></a>
#### Gallows hill

*The crows are fat here, and the hangman is behind with his work.*

`gallows-hill` · War · Early · Common · 5 steps · danger 2

**On the road card.** The condemned, their goods, a hangman’s trade. Every fight opens with a last request. It may hold: Gear, A curse, Something laid down, A follower, Something worse.

**The law: A last request.** Every fight on the hill opens with a last request: before your first hand is drawn, take any 1 card from your deck into it. The hill is as fair to the other side: the enemy opens with its heaviest move.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `last-request`.
- On the sheet: Your best card in round one, every fight, against their worst. A deck with one good card is, for once, reliable. If the enemy’s heaviest move is a wind-up it has only started early: spoil it.

**The stay.** gate → places → fight → places → way out. Fights at: The Hill Road.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Hangman’s Hut | service | Rope, irons, and a salve he will not name the fat in | Price |
| The Condemned Cart | door | A prisoner to hear, to rob, or to cut loose | Choice |
| The Chaplain’s Stool | service | Confession: a Guilt lifted | Price |
| The Pit | door | What the hanged had in their pockets | Venture |
| The Mandrake Patch | door | It grows under gallows. It screams, they say | Check |
| The Gibbet | unknown | One of them is not dead yet | Choice |
| The Crows’ Tree | unknown | A woman collecting something from the branches | Choice |

**The gate: The Foot of the Hill.** Men who came for a body, and are not particular whose. Bars it: The Resurrection Men, The Beggar King’s Boys, The Bailiff’s Men.

**The guardian: The Scaffold.** Three ropes, creaking, though there is no wind. Bars it: The Hanged Men, The Headsman.

- Twist: On the scaffold the request is granted twice: take 2 cards of your choice into your first hand. The hill is as fair as ever: its opening blow cannot be brought below 10 by Guard.

**The parting: A length of the rope.** Cut a length of the rope. It rides in your pack and is used up when used: once, turn a failed check into a pass, or let one hazard turned in a venture count as not turned.

- On the card: A hanged man’s rope is luck. Everybody knows that. Mechanism: `one-use-charm`.

**Enemies inside.** The Resurrection Men, The Beggar King’s Boys, The Hedge-Witch, The Bailiff’s Men, The Cutpurse and Her Brother, The Hanged Men.

**Names.** Gallows Hill, The Three Trees, Hangman’s Rise, Crow Gibbet, Widowmaker Hill, The Long Drop, Dule Hill, The Justice Tree, Gibbet Knoll, Sorrow Tree.

**Leads to.** Village, Market town, Castle, Heath, Barrow field, Battlefield, Crossroads, Burnt land. **Reached from.** Hamlet, Castle, Heath, Barrow field, Old road, Burnt land, Battlefield, Crossroads, Outlaw camp.

<a id="burnt-land"></a>
#### Burnt land

*Somebody’s army went through. It does not much matter whose.*

`burnt-land` · War · Early · Common · 6 steps · danger 2

**On the road card.** Ash, cellars, what the soldiers missed. One long search, and you can count what is left in it. It may hold: Coin, Gear, Food, A follower, Something worse.

**The law: Under the ash.** The whole stay is one search. At the gate a deck of 12 is counted out face down: 7 finds, 5 hazards. At each place to go you may turn as many as you dare, besides what the place itself holds. Finds are yours. The second hazard you turn at any one place lands, and ends your search there. Cards turned stay turned.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `one-venture-deck`.
- On the sheet: What is left in the deck is always known, so the odds are yours to count from the first card to the last. One hazard at a place is a warning and costs nothing. With Wits 4 or the Sight, once at each place you may look at the next card before you turn it.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Black Furrows.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Standing Chimney | door | A hearthstone with something under it | Check |
| The Granary Pit | door | Grain the fire did not reach, and who is guarding it | Choice |
| The Lord’s Cellar | door | A vault under a house that is not there | Check |
| The Refugees’ Fire | service | A place by the fire, and somebody who would rather follow you than stay | Price |
| The Church Shell | service | A priest burying a parish: a burden heard | Price |
| The Burnt Mill | unknown | The miller, or what is left of his opinion of soldiers | Choice |
| The Well with the Rope Cut | unknown | Somebody is down it | Choice |

**The gate: The Ash Line.** Stragglers, looting what their own side burned. Bars it: The Starved Deserter, The Beggar King’s Boys, The Footpad, The Levy\*.

**The guardian: The Last Farm.** The rearguard, with orders to leave nothing. Bars it: The Sergeant-at-Arms, The Reavers, The Plague Cart, The Hedge Knight.

- Twist: The hazards you left face down are still out there. From round 2, one goes off each round until they are spent, on whoever holds less Guard at that moment: 6 Health.

**The parting: What is left.** Whatever is still face down may be turned over together: every find is yours and every hazard lands. Or leave it all in the ash. You know exactly what is there.

- On the card: The rest of the search, all at once, or not at all. Mechanism: `turn-the-rest`.

**Enemies inside.** The Starved Deserter, The Beggar King’s Boys, The Levy\*, The Lost Soldier, The Resurrection Men, The Cutpurse and Her Brother.

**Names.** The Burnt Hundred, Ashfields, The Black Furlongs, Cinder Reach, The Harrowed Land, Emberlow, The Scorch, Smokefallow, The Reaved Acres, Charstead.

**Leads to.** Battlefield, Sacked town, Siege camp, Hamlet, Garrison, Plague village, Old road, Gallows hill. **Reached from.** Garrison, Old road, Gallows hill, Battlefield, Siege camp, Sacked town, Crossroads, Plague village.

<a id="battlefield"></a>
#### Battlefield

*Yesterday it was a barley field. The barley lost as well.*

`battlefield` · War · Mid · Common · 5 steps · danger 3

**On the road card.** Arms and harness for the taking. Nobody on this ground yields, and nobody is spared. It may hold: Gear, Coin, A follower, Something worse.

**The law: No quarter.** No quarter is asked or given on this field. No enemy here breaks or yields, and neither can you: every fight is to the end. The dead are generous: each fight you win gives you the pick of 2 pieces of gear from the fallen, besides its spoils.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `no-quarter`.
- On the sheet: Fear does nothing here and no Ransom can be had, so a deck that wins by breaking men must kill them the long way. The best-armed stay of the middle road, for a character who comes in whole.

**The stay.** gate → places → fight → places → way out. Fights at: The Ditch of Spears, The Baggage Train.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Surgeon’s Wagon | service | Wounds closed fast and badly, for coin in advance | Price |
| The Stripped Line | door | Where the front rank fell: harness, and those still stripping it | Venture |
| The Prisoners’ Pen | door | Men worth a ransom, and one worth more loose | Deal |
| The Camp-Followers’ Fire | service | Broth, salve, and all of yesterday’s news | Price |
| The Standard | unknown | Still upright, in a dead man’s hands | Choice |
| The Burial Party | unknown | Priests with shovels, short of hands | Choice |
| The Dead Knight’s Horse | unknown | Standing over him. It will not be led | Choice |

**The gate: The Field’s Edge.** The first of the crows have two legs. Bars it: The Resurrection Men, The Levy\*, The Lost Soldier, The Starved Deserter.

**The guardian: The Hill of the Standard.** Somebody is still holding the hill. Nobody told him it is over. Bars it: The Sergeant-at-Arms, The Hedge Knight, The Oath-Breaker, The Free Company’s Captain, The Ashen Host, The Fallen Paladin\*, The Hollow King.

- Twist: He fights under the standard. While it stands he heals 5 at the end of each round. It has 15 Health of its own and may be struck in place of him.

**The parting: The victor’s harness.** Arm yourself from the man who held the hill: for each gear slot, you may exchange what you wear for what he wore, piece for piece. His pieces are Uncommon, and one of them, which you are shown, is Rare. What you take off stays on the field.

- On the card: A captain’s whole harness, and time to change into it. Mechanism: `re-arm`.

**Enemies inside.** The Levy\*, The Lost Soldier, The Resurrection Men, The Starved Deserter, The Crossbowmen\*, The Men-at-Arms\*, The Plague Cart, The Black Fletcher.

**Names.** Harrowfield, The Red Furlong, Crow’s Table, Sorrowfield, The Field of Rooks, Wend Bridge Field, Ravenmead, The Lost Morning, Bitterfield, Carrion Lea.

**Leads to.** Burnt land, Siege camp, Garrison, Sacked town, Barrow field, Village, Old road, Gallows hill, Plague village. **Reached from.** Village, Watchtower, Keep, Garrison, Old road, Dead city, Gallows hill, Burnt land, Siege camp, Sacked town, Crossroads, Plague village.

<a id="siege-camp"></a>
#### Siege camp

*Three thousand men waiting for a wall to get tired.*

`siege-camp` · War · Mid · Uncommon · 6 steps · danger 2

**On the road card.** Hands for hire by the dozen, siege engines, a paymaster’s chest. You may lead more than you could hold. It may hold: A follower, Gear, Coin, Mending.

**The law: Hands for hire.** An army has more men than work. While you are in the camp you may lead 2 followers beyond what your Presence allows, hired at the lines for 4 coin a step each. At the way out they go back to their captains, unless there is room for them at your side.

- Holds: after the gate fight, the way out included. Helps. Mechanism: `extra-followers`.
- On the sheet: A character of no Presence leads three for once, and pays for every step they stand about. Each hired hand is a companion card in your deck, with no other upkeep while the step fee is paid. Stop paying and he leaves at that step.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Trenches, The Mantlets.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Hiring Line | service | A blade, a crossbow, a torch: by the step | Price |
| The Engineers’ Park | door | A trebuchet short of a crew: a stone thrown at whatever bars the way out | Check |
| The Sutlers’ Street | service | Salve, drink, gear at a siege price | Price |
| The Paymaster’s Chest | door | Guard it, or do not | Venture |
| The Field Chapel | service | A Wound mended, a burden heard | Price |
| The Captain-General’s Pavilion | door | A commission, with the pay named and the danger not | Deal |
| The Sappers’ Mine | unknown | A gallery under the wall, and the sound of digging from the other side | Venture |
| The Bombard | unknown | An iron gun, hooped like a barrel, as dangerous to stand behind as before | Choice |

**The gate: The Outer Pickets.** The password changed at noon. Nobody told you the old one either. Bars it: The Levy\*, The Sergeant-at-Arms, The Crossbowmen\*.

**The guardian: The Breach.** Somebody must go through first. You are not on the roll, which decides it. Bars it: The Free Company’s Captain, The Men-at-Arms\*, The Oath-Breaker, The Jarl and His Hearth-Men.

- Twist: Your hired men go through the breach beside you: each plays his card every round without being drawn. Each time a blow gets past your Guard, one of them is dead.

**The parting: Pay day.** The paymaster counts the men who came through the breach with you: 10 coin for each hired hand still alive, paid to you as their captain. Then each of them asks his due: 4 coin, or he will not follow you out even if there is room.

- On the card: The army pays for the breach, by the head, for heads still on. Mechanism: `pay-per-survivor`.

**Enemies inside.** The Levy\*, The Crossbowmen\*, The Men-at-Arms\*, The Sergeant-at-Arms, The Starved Deserter, The Pit’s Favourite, The Black Fletcher.

**Names.** The Leaguer at Wend, The Camp before Carrow, The King’s Lines, The Long Leaguer, Mudtown, The Third Winter Camp, The Lines at Harrow, Hungerfield Camp, The Regent’s Leaguer, The Camp under the Wall.

**Leads to.** Sacked town, Battlefield, Garrison, Walled city, Castle, Burnt land, Plague village, Old road. **Reached from.** Walled city, Garrison, Castle, Old road, Burnt land, Battlefield, Sacked town, Crossroads.

<a id="sacked-town"></a>
#### Sacked town

*Day three of the sack. The officers have stopped pretending.*

`sacked-town` · War · Late · Uncommon · 7 steps · danger 3

**On the road card.** A rich town, open and burning. The fire takes a place for every step you take. It may hold: Coin, Gear, A relic, A follower, Something worse.

**The law: Still burning.** After every step you take, the fire takes one place to go that you have not reached, and whatever it held. The map marks which goes next. You may still enter a marked place before it goes, through the fire, for 5 Health.

- Holds: between the gate and the way out. Hurts. Mechanism: `map-burns`.
- On the sheet: By the last column there may be one door left of three, and the map tells you which from the start: the stay is a choice of what to let burn. A cloak soaked at any water passes through fire once for nothing. The Scarred does not flinch: fire costs them 3.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The Market Square, Broken Gate Street.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Goldsmiths’ Row | door | Strongrooms the soldiers have not yet opened | Venture |
| The Burning Guildhall | door | The town’s chest and charters, and the roof coming down | Check |
| The Lord’s House | door | Arms on the wall, a family in the cellar | Choice |
| The Hospital | service | The sisters are still working. Mending, while it stands | Price |
| The Conduit | service | Water, a soaked cloak, a moment out of the smoke | Price |
| The Looters’ Heap | service | Soldiers selling what they cannot carry | Price |
| The Church with Barred Doors | unknown | People inside, and soldiers piling straw outside | Choice |
| The Cellar of Hidden Folk | unknown | Twelve people and one candle | Choice |

**The gate: The Broken Wall.** Soldiers three days into a sack, and not yet tired of it. Bars it: The Men-at-Arms\*, The Reavers, The Sergeant-at-Arms.

**The guardian: The River Gate.** The man who gave the order, counting what is carried out. Bars it: The Free Company’s Captain, The Jarl and His Hearth-Men, The Oath-Breaker, The Pale Rider.

- Twist: The fire reaches the gate as you do. The fight lasts 6 rounds; if he is still standing then, the gate falls between you, and you leave through the fire for 10 Health, without his spoils.

**The parting: The people on the road.** Survivors beg an escort to the next place. Take them: its gate fight is 1 level harder, because you cannot move fast, and at its first service they pay you with what they saved: a Rare thing. Refuse, and nothing changes but their faces.

- On the card: Those who got out ask for a sword to walk beside them. Mechanism: `escort-refugees`.

**Enemies inside.** The Reavers, The Men-at-Arms\*, The Levy\*, The Slaver and His Crew\*, The Knife-Man, The Resurrection Men, The Plague Cart.

**Names.** Carrowfall, Burnt Wendbury, Ashgate Sacked, Redminster, Emberbury, Smoking Dunmoot, Cinderhithe, Ravenfall.

**Leads to.** Burnt land, Battlefield, Siege camp, Plague village, Old capital, Cistern, Old road, Dead city. **Reached from.** Old capital, Old road, Dead city, Burnt land, Battlefield, Siege camp, Cistern, Crossroads, Plague village.

### Under

*Below the ground, where the light is yours to bring.*

<a id="cave"></a>
#### Cave

*A hole in the hill, with somebody’s fire still warm in it.*

`cave` · Under · Early · Common · 5 steps · danger 2

**On the road card.** A smugglers’ cache, old paintings, something’s bed. Your light will not last the whole way. It may hold: Coin, Gear, Rest, Something worse.

**The law: Your own light.** You bring your own light, and it lasts 3 steps from the gate. After that every fight begins with a Dread in your first hand, and doors show nothing of what is behind them. A Horn Lantern or a torchbearer lasts the whole way. A torch bought inside lasts 2 steps more.

- Holds: from the gate fight to the way out. Hurts. Mechanism: `light`.
- On the sheet: In a stay of five the last door and the way out are in the dark unless you plan for them. The Sight does not need the light to read doors, only to fight.

**The stay.** gate → places → fight → places → way out. Fights at: The Low Passage.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Mouth | service | A camp by the entrance: a fire, a rest, a torch for 3 coin | Price |
| The Smugglers’ Cache | door | Casks and bales, and a tally of who is owed | Venture |
| The Painted Wall | door | Hands and beasts in red ochre, older than the saints | Choice |
| The Squeeze | door | A gap that takes a body but not a breastplate | Check |
| The Pool | service | Cold, still water: a Wound washed | Price |
| The Bone Ledge | unknown | Arranged, not fallen | Choice |
| The Hermit’s Leavings | unknown | A bowl, a book, and a bed slept in last night | Choice |

**The gate: The Cave Mouth.** The fire is somebody’s. They have stepped back from it. *(Not shown on the road card.)* Bars it: The Wildman\*, The Footpad, The Hedge-Witch, The Poacher.

**The guardian: The Back of the Cave.** Whatever the smugglers stopped coming here because of. Bars it: The Mad Hermit, The Barrow-Wight, The Child on the Road, The Knocker\*.

- Twist: If your light is out, the fight is in the dark: its moves are hidden, and a Dread is in every hand you draw. With light, it is only a thing in a hole, and it flinches: it does nothing in round 1.

**The parting: What it slept on.** Behind where it slept is what it kept: three things. With light, you see them and take two. In the dark, take one, by feel, without knowing which.

- On the card: Whatever lived here kept things. How much you find depends on what you can see. Mechanism: `hoard-by-light`.

**Enemies inside.** The Wildman\*, The Hedge-Witch, The Footpad, The Mad Hermit, The Knocker\*.

**Names.** Hag’s Hole, The Cold Mouth, Crow Hole, The Weeping Cave, Wolf Den Scar, Harrow Hole, The Long Hole, Mother’s Cave, Elder Hole, The Dripping Cellar.

**Leads to.** Mine, Mountain pass, Hermitage, Moor, King’s forest, Cistern, Wreckers’ coast, Barrow field. **Reached from.** Hermitage, King’s forest, Mountain pass, Mine, Wreckers’ coast, Wreck, Outlaw camp.

<a id="mine"></a>
#### Mine

*The silver ran out. The digging did not.*

`mine` · Under · Mid · Common · 4 to 7 steps · danger 2

**On the road card.** Silver, the deeper the better. You decide how deep, one level at a time. It may hold: Coin, Gear, A blessing, Something worse.

**The law: Deeper.** The mine is as deep as you make it. After each fight below, turn back or go down a level: one more fight, with no rest before it, against an enemy 1 level stronger. The seam pays for each level reached: 8 coin, then 16, then 32, weighed out when you come up. There are 3 levels down.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `go-deeper`.
- On the sheet: A stay of four steps or of seven, and you choose which with your Health in front of you. Yield below and you come up with nothing from the seam. What bars the way up is as strong as the deepest level you reached.

**The stay.** gate → places → fight → way out. Four steps at the least. Each level deeper adds one fight: seven at the most. Fights at: The First Level, The Second Level, The Third Level, The Deep Level.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Tally-Man’s Hut | service | Lamp oil, rope, a pick. He buys ore and asks nothing | Price |
| The Adit Shrine | service | The miners’ saint: a blessing before the dark | Price |
| The Smelting Hearth | service | Gear mended, an edge put back | Price |
| The Treadwheel | door | A day on the wheel drains a level: one fight below is against something half-drowned | Check |
| The Timber Stack | door | Props to set: 6 Guard at the start of every fight below | Check |
| The Old Workings | unknown | A gallery older than the mine | Choice |
| The Sump | unknown | Black water, and something that taps back | Choice |

**The gate: The Adit.** The owner’s overseer, and the men he keeps for arguments. Bars it: The Bailiff’s Men, The Sergeant-at-Arms, The Pit’s Favourite.

**The guardian: The Way Up.** A light where no miner is, and a tapping that counts. Bars it: The Knocker\*, The Barrow-Wight, The Inquisitor’s Mute, The Choir Below.

- Twist: It is one level stronger for each level you went down. Without a lamp you cannot count its knocks: its moves are hidden.

**The parting: The assay.** The tally-man weighs out your ore as coin, as the seam promised. Or the smith will work it: give up the pay of your deepest level, and one piece of your gear is made a tier better.

- On the card: The seam’s silver could be coin, or it could be an edge. Mechanism: `gear-reforged`.

**Enemies inside.** The Pit’s Favourite, The Knife-Man, The Knocker\*, The Barrow-Wight, The Child on the Road, The Mad Hermit.

**Names.** Greyseam, The Widow Lode, Ironsump, Harrow Delf, The King’s Silver, Deep Kettle, Coldlode, The Black Adit, Marrow Delf, Rustgrove.

**Leads to.** Mountain pass, Cave, Garrison, Market town, Cistern, Catacomb, Moor, Keep. **Reached from.** Keep, Garrison, Moor, Mountain pass, Cave.

<a id="cistern"></a>
#### Cistern

*The city drinks from it and prefers not to think about it.*

`cistern` · Under · Mid · Uncommon · 5 steps · danger 2

**On the road card.** Water under everything, and stairs up into three different places. You choose where you surface. It may hold: Coin, Passage, Trade, Rumours, Something worse.

**The law: Three ways up.** The cistern runs under everything. There is no single way out: the last column holds 3, each a fight shown from the start, each under a different place. Win one and you come up inside that place, past its gate: you see no roads, and fight no gate fight there.

- Holds: from the gate fight to the way out. Helps. Mechanism: `choose-exit`.
- On the sheet: The one stay where the next place is chosen by a fight and not by a road card. You see the kind of place above each stair and its law, not its state. The Sight shows the state as well.

**The stay.** gate → places → fight → places → way out. The way-out column holds three fights, not one. Fights at: The Long Vault.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Water-Sellers’ Landing | service | A dry ledge, a fire, a boat for hire | Price |
| The Ratcatcher’s Nook | service | Traps, poison, a terrier, and what he has seen down here | Price |
| The Drowned Arch | door | A swim under the vault to a chamber nobody has robbed | Check |
| The Offering Grate | door | A century of coins dropped through from the church above | Venture |
| The Smugglers’ Stair | door | A fourth way up, for a consideration | Deal |
| The Settling Tank | unknown | Something large, moving the wrong way | Choice |
| The Cold Chapel | unknown | Candles, hoods, and a congregation that stops singing | Choice |

**The gate: The Grating.** The people who live where the city’s water does. Bars it: The Cutpurse and Her Brother, The Knife-Man, The Beggar King’s Boys.

**The guardian: The Three Stairs.** Three stairs, a door at the top of each, and somebody on every one. Bars it: The Knife-Man, The Grey Sister, The Acolytes\*, The Thief-Taker, The Beggar King\*.

- Twist: Each stair has its keeper, and each fights for the place above it: under a hold it wears Armour 2, under holy ground it is Fearless, under a town it starts with 8 Guard, and under the outcast it fights Foul.

**The parting: Up through the floor.** You come up inside the walls, unlooked for. The first place to go you enter in the new place is yours before anyone is ready: a service there is free, or a set of doors lets you take two.

- On the card: You come up inside the next place, before anyone knows you are there. Mechanism: `first-step-free`.

**Enemies inside.** The Knife-Man, The Cutpurse and Her Brother, The Drowned Man, The Beggar King’s Boys, The Acolytes\*, The Child on the Road.

**Names.** The Kings’ Cistern, The Under-Water, The Hundred Pillars, Coldvault, The Drowned Cellars, The Deep Conduit, Saint Maren’s Well-House, The Black Tank, The Low Sluice, Greyvault.

**Leads to.** Walled city, Old capital, Catacomb, Liberty, Cathedral close, Port, Sacked town, Dead city, Fair of thieves. **Reached from.** Walled city, Dead city, Sacked town, Cave, Mine, Catacomb, Liberty.

<a id="catacomb"></a>
#### Catacomb

*Six hundred years of the faithful, shelved, and not all of them resting.*

`catacomb` · Under · Late · Uncommon · 7 steps · danger 3

**On the road card.** Relics and grave goods among the quiet dead. They stay quiet if you do. It may hold: A relic, Something laid down, A blessing, Coin, Something worse.

**The law: Tread softly.** Every attack card costing 2 or more that you play down here adds 1 Wake, and Wake does not fade. For every 3 Wake, another of the dead gets up: the next enemy you meet has 12 more Health and deals 2 more with every blow.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `noise`.
- On the sheet: Light blows and curses are quiet; a greatsword is not. A Sworn reaches the last chamber with a crowd behind the saint, and a Crone on tiptoe meets it alone. The count is shown on the map. Walking past a place to go lets 1 Wake settle.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The Narrow Gallery, The Crossing of Four Ways.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Lamp-Seller | service | Light, and felt to wrap your boots in | Price |
| The Martyrs’ Vault | service | A relic touched: a Litany learned, Nerve restored | Price |
| The Bone-Sorter | service | An old lay brother who will shelve a card for you, for good | Price |
| The Ossuary Wall | door | Rings still on the fingers | Venture |
| The Collapsed Gallery | door | A noble’s tomb behind the fall. Shifting it is not quiet | Check |
| The Thieves’ Rope | door | A rope down from the city, and the people who use it | Deal |
| The Sealed Niche | unknown | Mortared shut from this side | Choice |
| The Painted Crypt | unknown | A family, painted at dinner, watching the door | Choice |

**The gate: The Charnel Door.** Somebody is already down here, working by a shuttered lamp. Bars it: The Hanged Men, The Grey Sister, The Relic-Thief\*.

**The guardian: The Saint’s Chamber.** Hands still joined. Whatever it prays to has begun to answer. Bars it: The Bone-Saint\*, The Barrow-King, The Choir Below, The Weeping Saint.

- Twist: It answers prayer: each curse or Litany you play heals it 4. And the dead you woke stand beside it: for every 3 Wake you carry in, 12 more Health and 2 more to each of its blows.

**The parting: Three buyers.** You come up holding a bone of the saint, and three buyers are waiting. The Bishop’s man gives a pardon: the Brand lifted, or two burdens. The relic-thief gives 40 coin. The hooded one gives a Rare curse. Or keep it: a relic for the charm slot, and all three will remember.

- On the card: A saint’s bone, and three people at the charnel door who want it. Mechanism: `three-buyers`.

**Enemies inside.** The Hanged Men, The Barrow-Wight, The Relic-Thief\*, The Grey Sister, The Inquisitor’s Mute, The Grave-Bride\*, The Resurrection Men.

**Names.** The Long Sleep, Saint Orran’s Undercroft, The Bone Streets, The Low Minster, The Hundred Thousand, Marrowgate Vaults, The Quiet Parish, The Under-Close, Hild’s Galleries.

**Leads to.** Cathedral close, Old capital, Walled city, Cistern, Sunk abbey, Dead city, Abbey, Liberty. **Reached from.** Old capital, Abbey, Cathedral close, Dead city, The Hollow Court, Mine, Cistern, Sunk abbey, The Dead Men’s Fair, Liberty.

<a id="sunk-abbey"></a>
#### Sunk abbey

*The lake rose. The brothers went on singing.*

`sunk-abbey` · Under · Late · Rare · 6 steps · danger 3

**On the road card.** A drowned house of God, its books and plate untouched. Everything here is said twice. It may hold: A relic, A curse, A card, Mending, Something worse.

**The law: The echo.** Everything here is said twice. The first card you play each round happens twice. In rounds 3, 6 and 9, so does the enemy’s move.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `echo`.
- On the sheet: The order you play in becomes the whole question: lead with the card worth doubling, and count the rounds. An Oath sworn first is sworn twice. A card that is Used up is used up once and happens twice. A burden cannot be played, so it cannot echo.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Cloister under Water, The Night Stair.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Flooded Nave | door | Plate on the altar, under a fathom of clear water | Check |
| The Abbot’s Tomb | door | He was buried with the house’s seal and its debts | Venture |
| The Reliquary Stair | door | Down again, to what they valued most | Check |
| The Scriptorium Shelf | service | A curse or a Litany, for those who can read it wet | Price |
| The Last Brother | service | One monk still keeps the hours: a Wound mended, a burden heard | Price |
| The Choir Stalls | unknown | Forty seats, and the singing comes from under them | Choice |
| The Bell under the Water | unknown | It can still be rung. Nobody has | Choice |

**The gate: The Sunken Porch.** A lay brother, still keeping the door, still asking your business. Bars it: The Drowned Man, The Grey Sister, The Deacon and His Choir.

**The guardian: The Chapter House Below.** The whole chapter, in their stalls, on the last verse. Bars it: The Choir Below, The Flayed Prior, The Weeping Saint.

- Twist: The choir sings in canon. In this fight the echo comes to them every second round, not every third.

**The parting: The last office.** Choose one card in your deck that is not a burden. You leave with a second copy of it.

- On the card: The last brother sings the office for you, and the echo answers. Mechanism: `copy-a-card`.

**Enemies inside.** The Drowned Man, The Grey Sister, The Deacon and His Choir, The Flayed Prior, The Inquisitor’s Mute, The Fen Lights.

**Names.** Saint Cuth’s under the Lake, The Drowned Minster, Sunk Wend, The Abbey in the Mere, Brannoc’s Deep, The Low Choir, Saint Eadgyth’s Below, The Bell Mere.

**Leads to.** Fen, Drowned village, Catacomb, Abbey, Salt marsh, Cathedral close, Standing stones, Ferry. **Reached from.** Abbey, Fen, Drowned village, Catacomb.

### Water

*Crossings, coasts, and what the water keeps.*

<a id="ford"></a>
#### Ford

*Knee-deep in summer, and the only crossing for ten miles.*

`ford` · Water · Early · Common · 4 steps · danger 1

**On the road card.** A crossing, held against you. Stay on your feet in the water long enough and it is yours. It may hold: Rest, Food, Rumours, Coin.

**The law: Hold the ford.** What is fought for here is the crossing, not the man. Any fight at the ford is yours if you are still standing in the water at the end of round 5: the enemy gives it up, and you take half its spoils. Beat it sooner and you take them all.

- Holds: from the gate fight to the way out. Helps. Mechanism: `hold-to-win`.
- On the sheet: Guard alone can win here: a character with armour and no blade may cross. An enemy that gives up the crossing is neither slain nor broken: no Ransom, and nothing on your conscience.

**The stay.** gate → places → places → way out.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Washing Stones | service | A Wound washed, and everything the washerwomen know | Price |
| The Drovers’ Halt | service | A fire, a pot, a place among the cattle | Price |
| The Shallows | door | What others dropped, crossing in a hurry | Venture |
| The Stepping Stones | door | The dry way, to the island and what is cached on it | Check |
| The Fish Trap | door | Full. It is somebody’s | Choice |
| The Eyot | unknown | Somebody camped midstream, who cannot go to either bank | Choice |
| The Hanging Willow | unknown | A boat tied under it, and nobody in the boat | Choice |

**The gate: The Near Bank.** Three men who have decided the river is theirs. Bars it: The Toll-Men, The Footpad, The Starved Deserter, The Poacher.

**The guardian: The Far Shallows.** A knight sworn to hold the ford against all comers. He is bored. Bars it: The Drunk Knight, The Hedge Knight, The Fair’s Champion.

- Twist: He has sworn to hold the ford against all comers, and means it: this fight must be held for 7 rounds, not 5, and he gives up nothing by halves. Hold, and you take all his spoils.

**The parting: Cold water.** Wash on the far bank. One Wound in your deck becomes a Scar: it still cannot be played, but in a round when it is in your hand you cannot take a Wound.

- On the card: Running water on the far bank, for whatever you are still bleeding from. Mechanism: `wound-to-scar`.

**Enemies inside.** The Toll-Men, The Footpad, The Starved Deserter, The Poacher, The Drowned Man, The Cutpurse and Her Brother.

**Names.** Harrowford, The Grey Wade, Stoneford, Widow’s Wade, Crowford, The Long Shallows, Dunford, Eldersford, Mireford, Saint Ivo’s Wade.

**Leads to.** Village, Hamlet, Toll bridge, Ferry, Fen, King’s forest, Old road, Heath, Drowned village. **Reached from.** Hamlet, Village, Toll bridge, Fen, Drowned village, Ferry.

<a id="ferry"></a>
#### Ferry ★

*A rope, a flat boat, and a man who does not take coin.*

`ferry` · Water · Early · Uncommon · 4 steps · danger 2

**On the road card.** A slow crossing with a strange boatman. He is paid in what you fight with. It may hold: Something laid down, A card, Mending, Rumours.

**The law: The fare.** The ferryman takes no coin. Everything on the crossing is paid for with cards from your deck: 1 Common card for a small thing, 1 Uncommon for a mending or a card from his chest, 1 Rare for the best he has. He does not take burdens. At the way out he plays what you paid him.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `cards-as-coin`.
- On the sheet: Laying cards down for nothing, and shopping with them, and then facing them. A Strike paid is a Strike coming back. Pay him in guard cards and he only guards. Signature cards from gear and followers cannot be paid.

**The stay.** gate → places → places → way out.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Landing Stage | service | Bread, a blanket, a seat out of the wind: a Common each | Price |
| The Ferryman’s Chest | service | What other passengers paid: cards, for cards | Price |
| The Lantern at the Prow | service | He knows both banks: a mending, or the roads ahead told plainly | Price |
| The Rope | door | Haul with him, and he owes you something | Check |
| The Other Passengers | unknown | Whoever else is crossing, and why they keep their hood up | Choice |
| The Midstream Shoal | unknown | The boat stops. He says it always stops here | Choice |
| The Drowned Fare | unknown | A hand on the gunwale, from the wrong side | Choice |

**The gate: The Near Landing.** People who meant to cross and could not pay his kind of fare. Bars it: The Cutpurse and Her Brother, The Toll-Men, The Footpad, The Drowned Man.

**The guardian: The Far Landing.** He remembers every fare. He has had the time. Bars it: The Ferryman\*, The Drowned Man, The Poacher.

- Twist: He fights with what you paid him: the cards you gave up on the boat, played back at you in the order you paid them. Paid in guard cards, he only guards. Paid nothing, he does not bar the way, and whoever was waiting on the far bank does.

**The parting: The ferryman’s chest.** Take one card out of the chest: one of your own fares back, or one a stranger paid. Three of those are shown, and one of them is Rare. If you paid him nothing the whole crossing, the chest stays shut.

- On the card: His chest holds every fare he ever took. Yours are on top. Mechanism: `fare-back`.

**Enemies inside.** The Drowned Man, The Cutpurse and Her Brother, The Footpad, The Toll-Men.

**Names.** The Grey Ferry, Widow’s Crossing, The Chain Ferry at Dun, Sorrow Water Ferry, The Last Penny, Eelpool Ferry, The Slow Boat, Black Water Crossing, The Rope Ferry, Mirewater Ferry.

**Leads to.** Port, Fen, Salt marsh, Drowned village, Village, Market town, Pilgrim road, Toll bridge, Ford. **Reached from.** Port, Toll bridge, Fen, Drowned village, Sunk abbey, Ford, Wreckers’ coast, Salt marsh, Wreck.

<a id="wreckers-coast"></a>
#### Wreckers’ coast

*A poor village with a very good lamp.*

`wreckers-coast` · Water · Mid · Common · 5 steps · danger 2

**On the road card.** Cargo, cheap and wet. There would be more of it if somebody lit the lamp. It may hold: Gear, Trade, Coin, Rest, Something worse.

**The law: False lights.** The village lives by its lamp. At any place to go you may light it, in place of what the place holds: a ship comes in, and you fight its crew at once. Win, and you take cargo a tier above what the place would have given, and a Guilt. Each ship after the first comes with a crew 1 level stronger.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `make-a-fight`.
- On the sheet: A fight made on purpose, for better goods and a worse conscience. The Oathbound will not light it. Cargo is gear, goods and coin, never a lesson or a mending. The Wrecked Crew start half-drowned: three men down, one more on his feet each round.

**The stay.** gate → places → fight → places → way out. Fights at: The Shingle, The Cliff Path.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Salvage Sheds | service | Last month’s cargo, cheap, with the marks filed off | Price |
| The Widow’s Kitchen | service | Fish stew and a bed that was somebody’s | Price |
| The Chapel of the Drowned | service | A Guilt heard. The priest has heard this one before | Price |
| The Net Lofts | door | Hands for a night’s work, and dice while they wait | Wager |
| The Lamp Rock | door | The lamp itself, and who keeps the oil | Choice |
| The Cove | unknown | Something came in on the tide without being asked | Choice |
| The Exciseman’s Grave | unknown | Fresh flowers. Nobody here liked him | Choice |

**The gate: The Cliff Road.** The village watches strangers the way it watches weather. Bars it: The Knife-Man, The Poacher, The Cutpurse and Her Brother, The Bailiff’s Men.

**The guardian: The Headland.** The excise, or the people the excise is afraid of. Bars it: The Reavers, The Tax Farmer and His Guard, The Thief-Taker, The Jarl and His Hearth-Men.

- Twist: For each ship you brought in, whoever holds the headland has 8 more Health, and the village will not be seen with you. If you never lit the lamp, the village wants you gone as well: stones from the cliff, 3 Health a round.

**The parting: The stranger’s share.** The village shares out what came ashore. Of the cargo you landed, half stays here, rounded up, and you choose which half. Presence 4, or 10 coin to the widows, makes it a third. If you landed nothing, a widow feeds you: heal 6.

- On the card: Wrecked cargo is shared by custom. A stranger’s share is small. Mechanism: `village-share`.

**Enemies inside.** The Knife-Man, The Drowned Man, The Wrecked Crew\*, The Reavers, The Poacher.

**Names.** Lantern Cove, Wrack Head, The Widow Rocks, Falselight, Corpse Sound, Gull Scar, The Teeth, Sorrow Cove, Marrow Head, Dusk Haven.

**Leads to.** Port, Wreck, Salt marsh, Cave, Fair of thieves, Hamlet, Ferry, Ice road. **Reached from.** Port, Cave, Salt marsh, Wreck, Ice road, Fair of thieves.

<a id="salt-marsh"></a>
#### Salt marsh

*Twice a day the sea takes it back and counts what is on it.*

`salt-marsh` · Water · Mid · Uncommon · 7 steps · danger 2

**On the road card.** Salt pans, cockle beds, a wreck out on the flats. Rich while the tide is out. Then the tide comes in. It may hold: Food, Coin, Gear, Mending, Something worse.

**The law: The tide.** The tide is out when you arrive and turns after your fourth step. While it is out, every set of doors has a fourth, out on the flats. Once it is in, every fight is fought in rising water: from round 4, each side loses 4 Health at the end of every round.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `two-phase`.
- On the sheet: Two laws in one stay, and the map shows where the turn falls. Take from the flats early; after the turn, win fast or lose alongside your enemy. The rising water counts toward the Wound line like any other loss.

**The stay.** gate → places → fight → places → fight → places → way out. The tide turns after the fourth step: two visits to the flats, then two fights in the water. Fights at: The Creek, The Sea Wall.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Salt Pans | door | White gold, bagged and waiting for a cart | Choice |
| The Cockle Beds | door | Out on the flats: food, and now and then a pearl | Venture |
| The Seal Bank | door | Out on the flats: something the seals are keeping off | Venture |
| The Samphire Women | service | Salve, a Wound mended, the hour of the turn told exactly | Price |
| The Wildfowler’s Hide | service | A crossbow and bolts, sold by a man who dislikes company | Price |
| The Salt-Boilers’ Sheds | service | A fire that never goes out, and a floor to sleep on | Price |
| The Wreck on the Flats | unknown | Ribs in the mud, and footprints going out but not back | Choice |
| The Causeway Cross | unknown | Somebody tied to it, for the tide | Choice |

**The gate: The Sea Wall Gate.** Men who know the hour of the tide and will not tell it. Bars it: The Poacher, The Cutpurse and Her Brother, The Knife-Man, The Drowned Man.

**The guardian: The Last Causeway.** A boat, drawn up where no boat should be at this tide. Bars it: The Reavers, The Fen Lights, The Jarl and His Hearth-Men.

- Twist: The tide is full. From round 4 each side loses 4 Health at the round’s end, as the law has it; from round 7, 8. The enemy knows the marsh and you do not: it is spared the first loss.

**The parting: Ebb or flood.** Wait for low water: take one door out on the flats that you passed by. Or go with the tide and reach the next place before its trouble does: if it lies under a state, the state has not yet come, and the place is plain.

- On the card: Wait for the ebb and the flats open again. Go now and you arrive early. Mechanism: `wait-or-go`.

**Enemies inside.** The Drowned Man, The Poacher, The Fen Lights, The Knife-Man, The Reavers, The Wrecked Crew\*.

**Names.** The Saltings, Greyflats, Widow’s Wash, Eel Saltings, Sorrow Flats, The Sinking Hundred, Gullmarsh, Brackwater, The Dun Wash, Cocklestrand.

**Leads to.** Port, Fen, Wreckers’ coast, Wreck, Ferry, Drowned village, Leper house, Hamlet. **Reached from.** Port, Fen, Drowned village, Sunk abbey, Ferry, Wreckers’ coast, Wreck, Leper house.

<a id="wreck"></a>
#### Wreck ★

*She broke her back on the bar, with her hold still full.*

`wreck` · Water · Mid · Uncommon · 5 steps · danger 2

**On the road card.** A full hold, and nobody’s. Whatever you take, you carry in your arms. It may hold: Gear, Coin, Trade, A follower, Something worse.

**The law: Arms full.** What you take from the wreck you carry in your arms: every find is a Salvage card in your fight deck until you have passed the way out. It does nothing in your hand. You may drop it for 1 Effort to gain 8 Guard, and then it is lost. What you still carry when you leave is yours.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `loot-in-deck`.
- On the sheet: Every find makes the next fight worse and can save your life in it, once, at the price of itself. A follower carries one piece for you: it stays out of your deck. With Might 4, so do you.

**The stay.** gate → places → fight → places → way out. Fights at: The Tilted Deck.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Hold | door | Bales, casks and crates, some of them dry | Venture |
| The Captain’s Cabin | door | Charts, a sea chest, a good coat | Check |
| The Purser’s Chest | door | The ship’s coin, and the ship’s debts | Check |
| The Beach Camp | service | Survivors round a fire of ship’s timber: a rest, a share of biscuit | Price |
| The Carpenter’s Locker | service | Tools, nails, pitch: gear mended, by you, for a salvaged piece | Price |
| The Forecastle | unknown | Somebody is still aboard | Choice |
| The Chain Locker | unknown | Whatever she was carrying in irons | Choice |

**The gate: The Strand.** Others got here first and do not mean to share. Bars it: The Knife-Man, The Cutpurse and Her Brother, The Wrecked Crew\*.

**The guardian: The Tide Line.** The owners, or people prepared to say so. Bars it: The Reavers, The Slaver and His Crew\*, The Jarl and His Hearth-Men.

- Twist: Fought on the tide line with your arms full. Every Salvage card you still carry is in your deck: drop it for 8 Guard and lose it, or carry it through the fight.

**The parting: The strongbox.** The last thing off the wreck is its strongbox. Open it here (Finesse 4, or picks; or a crowbar, and half of what is inside is broken), or carry it: it takes a place in your pack, and any smith opens it for 5 coin. Inside: 40 coin and a Rare thing.

- On the card: The ship’s strongbox: locked, and heavier than it should be. Mechanism: `locked-box`.

**Enemies inside.** The Knife-Man, The Drowned Man, The Wrecked Crew\*, The Cutpurse and Her Brother, The Reavers.

**Names.** The Saint Maren, The Good Hope of Wend, The Widow’s Dowry, The Grey Gull, The King’s Ransom, The Patient, The Brannoc, The Three Sisters, The Osyth of Carrow, The Long Voyage.

**Leads to.** Wreckers’ coast, Port, Salt marsh, Cave, Ice road, Ferry, Hamlet. **Reached from.** Port, Wreckers’ coast, Salt marsh, Ice road.

<a id="ice-road"></a>
#### Ice road

*The lake is the road until spring, and spring has a say.*

`ice-road` · Water · Late · Uncommon · 6 steps · danger 3

**On the road card.** A frozen crossing: a sledge camp, a ship held in the ice. Cold hands are slow, and keep what they hold. It may hold: Gear, Rest, Food, Coin, Something worse.

**The law: Cold hands.** Your hands are slow in the cold. You draw 3 cards a round here, not 5. But nothing is thrown down: cards you do not play stay in your hand, which holds up to 8.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `cold-hands`.
- On the sheet: Every card is Held on the ice. A hand can be built over three rounds and spent in one; a burden drawn stays until the fight ends. Nerve spent on a fresh hand throws down everything you were keeping.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Open Ice, The Pressure Ridge.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Fishing Holes | service | A windbreak, a fire on a sledge, fish | Price |
| The Sledge Camp | service | Furs, a winter cloak, gear from across the water | Price |
| The Charcoal Sled | service | A warm hour: in your next fight you draw 5, as anywhere | Price |
| The Ice-Bound Ship | door | Frozen in since the first frost, with her crew’s winter stores | Venture |
| The Thin Place | door | The short way. Walk past the next fight, or go through: 8 Health and a Fen-Water | Check |
| The Beacon Poles | unknown | The marked road. Somebody has moved the poles | Choice |
| The Frozen Traveller | unknown | Sitting up, pack still on, a letter in his hand | Choice |

**The gate: The Shore Ice.** Raiders use the ice as you do, and for the same reason. Bars it: The Reavers, The Lost Soldier, The Mad Hermit, The Wildman\*.

**The guardian: The Far Shore.** It has walked across behind you, and it is not out of breath. Bars it: The Jarl and His Hearth-Men, The Winter Pack\*, The Pale Rider, The Famine.

- Twist: Your hands are at their worst on the far shore: you draw 2 a round. But the hand you held when the last fight ended comes into this one with you.

**The parting: A fire on the shore.** Thaw by the fire: heal 6. Then choose one card in your deck: from now on it is Held. Left in your hand at a round’s end it stays there, on any road.

- On the card: By the fire, you find you have learned how to keep hold of something. Mechanism: `card-gains-held`.

**Enemies inside.** The Reavers, The Wildman\*, The Mad Hermit, The Drowned Man, The Child on the Road, The Winter Pack\*.

**Names.** The Winter Road, The White Crossing, Hild’s Ice, The Frozen Sound, The Long White, Coldwater Road, The Glass Mile, The Grey Ice, Marrowfrost Road, The Silent Crossing.

**Leads to.** Mountain pass, Wolf-wood, Port, Wreck, Hermitage, Watchtower, Dead city, Wreckers’ coast. **Reached from.** Wolf-wood, Mountain pass, Wreckers’ coast, Wreck.

### Uncanny

*A place that should not be there, and is.*

<a id="standing-stones"></a>
#### Standing stones ★

*Nobody knows who raised them. Everybody knows not to count them.*

`standing-stones` · Uncanny · Any depth · Uncommon · 5 steps · danger 2

**On the road card.** A ring of stones and the people who meet in it. Inside, you are not arranged as you were. It may hold: A change in you, A lesson, A curse, Rumours, Something worse.

**The law: Nothing where it was.** At the gate, choose 2 of your attributes. They change places for as long as you are inside the ring.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `attributes-swap`.
- On the sheet: Everything that reads an attribute reads the new number: what your cards add, every check, the Nerve that Will gives, the followers that Presence holds. A follower your new Presence cannot hold waits outside the ring.
- By depth: Late: you choose three, and they turn one place round.

**The stay.** gate → places → fight → places → way out. Fights at: The Avenue.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Altar Stone | door | Something left on it, and something expected in return | Choice |
| The Bone Pit | door | Offerings, a long way down | Venture |
| The Fallen Stone | door | It could be raised again, by a strong back or a clever one | Check |
| The Sighting Stone | service | Look through the hole: the roads ahead, and what lies over them | Price |
| The Keeper of the Ring | service | A lesson that raises whichever attribute stands in the place of the one taught | Price |
| The Thirteenth Stone | unknown | There were twelve when you came in | Choice |
| The Cult’s Fire | unknown | Hoods, candles, and a place left open in the circle | Choice |

**The gate: The Outer Ditch.** Five hoods, five candles. One of them is somebody’s daughter. Bars it: The Hedge-Witch, The Acolytes\*, The Mad Hermit, The Road Preacher.

**The guardian: The Centre.** A bone mask, and behind it someone who read the wrong book properly. Bars it: The Hierophant\*, The Child on the Road, The One Who Wears Your Face, The Night Mother, The Last Lord.

- Twist: He turns the ring. Each round your attributes move one place round: Might to Finesse, Finesse to Wits, Wits to Will, Will to Presence, Presence to Might. The same deck is paid by a different number every round.

**The parting: Stepping out.** As you step out of the ring your two attributes go back to their places. Or they do not: you may leave them exchanged, for good.

- On the card: The ring would give you back as you were. You need not take it. Mechanism: `keep-the-swap`.

**Enemies inside.** The Acolytes\*, The Hedge-Witch, The Mad Hermit, The Child on the Road, The Fen Lights.

**Names.** The Nine Sisters, The Crone’s Teeth, The Dancers, Harrow Ring, The Thirteen, The Wedding Party, Rookstones, The Hag’s Table, The Counting Stones, The Silent Men.

**Leads to.** Heath, Moor, Barrow field, Witch-wood, Crossroads, Hermitage, The house that was not there, any wild place. **Reached from.** Hermitage, Penitents’ stair, Heath, Moor, Barrow field, Sunk abbey, Crossroads, Witch-wood, The house that was not there.

<a id="crossroads"></a>
#### Crossroads

*Four roads, a gibbet, and somebody who has been expecting you.*

`crossroads` · Uncanny · Any depth · Uncommon · 4 steps · danger 2

**On the road card.** You may ask for anything here. You will be told what it costs, and it is never coin. It may hold: What you ask for, A change in you, Something worse.

**The law: Ask and be answered.** Once at each place to go you may name what you want, in place of what it holds: gear, a card, coin, a mending, a follower, a burden gone. It is offered at once, at a price that is never coin: 6 Health, 2 of your maximum Health, a burden, a card, a follower, or 1 Nerve that you hold. Refuse the first price and you must pay the second.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `ask-and-pay`.
- On the sheet: The price is drawn from what you have, so a character with nothing to lose is asked for Health. A card taken in payment is of the crossroads’ choosing, not yours. The Pact-bound have dealt here before and hears both prices at once.
- By depth: Late: what is offered is a tier better, and so is what is asked: an attribute point and a trait are added to the prices.

**The stay.** gate → places → places → way out.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Stranger’s Fire | service | The one who asks what you want | Price |
| The Buried Thing | door | Dug in where four roads meet, so it cannot find its way home | Venture |
| The Milk Stone | door | Offerings left for somebody. Take, or add | Choice |
| The Fiddler | door | He will play you for it | Wager |
| The Signpost | unknown | Four arms, and none of them names where you came from | Choice |
| The Gibbet Cage | unknown | Its tenant would like a word | Choice |
| The Suicide’s Grave | unknown | Unmarked, and tended | Choice |

**The gate: The Fourth Road.** Somebody waiting, who says they were told to. Bars it: The Footpad, The Hedge-Witch, The Hanged Men, The Child on the Road.

**The guardian: The Road You Did Not Come By.** It arrives when you are ready to leave. It has your walk. Bars it: The Child on the Road, The Hanged Men, The One Who Wears Your Face, The Night Mother, The Pale Rider.

- Twist: It came by the road you did not take, and it knows what you asked for. For each thing you asked for and were given, it has 6 more Health. Ask for nothing and it is a tired traveller, 1 level lower.

**The parting: The fourth road.** Name a family of place. A fourth road is added to the next three, leading to a place of that family. The crossroads keeps your shadow for it: one Dread joins your deck, and it cannot be cast out until that place is behind you.

- On the card: Three roads lead on. A fourth can be named, at a price. Mechanism: `fourth-road`.

**Enemies inside.** The Hedge-Witch, The Hanged Men, The Child on the Road, The Footpad, The Fen Lights.

**Names.** The Hanging Cross, Sorrow’s Cross, Hag Cross, The Wrong Turning, Gallow Cross, Dusk Cross, The Fiddler’s Cross, Nine Ways, The Buried Cross, Widow’s Cross.

**Leads to.** any town place, any wild place, any ruin place, any holy place, any uncanny place, any outcast place, any war place. **Reached from.** Heath, Old road, Gallows hill, Standing stones, Witch-wood, The house that was not there, The Dead Men’s Fair.

<a id="witch-wood"></a>
#### Witch-wood

*The trees are hung with things people wanted to forget.*

`witch-wood` · Uncanny · Mid · Uncommon · 6 steps · danger 2

**On the road card.** Charms, curses, a wise-woman’s cot. The wood keeps a little of you at every step. It may hold: A curse, Something laid down, A relic, Mending, Something worse.

**The law: Hung on the trees.** At each step inside the wood, 1 card of your choice is hung on the trees and is out of your deck. Burdens will not hang. At the way out, after the fight, take them all back, or leave any you like for good: for each one left, a curse card of the wood’s choosing joins your deck.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `cards-hung`.
- On the sheet: Four steps inside, four cards hung: the deck you bring to the oldest tree is your best cards and all your burdens. Leaving cards is laying them down for nothing, paid for in curses that a character without Wits can hardly use.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Thorn Path, The Clearing.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Witch’s Cot | service | Salve, a curse lifted, a curse taught | Price |
| The Charm-Seller’s Stump | service | Small relics, on trust that they work | Price |
| The Hanged Dolls | door | One for everybody in the nearest village. One is new | Choice |
| The Black Pool | door | Look in: the roads ahead, or something looking back | Check |
| The Rag Tree | unknown | Other people’s cards, hung and never fetched | Venture |
| The Ring of Toadstools | unknown | Somebody asleep inside it, for a long time | Choice |
| The Lost Child | unknown | Crying, a little way off the path, exactly as a child cries | Choice |

**The gate: The Thorn Hedge.** She would rather not hurt you. She would rather you turned round. Bars it: The Hedge-Witch, The Wildman\*, The Child on the Road.

**The guardian: The Oldest Tree.** Everything hung in the wood hangs, in the end, from her. Bars it: The Night Mother, The Bog-Witch\*, The Grey Sister.

- Twist: She holds a thread to every card hanging on the trees: for each one, she starts every round with 3 Guard. Hang little and she is an old woman. Hang much and she is the wood.

**The parting: Her mark.** Take the mark: for the rest of the road the first curse card you play in each fight costs nothing, and every holy place charges you double. Refuse, and she laughs, and you settle with the trees as the law allows.

- On the card: She offers her mark. It is a gift, and it shows. Mechanism: `witch-mark`.

**Enemies inside.** The Hedge-Witch, The Child on the Road, The Fen Lights, The Wildman\*, The Mad Hermit, The Acolytes\*.

**Names.** Hagshaw, The Witchwood, Crone’s Holt, Thornmother Wood, The Whispering Shaw, Nightshade Holt, The Wood of Rags, Elder Mother’s Wood, Yarrow Holt, The Black Holt.

**Leads to.** King’s forest, Fen, Standing stones, Crossroads, Wolf-wood, Hermitage, The house that was not there, Hamlet, Moor. **Reached from.** King’s forest, Fen, Wolf-wood, Standing stones, Crossroads, The house that was not there.

<a id="house-not-there"></a>
#### The house that was not there ★

*It was not on this road yesterday. Dinner is laid for you.*

`house-not-there` · Uncanny · Mid · Legendary · 6 steps · danger 3

**On the road card.** A lit house, a generous host, anything you could want. You cannot die here. That is counted. It may hold: A card, Rest, Gear, A change in you, Something worse.

**The law: The Host keeps count.** You cannot die in this house. Your Health cannot fall below 1 here, whatever is done to you. The Host keeps count: for each blow that would have killed you, a Deep Wound joins your deck at the door as you leave.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `cannot-die`.
- On the sheet: Fight as recklessly as you like, and count. A Deep Wound cannot be played and costs 1 Health each time it is drawn; a leech can make it a Wound. At 1 Health you fight on: the fights here end when the enemy is down or when you yield.
- Condition: Met once in a run at the most. It is never on the same road twice.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Long Corridor, The Stair That Goes Up Twice.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Dining Hall | service | A feast: Health full, and you will be asked back | Price |
| The Library | service | Any one card you can name, taught in an evening | Price |
| The Guest Room | service | The best sleep of your life, and a dream that stays | Price |
| The Cellar | door | A hundred years of wine, and the door to the lower cellar | Venture |
| The Mirror Room | door | One of them shows you as you could be | Choice |
| The Portrait Gallery | unknown | The last frame holds a face you shave | Choice |
| The Locked Nursery | unknown | Somebody inside is counting, quietly | Choice |
| The Kitchen | unknown | Nobody cooks. Dinner is always ready | Choice |

**The gate: The Front Door.** A servant who is certain you are expected. *(Not shown on the road card.)* Bars it: The Child on the Road, The Fen Lights, The Grey Sister.

**The guardian: The Door You Came In By.** He is delighted you could come. He would be so sorry to see you go. Bars it: The Host\*, The One Who Wears Your Face.

- Twist: He cannot kill you and does not try. At each round’s end he returns, in one blow, exactly the Health your attacks took from him that round. The fight ends when he is down, or when you walk out: then every death he counted is owed twice.

**The parting: Staying to dinner.** At the door the count is paid: a Deep Wound for each death. Or the Host forgives all of it, if one of your followers stays to dinner. They do not leave the house. With no follower to offer, he will take 3 of your maximum Health for each Deep Wound in its place, should you prefer.

- On the card: The Host will forgive the whole count, if somebody stays. Mechanism: `guest-for-the-count`.

**Enemies inside.** The Child on the Road, The Fen Lights, The Grey Sister, The Duellist, The Knife-Man, The Hanged Men.

**Names.** The House at the Turn of the Road, The Lit House, Nobody’s Hall, The House with One Lamp, The Kind House, Welcome Hall, The House in the Hollow, Latecomers’ Hall, The Guest House.

**Leads to.** any wild place, any ruin place, any uncanny place, Crossroads, Witch-wood, Old road. **Reached from.** Standing stones, Crossroads, Witch-wood.

<a id="dead-mens-fair"></a>
#### The Dead Men’s Fair

*One night a year the dead sell what they died with.*

`dead-mens-fair` · Uncanny · Late · Mythic · 6 steps · danger 3

**On the road card.** A fair held by the dead. On one table lies everything you carried in your last life. Coin is not taken. It may hold: Gear, A card, A relic, A change in you, Something worse.

**The law: Priced in what you are.** Coin does not pass at the Dead Men’s Fair. Everything is priced in what you are. A Common thing costs 2 of your maximum Health. An Uncommon thing costs 4, or 1 Nerve that you hold. A Rare thing costs 1 point of an attribute. The dead buy as well as sell: for each burden you sell them, your maximum Health rises by 2.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `pay-in-self`.
- On the sheet: On the first table lie the deck and the gear your last character died with, piece by piece, at these prices. If nobody of yours has died on the road, the table holds a stranger’s. What is paid here does not come back by any means.
- Condition: One of a kind. It is on no road until late depth, and it is offered once: turn away and it is not seen again in that run.
- After: Whoever buys three things or more is known to the dead from then on: no enemy that is of the Dead will be the first to strike. In every later fight with one, it does nothing in round 1.

**The stay.** gate → places → fight → places → places → way out. Fights at: The Dark between the Stalls.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Table of Your Own | service | Everything your last life ended with, laid out and labelled | Price |
| The Weigher | service | He tells you what you are worth, and changes one kind for another | Price |
| The Stall of Last Words | service | What the dead know of the roads ahead: the whole of the next place, shown | Price |
| The Stall of Names | door | A trait to sell, and somebody else’s to buy | Deal |
| The Ring of the Dead | door | They will fight you for a stake of Health. They are not tired | Wager |
| The Players | unknown | A play about somebody’s death. The lead is familiar | Choice |
| The Pie-Woman | unknown | Hot, and she will not say of what. Do not eat | Choice |
| The Gate-Penny Man | unknown | He kept what you paid to come in | Choice |

**The gate: The Fair Field Gate.** A dead man asks for the gate-penny. He does not mean coin. Bars it: The Hanged Men, The Barrow-King, The Grave-Bride\*.

**The guardian: The Last Stall.** The one who walked this road before you, and would like it back. Bars it: Your Own Dead.

- Twist: It carries the deck your last character died with, and plays two of its cards at you each round. Whatever you bought from its table tonight is missing from that deck.

**The parting: Unfinished business.** Beaten, it holds out the thing it died wanting. Take it: its ambition becomes a second ambition of yours, counted from where it stood, and what it pays when met is yours. Refuse, and at cock-crow the field is empty.

- On the card: Your dead has one thing left that it would not sell. Mechanism: `inherit-ambition`.

**Enemies inside.** The Hanged Men, The Barrow-Wight, The Grave-Bride\*, The Barrow-King, The Ashen Host.

**Name.** The Dead Men’s Fair. Also called: The Midnight Market, Saint Nobody’s Fair, The Fair on the Wrong Day.

**Leads to.** Crossroads, Barrow field, Old road, Catacomb, Heath. **Reached from.** Crossroads, The house that was not there.

**Doubt.** Leans on the game remembering the last character who died. The combat catalogue’s Your Own Dead already assumes it.

### Outcast

*Where the people go whom the other places will not have.*

<a id="outlaw-camp"></a>
#### Outlaw camp

*Forty men who could not go home, and one who will not.*

`outlaw-camp` · Outcast · Early · Common · 6 steps · danger 2

**On the road card.** Stolen goods, a fence, hard men round a fire. A man beaten here can be spared, and remembers it. It may hold: Gear, A follower, A lesson, Coin.

**The law: An open hand.** When an enemy in the camp is at half Health or less, you may offer your hand in place of a blow: the fight ends, you take no spoils, and he stands with you at the way out: his card (deal 6, or gain 6 Guard) is in your deck for that fight. The Chief cannot be offered your hand.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `spared-men-join`.
- On the sheet: Spoils now, or a man later. You choose which the card does each time it is played. After the way out one of them may follow you, if your Presence has room.

**The stay.** gate → places → fight → places → fight → way out. Three men may be spared before the Chief: the sentry at the gate and one at each fight. The second fight runs straight on to him. Fights at: The Ring by the Fire, The Snare Line.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Cooking Fire | service | Venison that is the king’s, and a place to sleep near it | Price |
| The Fence | service | Good gear, cheap, with a history | Price |
| The Archery Butts | service | Finesse, taught by men who eat by it | Price |
| The Loot Pit | door | The band’s common stock, under a hurdle and a guard | Venture |
| The Chief’s Table | door | Work, for somebody he can afford to lose | Deal |
| The Lookout Oak | door | Climb it: every road for a day’s walk | Check |
| The Prisoner’s Tree | unknown | A merchant’s son, tied, and priced | Choice |

**The gate: The Sentry’s Whistle.** You heard the whistle. He meant you to. Bars it: The Poacher, The Footpad, The Starved Deserter.

**The guardian: The Chief’s Ground.** He leads because nobody has yet beaten him before the others. Bars it: The Outlaw Chief\*.

- Twist: He fights in front of his men, and they are counted. For each man you spared in the camp, his Rally (heal 8) fails once, and that man’s card is in your deck. For each you killed there, his blows deal 2 more.

**The parting: The chief’s horn.** Take the horn from his belt. Once on this road, at the start of any fight, sound it: every man you spared in the camp fights that fight at your side, his card in your first hand. Then they have paid, and the horn is a horn.

- On the card: The band will come once, for whoever holds the horn. Mechanism: `summon-once`.

**Enemies inside.** The Poacher, The Footpad, The Starved Deserter, The Cutpurse and Her Brother, The Drunk Knight, The Black Fletcher.

**Names.** Wolfshead Hollow, The Hidden Dene, Outlaws’ Oak, The Free Company’s Rest, The Camp at Crow Scar, Broken Men’s Dell, The Lost Hundred, Ragged Holt, Masterless Dene, The Green Camp.

**Leads to.** King’s forest, Heath, Hamlet, Village, Toll bridge, Fair of thieves, Old road, Cave, Gallows hill. **Reached from.** King’s forest, Wolf-wood, Crossroads, Fair of thieves.

<a id="leper-house"></a>
#### Leper house

*Outside the walls by law, and kinder than anything inside them.*

`leper-house` · Outcast · Mid · Uncommon · 5 steps · danger 1

**On the road card.** The sick, and those who nurse them. They take from you what nobody else will, and ask a promise for it. It may hold: Something laid down, Mending, An errand, A blessing.

**The law: A burden for a promise.** At each place to go inside, the house lifts one burden from your deck and asks no coin. For each, A Promise joins your deck: alms of 8 coin, to be laid at the next holy place you enter. Lay them there and the Promise is kept. Pass a holy place by, or fail to pay, and each becomes Shame.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `burden-for-promise`.
- On the sheet: A Promise cannot be played, and a kept one becomes a Rare card of your choosing. So the house trades a burden for a dead card, a debt of 8 coin and your choice of road: the next holy place is where you are going. A holy place is passed by when a road to one is offered and you take another.

**The stay.** gate → places → fight → places → way out. Fights at: The Outer Yard.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Infirmary of the Clean | service | Wounds dressed by people with a great deal of practice | Price |
| The Saint’s Bath | service | The Pox and Grave-Rot washed, slowly | Price |
| The Garden of Simples | service | Salve, and what to do with it | Price |
| The Alms Box | door | Give, or take. Nobody is watching it | Choice |
| The Master’s Cell | door | A letter to carry to somebody who will not want it | Deal |
| The Chapel Squint | unknown | A slit in the wall, for hearing mass from outside | Choice |
| The Clapper Gate | unknown | Somebody healthy, begging to be let in | Choice |

**The gate: The Road Outside.** Townsmen with torches, come to move the house further off. Bars it: The Townsmen\*, The Beggar King’s Boys, The Bailiff’s Men, The Road Preacher.

**The guardian: The Boundary Cross.** The torches again. There are more of them now. Bars it: The Townsmen\*, The Flagellants\*, The Grey Sister, The Tax Farmer and His Guard.

- Twist: Townsmen with torches, and afraid of what you have touched. For each burden the house lifted from you, they hang back a round: they shout, and do not strike.

**The parting: Alms in hand.** Leave something with the house: 12 coin, a piece of gear, or a card laid down. For each thing left, one Promise you carry is kept here and now, and becomes what a kept promise becomes.

- On the card: The house asks nothing. You may give anyway, and be quit of a promise. Mechanism: `promise-paid-now`.

**Enemies inside.** The Townsmen\*, The Beggar King’s Boys, The Plague Cart, The Grey Sister, The Flagellants\*, The Road Preacher.

**Names.** Saint Maren’s Lazar House, The Spital at Dun, Clapper End, Saint Neot’s Without, The Clean Brothers, Lazar Cot, The House of the Bell, Saint Sidwell’s Spital, The Outer Hospital, Mercy Without the Walls.

**Leads to.** Pilgrim road, Abbey, Wayside shrine, Market town, Plague village, Salt marsh, Hermitage, Cathedral close. **Reached from.** Pilgrim road, Abbey, Salt marsh, Crossroads, Plague village.

<a id="plague-village"></a>
#### Plague village

*The doors are marked, the well is sweet, and nobody is selling.*

`plague-village` · Outcast · Mid · Common · 5 steps · danger 3

**On the road card.** A whole village, open and unattended. Everything is free. Everything has been breathed on. It may hold: Gear, Rest, Mending, Food, A follower, Something worse.

**The law: Free, and unclean.** Nothing in the village has a price, because nobody is left to ask one: every service, door and ware is free. Each thing you take or use adds a red cross to a deck of 10 blanks. After the way out, turn 3 cards: each red cross turned is the Pox in your deck.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `free-with-reckoning`.
- On the sheet: The count is shown, so the odds are yours to read: three things taken is about two chances in three of one Pox. A leech’s mask takes 2 red crosses out before the turn. The Pox makes the first card you play in a round cost 1 more when it is drawn; an infirmary cures it.

**The stay.** gate → places → fight → places → way out. Fights at: The Street of Crosses.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Shut Inn | service | A bed, a full larder, nobody at the bar | Price |
| The Smithy Left Open | service | Finished work on the bench: gear, for the taking | Price |
| The Apothecary’s Shelves | service | Salve and physic. He trusted them too | Price |
| The Priest’s House | service | He is dying, and has time for one more confession | Price |
| The Red-Cross Doors | door | Three houses, each as its people left it | Venture |
| The Granary | door | Enough for a winter, and the rats are dead too | Choice |
| The Child at the Window | unknown | Alive, and alone, and not coughing | Choice |
| The Open Grave | unknown | Not yet filled in. Something in it moved | Choice |

**The gate: The Warning Post.** A cordon, paid to keep the sickness in. You are going the wrong way. Bars it: The Bailiff’s Men, The Sergeant-at-Arms, The Beggar King’s Boys, The Plague Cart.

**The guardian: The Lime Pit.** A beak full of herbs, and a rod to keep you at its length. Bars it: The Plague Doctor\*, The Plague Cart, The Famine.

- Twist: The rod keeps you at its length: you may play no attack card in a round until you have played a guard card. Each blow of his that reaches your Health adds a red cross to the village’s deck.

**The parting: Burn what you took.** After the three cards are turned, you may burn everything you took from the village, down to the bread. What cannot be burned, a mending or a night’s rest, is paid for with 5 Health each. Do it, and the red crosses you turned are struck out: no Pox joins your deck.

- On the card: After the reckoning, there is still one way to be clean. Mechanism: `give-all-back`.

**Enemies inside.** The Plague Cart, The Beggar King’s Boys, The Resurrection Men, The Grey Sister, The Flagellants\*, The Cutpurse and Her Brother.

**Names.** Withern-under-Cross, The Shut Village, Redcross Thorpe, Limepit, Sorrowstead, Crossdoor, The Silent Thorpe, Nether Quiet, Lostwick, Coldhearth.

**Leads to.** Leper house, Burnt land, Hamlet, Abbey, Battlefield, Fen, Old road, Sacked town. **Reached from.** Burnt land, Battlefield, Siege camp, Sacked town, Crossroads, Leper house.

<a id="fair-of-thieves"></a>
#### Fair of thieves

*Everything here was somebody else’s last week.*

`fair-of-thieves` · Outcast · Mid · Uncommon · 5 steps · danger 2

**On the road card.** Stolen goods, a fighting ring, a book open on every bout. You can put coin on yourself. It may hold: A wager, Gear, Coin, A lesson, A follower.

**The law: The book is open.** Before any fight at the fair you may stake up to 30 coin on yourself with the book. Win within 4 rounds and the stake is doubled. Win slower and you get it back. Lose or yield, and it is gone.

- Holds: from the gate fight to the way out. Cuts both ways. Mechanism: `bet-on-yourself`.
- On the sheet: A quick deck doubles its purse three times in a stay; a slow one can only break even, and is tempted to hurry. The Branded are known faces and get shorter odds: half as much again, not double. For Hire is paid its 4 coin on top.

**The stay.** gate → places → fight → places → way out. Fights at: The Ring, The Wagon Lines.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Fence’s Wagon | service | Gear and relics at half price, with their owners still looking | Price |
| The School | service | Finesse, a Foul card, and how not to be seen learning either | Price |
| The Poison-Seller | service | Small bottles, plainly labelled, which is the frightening part | Price |
| The Dice Cloth | door | Straight dice, crooked dice, and a man who can tell | Wager |
| The Block | door | People for sale. One of them knows your name | Choice |
| The Informer | door | He sells what he knows. He would buy what you know | Deal |
| The Stolen Relic | unknown | A saint’s arm in a sack, and three parties who want it | Choice |

**The gate: The Password.** You do not know it. They will take the other kind of fee. Bars it: The Cutpurse and Her Brother, The Knife-Man, The Footpad.

**The guardian: The Last Bout.** The fair’s own man, and the whole fair’s money on him. Bars it: The Pit’s Favourite, The Slaver and His Crew\*, The Thief-Taker, The Assassin\*.

- Twist: The whole fair has coin on it. The book takes up to 60 on this fight and pays triple for a win inside 4 rounds. Somebody has paid the other man to make it last: for the first two rounds he does nothing but guard (12).

**The parting: A job.** Take the job, and at the next town or hold you enter, one more place to go is open to you: the Job, a venture of 8 (5 finds, 3 alarms) for Rare goods. The second alarm puts the Thief-Taker at that place’s way out.

- On the card: A crew is short of a hand for work in the next town. Mechanism: `the-job`.

**Enemies inside.** The Cutpurse and Her Brother, The Knife-Man, The Pit’s Favourite, The Duellist, The Slaver and His Crew\*, The Beggar King’s Boys.

**Names.** Rogues’ Fair, The Fair at No Man’s Field, Cutpurse Green, The Black Horse Fair, Knaves’ Acre, The Fair without a Charter, Light-Finger Mead, The Wagon Fair, Gallows-Bait Fair, The Fair by Night.

**Leads to.** Market town, Port, Outlaw camp, Liberty, Wreckers’ coast, Old road, Toll bridge, Tourney field. **Reached from.** Market town, Port, Tourney field, Cistern, Wreckers’ coast, Crossroads, Outlaw camp, Liberty.

<a id="the-liberty"></a>
#### Liberty

*Forty acres where the king’s writ stops and the knife’s begins.*

`the-liberty` · Outcast · Late · Uncommon · 7 steps · danger 3

**On the road card.** Forgers, receivers, an unlicensed leech. Nobody here pays today. Everybody pays at the bar. It may hold: Gear, Mending, Trade, A follower, Something worse.

**The law: On the slate.** No writ runs in the Liberty and nobody pays today. Any price here may be chalked on the slate in place of coin, up to 60 coin in all. The slate is read at the bar, after the way out: pay the sum and a quarter more, or carry it out as Debts, one for each 10 coin owing.

- Holds: between the gate and the way out. Cuts both ways. Mechanism: `on-the-slate`.
- On the sheet: You shop with coin you have not yet won: the fights inside and the way out are what pay the slate. A Debt costs 1 Effort when drawn and 6 coin to be rid of, so carrying it is cheaper in coin and dearer in fights. The Landed have credit to 100; the Branded, to 30.

**The stay.** gate → places → fight → places → fight → places → way out. Fights at: The Alley of Knives, The Roofs.

| Location | Step | Tends to hold | Settled by |
|---|---|---|---|
| The Receiver’s Loft | service | Rare gear, stolen to order | Price |
| The Forger’s Garret | service | A seal, a pass, a pardon that will bear one look | Price |
| The Unlicensed Leech | service | Mending at half price, by a man struck off for cause | Price |
| The Stews | service | A long rest, hot water, and no questions | Price |
| The Coiners’ Cellar | door | Bad coin for good, at three to one | Deal |
| The Debtors’ Tavern | door | Hands for hire who cannot leave the Liberty, and one who would | Wager |
| The Beggar King’s Court | door | He hears petitions. He has a slate too | Deal |
| The Sanctuary Stone | unknown | A man with one hand on it and a crowd waiting for him to let go | Choice |

**The gate: The Liberty Bar.** A chain across the street, and no law on the far side of it. Bars it: The Knife-Man, The Beggar King’s Boys, The Thief-Taker.

**The guardian: The Bar Again.** Everyone you owe is waiting where the law begins again. Bars it: The Creditor, The Thief-Taker, The Beggar King\*, The Assassin\*.

- Twist: Everyone you owe is waiting where the law begins again. For each 20 coin on your slate he has 6 more Health and a clerk beside him. Pay any part of the slate during the fight, as a play that costs nothing, and that much of him sits down.

**The parting: A favour owed.** Any Debts you would carry out, the Beggar King will take in their place, all of them. You owe him one favour, and he chooses when: at some later way out on this road, the enemy there begins with 15 more Health. Until it is called in, beggars everywhere know you and do not ask.

- On the card: The Beggar King buys debts. He is paid back in other ways. Mechanism: `debts-for-a-favour`.

**Enemies inside.** The Knife-Man, The Cutpurse and Her Brother, The Beggar King’s Boys, The Pit’s Favourite, The Duellist, The Assassin\*.

**Names.** The Liberty of Saint Wend, The Sanctuary at Carrowgate, No Man’s Ward, The Mint Liberty, The Liberty of the Broken Cross, Debtors’ Ward, The Bishop’s Blind Eye, The Rookery at Greygate, The Liberty of Saint Ivo.

**Leads to.** Walled city, Old capital, Cistern, Cathedral close, Port, Fair of thieves, Catacomb. **Reached from.** Walled city, Old capital, Cathedral close, Cistern, Catacomb, Crossroads, Fair of thieves.

## New opponents

Opponents the places need that the combat catalogue does not have. One line on how each fights, to be worked up there. The picture is the placeholder in `art/manifest.json` that would stand for it.

| Opponent | Stage | How it fights | Found at | Picture |
|---|---|---|---|---|
| **The Reeve’s Champion** `reeves-champion`<br>*Paid by the town to lose to nobody from out of it.* | 2 | Armour 2. He keeps the town’s peace: if you bought off a fight inside, he opens with 14 Guard and a sneer. If you bought none, he salutes, and breaks at 15 Health, not 8. | Market town | bruiser |
| **The Slaver and His Crew** `slavers`<br>*He pays for the living, by the head, and never asks whose.* | 3 | Band of 4, 13 Health each. His Net takes a companion’s card out of your deck for this fight, and the next Net takes another. Yield, and he keeps one follower. Slain, the hold opens: a follower freed. | Port, Sacked town, Wreck, Fair of thieves | slaver |
| **The Toll-Breaker** `toll-breaker`<br>*He collects on the far bank, where there is no toll.* | 2 | One maul. Guard above 10 is wasted on it: the blow goes through whatever is left. If the bridge-reeve was paid in full he has no quarrel worth dying for, and breaks at half Health. | Toll bridge | toll-breaker |
| **The Crossbowmen** `crossbowmen`<br>*Two of them, spanning in turn. One is always loaded.* | 2 | A bolt every round (9), with no wind-up to spoil. They need room: after any round in which you deal 12 or more, they miss a round finding it. | Watchtower, Garrison, Mountain pass, Battlefield, Siege camp | crossbowman |
| **The Men-at-Arms** `men-at-arms`<br>*Paid, fed, armoured, and bored.* | 2 | Band of 3 with Armour 2, 16 Health each. The hurt man steps back: they cannot lose more than one man’s worth of Health in a round. | Old capital, Keep, Garrison, Castle, Battlefield, Siege camp, Sacked town | man-at-arms |
| **The Levy** `levy`<br>*Called up, not asked.* | 1 | Band of 6, 7 Health each. They break when two are down, unless a sergeant is in the same place: then they do not break at all, and he is the one you should have hit. | Watchtower, Garrison, Old road, Burnt land, Battlefield, Siege camp, Sacked town | levy-spearman |
| **The Gaoler** `gaoler`<br>*Every key on the ring fits something better left shut.* | 3 | Each round he turns a key: one card in your hand, your choice, is locked away until the fight ends. He has 5 keys. He hits hardest when your hand is smallest: 4 more for each card locked. | Castle | gaoler |
| **The Relic-Thief** `relic-thief`<br>*He believes in the saint. He believes more in the price.* | 1 | He runs. Each round he does not lose 8 Health he is a step further off; at three steps he is gone, with the spoils. Break him and the relic is yours, to keep or to carry back. | Wayside shrine, Pilgrim road, Abbey, Cathedral close, Barrow field, Catacomb | relic-thief |
| **The Wildman** `wildman`<br>*Somebody’s son once. The wood has him now.* | 1 | Health 30. He learns as an animal learns: any move that reached your Health he makes again next round; any that did not, he never makes twice. | Hermitage, King’s forest, Moor, Wolf-wood, Mountain pass, Cave, Ice road, Witch-wood | wildman |
| **The Flagellants** `flagellants`<br>*They have started on themselves and are looking for company.* | 2 | Band of 4, 12 Health each. Each round every man standing loses 2 Health and their blows grow by 2. They never break. Left alone behind Guard for five rounds, they fall down by themselves. | Old capital, Pilgrim road, Cathedral close, Penitents’ stair, Leper house, Plague village, the Black Pilgrimage (state) | flagellant |
| **The Inquisitor** `inquisitor`<br>*He only asks questions. The answers are your affair.* | 3 | Each round he names a kind of card. Play one of that kind and his Brand that round deals 6 more. Three rounds running without the named kind, and he must release you: the fight ends, neither won nor lost. | Cathedral close | inquisitor |
| **The Fallen Paladin** `fallen-paladin`<br>*The light still follows him. It has stopped approving.* | 3 | Armour 4. Each round he heals as much as you guarded. Take the blow, and he bleeds like anyone. | Cathedral close, Penitents’ stair, Battlefield | fallen-paladin |
| **The Verderer** `verderer`<br>*He knows every deer by sight, and now he knows you.* | 2 | Health 34, and 8 more for each Trespass. He opens with one aimed shot (18) for each Trespass, round after round, none of them to be spoiled, before he draws his knife (9). | King’s forest | hound-keeper |
| **The Bog-Witch** `bog-witch`<br>*She does not curse. She puts things where they sink.* | 3 | Health 52. Each round, the first card you play goes into the bog until the fight ends. Play your worst card first, every round, and she takes nothing you will miss. | Fen, Witch-wood | bog-witch |
| **The Winter Pack** `the-pack`<br>*Grey, thin, and in no hurry at all.* | 3 | Band of 5, 9 Health each. A worry (4 a wolf) while you hold Guard; a rush (7 a wolf) on any round after one you ended with none. The bite is 2 heavier for each Wound in your deck. They break when two are left, and come back. | Wolf-wood, Ice road | none |
| **The Revenant Knight** `revenant-knight`<br>*His lord is two hundred years dead. Nobody has relieved the watch.* | 3 | The Dead, Armour 3. Three moves in an order that never changes: Salute (10 Guard, no attack), Cut (14), Overhand (a wind-up, Spoil 10, then 24). Learn it in the first fight and it is true in the last. | Fallen hall | revenant-knight |
| **The Grave-Bride** `grave-bride`<br>*Buried in the dress, a week before it was needed.* | 3 | The Dead, Health 60. Each round she takes 1 card from your hand and holds it; they come back when she falls. Let her take a companion’s card and she takes nothing else for two rounds. | Drowned village, Dead city, The Hollow Court, Catacomb, The Dead Men’s Fair | grave-bride |
| **The Knocker** `knocker`<br>*A light where no miner is, and a tapping that counts.* | 2 | Bodiless. One knock: a light blow next round (8). Three knocks: the roof (a wind-up, Spoil 12, then 22). Without light you cannot count the knocks: in the dark its moves are hidden. | Cave, Mine | lantern-ghost |
| **The Beggar King** `beggar-king`<br>*He taxes every bowl in the city and has never held one.* | 3 | He does not fight; his court does. Band of 7, 6 Health each, and while one of them stands he takes no harm. At any time you may pay 3 coin, and one of them sits down. | Cistern, Liberty | none |
| **The Bone-Saint** `bone-saint`<br>*Hands still joined. Whatever it prays to has begun to answer.* | 4 | The Dead. It answers prayer: each curse or Litany card you play heals it 4. Plain steel it must meet with Guard like anything else. It is beaten by ordinary means and by nothing else. | Catacomb | bone-saint |
| **The Ferryman** `ferryman`<br>*He remembers every fare. He has had the time.* | 2 | Health 44. He fights only with what you paid him: the cards you gave up on the boat, played back at you in the order you paid them, 2 a round. Paid nothing, he does not bar the way out, and whoever waited on the far bank does. | Ferry | ferryman |
| **The Wrecked Crew** `wreck-crew`<br>*Half-drowned, robbed of a ship, and looking at your lamp.* | 2 | Band of 6, 8 Health each. They start with three men down, and one finds his feet each round. Finish it before they are all standing. | Wreckers’ coast, Salt marsh, Wreck | none |
| **The Acolytes** `cult-acolytes`<br>*Five hoods, five candles. One of them is somebody’s daughter.* | 2 | Band of 5, 7 Health each, a candle to each. While three or more candles burn, your curses do nothing to them. Put two out and they are frightened children. | Cistern, Standing stones, Witch-wood | cult-acolyte |
| **The Hierophant** `cult-hierophant`<br>*A bone mask, and behind it someone who read the wrong book properly.* | 3 | Health 58. Each round he turns you 1 place round the ring: Might to Finesse, Finesse to Wits, Wits to Will, Will to Presence, Presence to Might. Every round the same deck is paid by a different number. | Standing stones | cult-hierophant |
| **The Host** `the-host`<br>*He is delighted you could come. He is always delighted.* | 3 | Health 70. He never strikes first. At each round’s end he returns, in one blow, exactly the Health your attacks took from him that round. Hex does not offend him. | Heath, The house that was not there | none |
| **The Outlaw Chief** `outlaw-chief`<br>*He leads because nobody has yet beaten him before the others.* | 2 | He fights in front of his men, and they count: for each man you spared in the camp his Rally (heal 8) fails once; for each you killed there his blows deal 2 more. He cannot be offered your hand. | Outlaw camp | outlaw-chief |
| **The Plague Doctor** `plague-doctor`<br>*A beak full of herbs, and a rod to keep you at its length.* | 3 | Health 62. The rod: you may not play an attack card in a round until you have played a guard card. Each of his blows that reaches your Health adds a black card to the village’s deck. | Plague village | plague-doctor |
| **The Townsmen** `townsmen`<br>*Decent people, with torches, doing what decent people do in a crowd.* | 2 | Band of 8, 5 Health each. Brave together: while 5 or more stand, their blows deal 2 more. Put 3 down in one round and the rest remember their suppers. | Leper house | torchbearer |
| **The Assassin** `assassin`<br>*Somebody paid in advance. She is thorough about earning it.* | 3 | One blow (30), on a round she chose before the fight began: the second to the fifth, hidden. Each round you end holding 10 Guard or more, you learn one round it is not. | Walled city, Old capital, Fair of thieves, Liberty | assassin |

## States

A state is a condition that lies over a place and changes it: the same market town is a different stay under plague, on a feast day, or with its lord three days dead. The road card shows the state before the road is chosen. One state at a time, except in late depth. Each state names the families it can occur in and the kinds it must not lie over.

#### The plague is here

*Red crosses on the doors, and a cart that calls each morning.*

`plague` · Uncommon

**What changes.** Half the services are shut, and the map shows which. In any fight here, from round 5 on, every blow that reaches your Health puts the Pox in your deck. A plague doctor has set up in one of the shut doors: for 10 coin, a mask, and no Pox while you are in this place.

- The road card shows: A red cross in the corner of the road card; half its “may hold” chips struck through.
- The road card says: Half the doors are shut. Long fights leave a mark that does not wash off.
- Occurs in: Town, Hold, Holy, War, Water, Outcast. Never over: Plague village, Leper house.

#### Under siege

*Ladders against the wall, and rats at a price inside it.*

`siege` · Uncommon

**What changes.** Coin buys nothing inside. Prices are paid in provisions: each ration, salve or flask you carry counts as 10 coin, and nothing here sells them. The gate fight is against the besiegers (the Levy, the Crossbowmen, the Men-at-Arms or the Sergeant), whoever the place would have sent.

- The road card shows: Tents drawn round the place’s picture; a loaf where the coin chip would be; the gate enemy is a soldier.
- The road card says: Coin buys nothing inside. Food buys anything. The besiegers hold the road in.
- Occurs in: Town, Hold, Holy. Never over: Hamlet, Wayside shrine, Hermitage, Pilgrim road, Toll bridge, Watchtower.
- Note: A character who has hoarded salve is rich for one stay. It should be seen coming: the road card shows the tents.

#### A feast day

*Bells since dawn, and the watch drunk by noon.*

`feast-day` · Common

**What changes.** Every set of doors has one more than it should. Your first rest here costs nothing. The gate enemy is 1 level lower. No lesson can be had today: nothing that teaches a card or an attribute is open.

- The road card shows: Garlands over the card’s name; one more chip than the place should have.
- The road card says: More doors open than usual, a free bed, an easy gate. Nobody is teaching today.
- Occurs in: Town, Hold, Holy, Outcast.

#### A hard winter

*The wells are iron. The crows have stopped bothering to fly.*

`hard-winter` · Common

**What changes.** The Wound line here is 5, not 7: you take a Wound whenever you lose 5 or more Health in one round. Every rest costs double. Fire puts the line back to 7 for your next fight: a torch, a torchbearer, or 2 coin of charcoal at any service.

- The road card shows: Snow on the card’s picture; a breath-cloud beside the danger marks.
- The road card says: Cold that opens wounds. Beds are dear, and fire is worth carrying.
- Occurs in: Town, Hold, Holy, Wild, Ruin, War, Water, Outcast. Never over: Ice road.

#### Under interdict

*The church doors are nailed shut, by order of the church.*

`interdict` · Uncommon

**What changes.** No burden can be lifted here by any means, and no Litany card may be played in any fight. The clergy must still eat: relics, church plate and anything a holy service sells as goods are half price.

- The road card shows: A black bar across the card’s name; the mending and blessing chips struck through.
- The road card says: Nothing can be forgiven here. Church goods are going cheap.
- Occurs in: Town, Hold, Holy. Never over: Cathedral close, Leper house.

#### A hanging day

*A good crowd. They have brought the children.*

`hanging-day` · Uncommon

**What changes.** A scaffold stands in the place: one more place to go, where the condemned may be bought, freed or robbed. Every fight inside is fought before the crowd: deal 12 or more in a round and you have 1 more Effort in the next; gain more Guard than you deal in a round and the enemy’s attacks deal 3 more for the rest of the fight. The Headsman takes the way out.

- The road card shows: A gibbet drawn over the card’s corner; the way-out enemy is shown, and it is the Headsman.
- The road card says: A scaffold, a crowd at every fight, and the headsman on the road out.
- Occurs in: Town, Hold, War, Outcast. Never over: Gallows hill.

#### The lord is dead ★

*Three days dead, and the heirs have not finished counting.*

`lord-is-dead` · Rare

**What changes.** The law of the place is suspended: read the card as if it had none. Nobody keeps order in its stead: every fight inside pays double coin, and no fight here can be bought off, pleaded or yielded.

- The road card shows: The law box on the road card is struck through; a black banner hangs over the name.
- The road card says: The law of the place does not hold. Nothing else does either.
- Occurs in: Town, Hold, Holy, Outcast. Never over: Plague village, Watchtower, Pilgrim road, Penitents’ stair, Old capital.
- Note: One state that doubles the catalogue: every kind it can lie over plays as a second, lawless place. A law that hurt is a holiday; a law that helped is missed. It must not lie over a kind whose law is its map.

#### The tax is due

*The collector is in town, and has brought his own scales.*

`tax-day` · Common

**What changes.** At the gate, pay a fifth of your coin, or fight the Tax Farmer there in place of whoever would have barred it. If you paid, you are a ratepayer: the first service you use inside is free.

- The road card shows: A tally stick across the coin chip; the gate enemy is shown as the Tax Farmer.
- The road card says: Pay at the gate, or meet the man who collects. Those who pay are treated well.
- Occurs in: Town, Hold, Water. Never over: Ford, Ferry, Wreck, Ice road.

#### Famine

*The dogs went first. Nobody asks about the cats.*

`famine` · Uncommon

**What changes.** At the gate, feed your followers or go without them: 3 coin each, or that follower’s card is out of your deck while you are here. Every healing price is doubled. Anything edible you carry sells here for 10 coin.

- The road card shows: An empty bowl in place of the rest chip; the follower chip struck through.
- The road card says: Followers must be fed or left hungry. Healing is dear. Food sells for silver.
- Occurs in: Town, Hold, Holy, Wild, War, Outcast.

#### In flood

*The river has come up to see how everyone is getting on.*

`flood` · Common

**What changes.** One column of places to go is under water, and the map shows which. It can be reached only by wading: 6 Health, or Might 3, or a rope. The flood has carried things in: whatever a flooded place holds, it holds twice.

- The road card shows: Water drawn across the lower third of the card; one column of the map shown blue.
- The road card says: Part of the place is under water. What the water brought in is there for the wading.
- Occurs in: Town, Holy, Wild, Ruin, Water, Under. Never over: Drowned village, Sunk abbey, Ice road, Mountain pass.

#### Occupied

*Foreign banners, and a curfew nobody will explain.*

`occupied` · Uncommon

**What changes.** A patrol stops you at each place to go. Show papers (a Forged Seal, or a pass bought at the gate for 5 coin), talk past it (Presence 3), or fight it: the Levy, with no spoils. The soldiers sell what they took: gear costs a third less.

- The road card shows: A foreign banner over the card’s name; a helmet beside each chip.
- The road card says: Patrols at every turn: papers, a glib tongue, or a short fight. Soldiers sell cheap.
- Occurs in: Town, Hold, Holy, Water. Never over: Ford, Ferry, Wreck, Ice road, Hermitage.

#### A saint’s day

*The bones are out of the crypt and walking the bounds.*

`saints-day` · Uncommon

**What changes.** No Dread, Guilt or Shame can join your deck here. At the first service you use, one burden of your choice is lifted, free. The crowds are thick: the gate fight is against the Cutpurses, whoever the place would have sent.

- The road card shows: A halo behind the card’s name; a blessing chip added.
- The road card says: A day of grace: fear finds no hold, and something is forgiven. The crowds bring thieves.
- Occurs in: Town, Holy. Never over: Hermitage.

#### A witch-hunt

*Somebody’s cow died. Now everybody is looking at everybody.*

`witch-hunt` · Uncommon

**What changes.** Every curse card you play here is written in the book. At 3 entries you are accused: every service closes to you, and the Witchfinder takes the way out. Wise-women, herbwives and charm-sellers are shut for the whole stay.

- The road card shows: An open book in the card’s corner; the wise-woman’s chips struck through.
- The road card says: Every curse is written down. Too many, and the Witchfinder is waiting.
- Occurs in: Town, Holy, Wild, Outcast, Uncanny. Never over: The Dead Men’s Fair, The house that was not there.

#### A storm

*The sky came down to the hedge-tops and stayed.*

`storm` · Common

**What changes.** Any fight here not won by the end of round 6 ends there: both sides go to ground, and there are no spoils. The roads out cannot be read: the next road cards show a kind and a name, and nothing else.

- The road card shows: Rain drawn slantwise across the card; the road marks below it are blank.
- The road card says: Nobody fights for long in this. The roads beyond cannot be read.
- Occurs in: Wild, Water, War, Ruin, Hold. Never over: Ford, Watchtower.

#### A moonless night

*Dark enough that the dead mistake it for theirs.*

`moonless-night` · Common

**What changes.** All services but one are shut, and the map shows which is lit. Every fight column offers one fight more than usual: something of the Dead, whose spoils are a tier better than the living give.

- The road card shows: The card’s picture darkened; one chip lit, the others dim.
- The road card says: One door lit, the rest shut. Among the fights, something dead, and richer for it.
- Occurs in: Town, Hold, Holy, Wild, Ruin, War, Water, Uncanny, Outcast. Never over: Heath, Fallen hall.

#### A truce

*Both sides have agreed to stop until the ground dries.*

`truce` · Uncommon

**What changes.** There is no gate fight: the gate is a price, 12 coin. Whoever would have fought you there waits at the way out beside the one already there: you fight them one after the other, with no rest between, and take both spoils.

- The road card shows: A white rag tied to the gate enemy’s picture; the danger marks one higher.
- The road card says: No fight at the gate, only a price. Whoever would have fought is waiting further on.
- Occurs in: War, Hold, Town. Never over: Fallen hall, King’s forest.

#### Curfew

*The bell rings at dusk. After it, the streets belong to the watch.*

`curfew` · Common

**What changes.** The bell rings after your third step. From then on every service is shut, though doors still open, and every fight column holds one fight only: the watch (the Bailiffs; the Sergeant in late depth).

- The road card shows: A bell over the card’s name; the later chips greyed.
- The road card says: Do your business early. After the bell, everything is shut and the watch is out.
- Occurs in: Town, Hold, Holy. Never over: Hamlet, Wayside shrine, Hermitage, Toll bridge, Watchtower.

#### The roads are cut

*The bridge is down, the pass is shut, and the ferryman has gone home.*

`roads-cut` · Uncommon

**What changes.** Two roads lead on from here, not three. Both are shown in full: gate enemy, law and state.

- The road card shows: One of the three road marks below the card is broken.
- The road card says: Fewer ways on from here. What is left can be seen plainly.
- Occurs in: Wild, Water, Hold, War, Ruin. Never over: Watchtower, Cistern.

#### An ill omen

*A star with a tail, and a calf born with two heads.*

`ill-omen` · Uncommon

**What changes.** Nobody wants to fight under it. At the start of any fight here you may spend 2 Nerve to stare the enemy down: it breaks at once, for half its spoils. The Fearless and the Dead have not looked up. Your own Nerve holds 1 less while you are here.

- The road card shows: A tailed star above the card’s picture.
- The road card says: Nobody wants to fight under it. An enemy can be stared down, by those with the nerve.
- Occurs in: every family.

#### Clipped coin

*Every penny has been shaved, and every merchant has scales.*

`clipped-coin` · Common

**What changes.** Every price in the place is doubled, and so is every coin reward. Coin carried out spends at its true worth elsewhere.

- The road card shows: The coin chip shown with a bite out of it.
- The road card says: Money is bad here: it takes twice as much to buy, and fights pay twice as much.
- Occurs in: Town, Hold, Water, Outcast. Never over: Hamlet, Ferry, Plague village, The Dead Men’s Fair.
- Note: Fight here and shop elsewhere. A buy-off, a toll or a slate is doubled with the rest.

#### A burial

*Somebody who mattered. The whole place is pretending to be sorry.*

`funeral` · Common

**What changes.** Nothing that sells wares or gear is open. One card of yours may go into the grave, free: laid down for good. One more “?” is on the map: the watch by the body, which holds a legacy, or whatever comes for it.

- The road card shows: A black cloth over the card’s name; the trade chip struck through.
- The road card says: The stalls are shut. Something of yours can go into the grave. The body wants watching.
- Occurs in: Town, Hold, Holy, Outcast.

#### Reavers hold it

*The longships are drawn up on the green.*

`reavers-hold-it` · Uncommon

**What changes.** The place’s enemies are replaced: the Reavers in every fight, the Jarl at the way out. Plunder is sold at the gate at half price. Beat the Jarl and the place is freed: one service of your choice is free before you go, and one of the freed will follow you.

- The road card shows: A raider’s shield hung on the card; every enemy shown is a reaver.
- The road card says: Raiders in every fight, plunder sold at the gate, and thanks if you clear them out.
- Occurs in: Town, Hold, Holy, Water. Never over: Ferry, Ice road, Wreck, Fallen hall, Hermitage, Wayside shrine.

#### The assize is sitting

*The judge rides in with a clerk, a chaplain, and a hangman.*

`assize` · Uncommon

**What changes.** One more service is on the map: the Bench. Bring one case: a Debt struck out, the Brand lifted, or an enemy on this road named an outlaw (it is 1 level lower when you meet it). It is a deal on Presence or Wits, with coin to tip it. Yield in any fight here and you leave in Irons. Every fight column includes the Bailiffs or the Thief-Taker.

- The road card shows: Scales in the card’s corner; a new chip: A hearing.
- The road card says: A judge to plead before. More of the law’s men about, and irons for those who lose.
- Occurs in: Town, Hold. Never over: Hamlet, Toll bridge, Watchtower, Tourney field.

#### Too quiet

*No birds, no dogs, no smoke. The doors are open.*

`eerie-calm` · Uncommon

**What changes.** Every fight before the way out is 1 level lower than the road’s depth. Whatever emptied the place bars the way out: an enemy one stage higher than the place should have, not shown on the road card or on the map.

- The road card shows: The danger marks one lower than they should be; the way-out enemy hidden.
- The road card says: An easy stay, by the look of it. Whatever emptied the place is still in it.
- Occurs in: Town, Wild, Ruin, War, Under, Water, Uncanny. Never over: Fallen hall, King’s forest, Outlaw camp, Heath.

#### Harvest home

*The one week of the year when there is enough.*

`harvest` · Common

**What changes.** Every rest here heals you to full. Followers cost nothing to keep while you are here, and food is half price. Once in the stay you may give a step to the harvest: walk past a place to go, and take 12 coin and 8 Health for the work.

- The road card shows: A sheaf beside the card’s name; the rest chip doubled.
- The road card says: Plenty: full bellies, followers fed, and paid work for anyone with a back.
- Occurs in: Town, Hold, Holy. Never over: Walled city, Port, Old capital, Cathedral close, Penitents’ stair, Garrison.

#### The Black Pilgrimage

*Ten thousand penitents, and the place is in their way.*

`black-pilgrimage` · Mythic

**What changes.** The place is abandoned: every service and door is free for the taking. The only enemies inside are those who walked ahead: the Flagellants, in every fight column. The Black Pilgrimage itself passes at the way out, and it cannot be killed: hold for 7 rounds, or put 40 Fear on it, and it turns aside. Each thing you took from the empty place is one more round to hold, to 10 at most.

- The road card shows: The whole card edged in black; every chip lit; the way-out enemy is a crowd with no end.
- The road card says: Everyone has fled and left everything. The pilgrimage comes through on your way out.
- Occurs in: Town, Hold, Holy, War, Outcast. Never over: Old capital, Penitents’ stair, Plague village, Fallen hall.
- Condition: One of a kind. Late depth only, once in a run, and never over a legendary or a mythic place.
- Note: A whole place free, priced in rounds against the one enemy that cannot be beaten. The law of the place still holds.

## Making a new place

A place is made law first. The name, the locations and the enemies are chosen to give the law something to bite on.

### The recipe

Answer in order.

1. **What is it, and who is still there?** One sentence. If you cannot say who is left in the place and what they want from a stranger, it is a backdrop, not a place.
2. **Which family is it, and what lies next to it?** Fill in `leadsTo` both ways: which places offer this one, and which this one offers. A port is not followed by a mountain mine without a road between.
3. **What does the player come here to get?** Three to five kinds of gain for the road card (`holds`), and one of them something the last three places did not give.
4. **What is the one thing that is different here?** The law. Choose the group in the taxonomy first (fights, deck, map, money, burdens, Nerve, followers, Health, the sheet), then read the ticked list in that group and stay off it.
5. **Who wants to come here, and who dreads it?** Name one kind of character the law favours and one it punishes. If you cannot, the law is a number, not a rule.
6. **Which decision does the law change, and at which step?** If it only touches fights, add a location that bites on it. If it only touches the map, give it an echo in the last fight.
7. **How long is the stay, and in what pattern?** Five to seven steps as a rule; three or four only where the place is a single act (a shrine, a bridge). Columns alternate places and fights; the gate first, the way out last.
8. **What are the five to eight locations?** About a third each of doors, services and unknowns. One must play into the law, one against it (the paid reshuffle on the old road), and one could exist nowhere else.
9. **Who bars the road in?** One to four enemies of the right stage, easiest first, and one line for the road card. Decide whether the road card shows them.
10. **Who is the guardian at the way out, and how does the law change that fight?** The `bossTwist`. The best guardians read the count the law kept: what you took, paid, spared, woke or left behind.
11. **What closes the stay?** The `parting`: a reward, a rite, a judgement or a debt called in. Its mechanism must not be on the list of partings already used.
12. **Who else fights here?** Four to seven enemies for the fight columns, mostly from the catalogue. Name a new one only if the place cannot be told without it, and say in one line how it fights.
13. **How deep, how rare?** A depth band and a tier. If the kind can appear at any depth, write the `deepens` line. A legendary kind is met once in a long run; a mythic is one named place with a condition.
14. **What is it called?** Eight or more plain, grim, English-sounding names. One name, and what people call it, for a mythic.
15. **What does the road card say?** The `hint`: kinds of gain and risk, no numbers. A player should be able to guess the law’s direction from it.
16. **Which states can lie over it, and which would break it?** Add the kind to a state’s `notIn` where the state would cancel the law’s point or repeat it.
17. **Does it fill a gap?** Find the kind’s cell in the table of families and depths. A third kind in a full cell needs a better reason than a first kind in an empty one.
18. **Can you say the law aloud in one breath?** If it takes two, cut a clause. Then check it against the list for a good law.

### Law mechanisms

Every law mechanism used or proposed, sorted by what it touches. A ticked one is taken: a new law may not repeat it, with these numbers or any others. An unticked one is an idea nobody has used: the rule as it might be written, and where it might fit.

56 in use, 45 open.

**How a fight ends**

- [x] `first-blood` Fights end when one side loses a set amount of Health in one round. Nobody dies. *(Village)*
- [x] `no-slaying` Enemies break sooner, and slaying one closes the place to you. *(Abbey)*
- [x] `no-quarter` Nobody breaks or yields, on either side. Each win pays in gear. *(Battlefield)*
- [x] `fixed-length-fights` Every fight lasts a set number of rounds with all moves shown; least Health lost wins; a stake of gear on each. *(Tourney field)*
- [x] `foul-forfeits` One kind of card forfeits the fight; another kind is stronger. *(Castle)*
- [x] `cannot-die` Health cannot fall below 1; each death avoided is paid for at the door. *(The house that was not there)*
- [x] `hold-to-win` A fight is won by standing to the end of a set round; sooner pays more. *(Ford)*
- [x] `buy-off` Once in the stay a fight can be bought off for coin. *(Market town)*
- [x] `one-enemy` One enemy for the whole stay, with one Health that does not come back, met several times. *(Fallen hall)*
- [ ] `ransom-ground` Broken enemies pay double Ransom; slain ones pay nothing at all. *Might fit: A border march where prisoners are the trade.*
- [ ] `early-yield` Every enemy offers to yield at half Health for half its spoils. Refuse, and it fights on with 4 more to every blow. *Might fit: A mercenaries’ muster.*
- [ ] `by-champion` Any fight may be fought by a follower in your place: their card is played every round and nothing else is. Lose, and they are gone. *Might fit: A lawcourt, a duelling ground.*

**Effort, rounds and the order of play**

- [x] `kneel` Give up the first round for more Effort in every later one. *(Wayside shrine)*
- [x] `effort-ramp` Effort starts low and climbs: 2, then 3, then 4. *(Mountain pass)*
- [x] `cards-per-round` A cap on cards played each round, and Guard given at the start of each. *(Garrison)*
- [x] `echo` The first card you play each round happens twice; now and then, so does the enemy’s move. *(Sunk abbey)*
- [x] `last-request` You choose one card of your first hand; the enemy opens with its heaviest move. *(Gallows hill)*
- [x] `cold-hands` Fewer cards drawn, and none thrown down: the hand builds. *(Ice road)*
- [ ] `card-type-tax` On this ground curses cost 1 more Effort and Litany cards cost 1 less. *Might fit: A minster, a saint’s tomb. Mirrored, a heathen grove.*
- [ ] `one-type-a-round` The first card you play in a round sets its type: every card after it that round must match, and deals or blocks 2 more. *Might fit: A drill ground, a fencing school.*
- [ ] `borrowed-effort` You may take up to 2 Effort from the next round. A round begun with none ends with a Weariness in your deck. *Might fit: A forced march, a rowing bench.*
- [ ] `initiative-bid` Before each fight, bid Nerve. Bid as much as the enemy’s stage and your first round is played before it moves at all. *Might fit: An ambush country: ravines, hedged lanes.*
- [ ] `enemy-echo` Each enemy opens with the last move made by the enemy before it. *Might fit: A haunted tiltyard, a hall of mirrors.*

**What is seen and what is hidden**

- [x] `hidden-moves` Enemy moves are hidden for the first rounds, and blind blows are weaker both ways. *(Moor)*
- [x] `all-shown` Every unknown and every door is shown; in return, no choice of fights, and enemies start ready. *(Heath)*
- [x] `light` A light that lasts a set number of steps; past it, Dread and blind doors. *(Cave)*
- [ ] `hidden-map` The length of the stay is not shown (3 to 7 steps): each step shows only the next, and the way out comes when it comes. *Might fit: A labyrinth, a fog-bound island.*
- [ ] `open-hands` Both hands are open: you see the enemy’s next three moves, and it sees your hand: its move is chosen after you draw. *Might fit: A chess-master’s hall, a seer’s house.*

**The deck**

- [x] `cards-sealed` Your strongest attack cards are sealed away inside; enemies inside are weaker too. *(Walled city)*
- [x] `lent-card` A card lent at the gate becomes yours if you play it in every fight. *(Keep)*
- [x] `deck-carries` The deck is not reshuffled between fights, and Guard carries over. *(Old road)*
- [x] `cards-hung` A card leaves your deck at each step; at the end take them back, or leave them for curses. *(Witch-wood)*
- [x] `loot-in-deck` Finds sit in your deck as dead cards that can be thrown away for Guard. *(Wreck)*
- [x] `burdens-playable` Burden cards can be played, each kind for its own effect. *(The Hollow Court)*
- [x] `cards-as-coin` Everything is paid for in cards from your deck, and the guardian plays what you paid. *(Ferry)*
- [x] `tax-on-deck` A toll counted on the size of your deck and your following; short payment costs cards. *(Toll bridge)*
- [ ] `deck-cap` At the gate, choose 10 cards: for the stay, only those are your deck. *Might fit: A narrow place: a mountain ledge, a ship’s hold.*
- [ ] `recover-removed` Any card you have laid down on this road can be bought back here for 9 coin. *Might fit: A pawnbroker’s town, a lost-property of the dead.*
- [ ] `mirror-gains` Every gain comes with its shadow: a card with a Doubt, coin with a Debt, a mending with a Scar. *Might fit: A usurer’s town; a fairy market.*
- [ ] `common-ground` Rare cards cost 1 more Effort here; Common cards deal or block 2 more. *Might fit: A peasants’ rising, a levellers’ camp.*

**The steps and the map**

- [x] `hunted` Something follows a set number of steps behind; stopping and slow fights let it gain. *(Wolf-wood)*
- [x] `map-burns` After each step one place you have not reached is lost, and the map says which is next. *(Sacked town)*
- [x] `go-deeper` The length of the stay is yours: each further level is a harder fight for a doubling reward. *(Mine)*
- [x] `two-phase` Two laws in one stay, with the turn marked on the map. *(Salt marsh)*
- [x] `one-venture-deck` One counted search deck for the whole stay, turned a little at each place. *(Burnt land)*
- [x] `locks` Every place to go asks an attribute, a tool or Health to open, and pays a tier better. *(Dead city)*
- [x] `make-a-fight` Any place to go can be turned into a fight for richer goods and a Guilt. *(Wreckers’ coast)*
- [x] `doors-for-nerve` More than one door may be taken at each choice, paid in Nerve that does not return. *(Drowned village)*
- [ ] `backtrack-once` Once in the stay you may go back one column and take a second place there. The fight between must be fought again, 1 level harder. *Might fit: A walled garden, a cloister.*
- [ ] `free-order` The columns between the gate and the way out may be taken in any order. *Might fit: A fairground, an open market field.*
- [ ] `greed-lengthens` At each choice of doors you may take a second: each second door adds a fight column to the stay, to 7 steps at most. *Might fit: A treasure house, a dragon-less hoard.*
- [ ] `day-and-night` Steps alternate day and night, and you choose which comes first: services open only by day, the Dead walk only by night. *Might fit: A town with a bad churchyard.*
- [ ] `hue-and-cry` Any foul choice raises the hue: every later fight column gains the watch, which must be fought first. *Might fit: A cathedral city, a royal borough.*
- [ ] `weight-limit` You may carry out only 3 of the things you gained here, chosen at the way out. *Might fit: A cliff path, a rope descent, a smugglers’ tunnel.*

**Prices, and what counts as money**

- [x] `price-in-body` No coin: prices are paid in Health, as labour. *(Hamlet)*
- [x] `declare-purse` Declare coin at the gate, pay a share, and spend only what you declared. *(Port)*
- [x] `burdens-for-coin` Any burden can be bought out at a listed price; each enemy slain raises every price. *(Cathedral close)*
- [x] `on-the-slate` Buy now on a slate that is read at the way out; unpaid, it becomes Debts. *(Liberty)*
- [x] `pay-in-self` Prices are paid in maximum Health, Nerve and attribute points; burdens can be sold. *(The Dead Men’s Fair)*
- [x] `free-with-reckoning` Everything is free; each thing taken adds a card to a counted deck that is turned at the end. *(Plague village)*
- [x] `ask-and-pay` Name what you want; a price that is never coin is named; one refusal allowed. *(Crossroads)*
- [x] `bet-on-yourself` Stake coin on each fight: quick wins double it. *(Fair of thieves)*
- [ ] `first-act-standing` Your first act inside sets your standing. Buy first and you are a customer: prices a fifth lower, no favours. Give or help first and you are a guest: one service free, and nothing sold to you. *Might fit: A proud village, a clan hall.*
- [ ] `barter-only` No coin passes: gear for gear of the same tier, a card for a card, a follower for a follower. *Might fit: A herders’ meet, an island.*
- [ ] `sell-at-full` Anything sells here for what it would cost to buy. *Might fit: A boom town, a mint.*
- [ ] `rising-price` Each thing you buy raises every later price here by 2 coin; each fight you win lowers them all by 2. *Might fit: A town under a short harvest.*
- [ ] `fairy-gold` Coin won here is doubled, and a third of your whole purse is taken at the way out. *Might fit: A fairy hill, a gamblers’ ship.*
- [ ] `take-by-force` Any service may be taken by force: fight its keeper and pay nothing. For each keeper beaten, one other door is barred to you. *Might fit: A town with no lord and no watch.*
- [ ] `rented-gear` Any gear may be borrowed for the stay at a quarter of its price, and is forfeit if you yield. *Might fit: An armourers’ street, a tourney camp.*
- [ ] `bank` Leave coin with the house: it is paid back with a quarter more at the next place of the same family. *Might fit: A banking house, a military order’s preceptory.*

**Burdens**

- [x] `dread-stays` Dread does not leave between fights; Nerve can cast it out. *(Barrow field)*
- [x] `burden-for-promise` Burdens are lifted free, each for a promise that sends you to a holy place. *(Leper house)*
- [x] `left-at-the-gate` Followers and burdens of the mind wait outside; Nerve is full at every step. *(Hermitage)*
- [ ] `licence` Nothing done here follows you out: no Guilt, Brand, Shame or Debt can be given to you inside. *Might fit: A carnival, a city in the week before a siege.*
- [ ] `oath-of-entry` Swear one of three vows at the gate (no Foul card, no rest, no coin spent). Keep it to the way out for a Rare card; break it for a Broken Oath. *Might fit: A military order’s house, a hermit’s island.*
- [ ] `shared-burden` A follower may carry one of your burdens while you are here: it is out of your deck, and their card costs 1 more. *Might fit: A hospice, a brotherhood’s lodge.*

**Nerve**

- [ ] `price-in-nerve` Everything here is paid in Nerve: 1 for each 8 coin asked. Nerve returns 1 at each step. *Might fit: A haunted inn, a house of grief.*
- [ ] `nerve-is-guard` Nerve you have not spent is courage others can see: 3 Guard at the start of each round for each Nerve left. *Might fit: A shield-wall town, a place of trial by ordeal.*

**Followers and gear**

- [x] `extra-followers` More followers than Presence allows, hired by the step, who leave at the end. *(Siege camp)*
- [x] `spared-men-join` Enemies spared at half Health fight beside you at the way out. *(Outlaw camp)*
- [x] `weight-sinks` Heavy gear and followers put a burden in the deck each fight, unless left at the gate. *(Fen)*
- [ ] `precedence` At each choice you are shown as many doors as your Presence, from 1 to 5. *Might fit: A court, a guild feast.*
- [ ] `followers-earn` A follower left at work earns 4 coin a step, and their card is out of your deck. *Might fit: A harvest country, a building site at a cathedral.*
- [ ] `hostage` Leave a follower as surety and every price is waived. Lose or yield at the way out, and they stay. *Might fit: A border hold, a pirate port.*
- [ ] `relic-wakes` What sits in your charm slot happens twice here. *Might fit: A place of pilgrimage, a field of standing crosses.*

**Health and mending**

- [x] `pain-counted` No healing; Health lost to enemies is counted and paid back in lasting gains at the end. *(Penitents’ stair)*
- [x] `offerings-answered` Coin, blood or cards left along the way are answered in kind at the end. *(Pilgrim road)*
- [ ] `body-toll` Each step costs 2 Health to the cold, unless you carry fire or a cloak. Every rest heals double. *Might fit: A high moor in winter, a salt desert of the far coast.*
- [ ] `time-skip` You leave healed to full, with every burden a season older: a Wound is a Scar. Every place after it is 1 level harder. *Might fit: A hill you sleep under; a long sickness in a hospice.*

**The character sheet**

- [x] `attributes-swap` Two attributes change places for the stay. *(Standing stones)*
- [x] `choose-a-law` Choose at the gate which of two laws binds you, or neither at a price. *(Old capital)*
- [ ] `one-attribute` Only the attribute named over the gate counts here: every check and every card reads it in place of its own. *Might fit: A scholars’ town (Wits), a wrestling fair (Might).*
- [ ] `scales-with-rares` Every enemy here is 1 level higher for each Rare card in your deck, and pays 5 coin more for each. *Might fit: A place that hates the great: a commune, a rebel shire.*
- [ ] `law-by-lot` Three laws are shown at the gate, and a fresh one of the three is drawn at each step. *Might fit: A place with three masters, or none: a disputed border.*

**A count that comes due**

- [x] `trespass-tally` Each thing taken is counted, and the guardian is as strong as the count; with none he stands aside. *(King’s forest)*
- [x] `noise` Heavy attack cards add to a count; every third point strengthens the next enemy. *(Catacomb)*
- [ ] `gate-remembers` You leave by the gate you came in by. The way-out fight is the gate enemy again, starting with Guard equal to the heaviest blow you dealt it the first time. *Might fit: A box valley, a dead-end harbour.*
- [ ] `witnesses` Each fight you win inside is seen by 1 witness. At the way out pay 5 coin a witness, or the next town knows you: prices a fifth higher there. *Might fit: A small town where everybody is somebody’s cousin.*

**The road after**

- [x] `next-roads` The stay pays in knowledge: more roads, shown in full, and one drawn again. *(Watchtower)*
- [x] `choose-exit` Three ways out, each a fight, each leading into a different place past its gate. *(Cistern)*
- [ ] `carry-the-law` The law of this place goes with you through the next one as well, beside its own. *Might fit: A plague, a crusade, a marching army: anything that travels.*

### A good law

- [ ] **It is one rule.** It fits the law box on a road card: two to four sentences. A second clause is allowed only if it is the other edge of the same rule.
- [ ] **It has numbers, in the game’s scale.** Health 20 to 40, 3 Effort and 5 cards a round, a Wound at 7, a fight worth 10 to 30 coin, a bed 3, a mending 6.
- [ ] **It changes a decision, not a total.** Name the choice the player makes differently because of it. “Enemies have 5 more Health” changes nothing they do.
- [ ] **It reads differently for different characters.** At least one attribute, trait, piece of gear, follower or kind of deck is better off, and one worse off. Put the sentence in `lawNote`.
- [ ] **It can be seen coming.** The road card’s hint tells its direction without numbers, so that taking the road is a choice.
- [ ] **It is not already in use.** Not on the ticked list, and not a ticked mechanism with different numbers.
- [ ] **It says where it holds.** The whole stay, or everything after the gate, or between the gate and the way out. Never “sometimes”.
- [ ] **Any count it keeps, the map can show.** Trespass, Wake, the slate, the tracks behind you. If the player must remember it, it is too much.
- [ ] **It cuts both ways, or says plainly that it does not.** No more than a third of the kinds may have a law that only helps or only hurts.
- [ ] **The guardian and the parting answer it.** The last fight and the closing event should be different because of what the law made the player do.
- [ ] **It never takes the game away.** Play it in your head with each starting deck. No deck may be left with nothing to do.
- [ ] **Any chance in it is counted.** A draw is from a deck the player has seen. No hidden roll.
- [ ] **It survives a state.** Read it under a plague, a siege and a dead lord. If one of them breaks it, add the kind to that state’s `notIn`.
- [ ] **It belongs to the place.** Given the law alone, a player could guess the kind of place.

### How depth changes a place

- **Early.** The first third of a run: the first two or three places.
- **Mid.** The middle of a run.
- **Late.** The last third, and anything after the first great enemy has fallen.
- **Any depth.** A kind that can lie on any road. It is built at the depth of the road, by the rows below and by its own `deepens` line.

What scales:

| | Early | Mid | Late |
|---|---|---|---|
| Enemies in the fight columns | Stage 1 | Stage 2 | Stage 3 |
| The gate | Stage 1 | Stage 1 or 2 | Stage 2 or 3 |
| The guardian at the way out | Stage 1 or 2 | Stage 2 or 3 | Stage 3 or 4 |
| Length of the stay | 3 to 5 steps | 5 or 6 | 6 or 7 |
| Danger marks on the road card | 1 or 2 | 2 | 2 or 3 |
| What it holds | Common; Uncommon at the parting | Uncommon; Rare at the parting | Rare within reach; relics |
| Coin for a fight | 10 to 15 | 15 to 22 | 22 to 30 |
| Unknowns among the places to go | One in four | One in three | Up to half |
| A state lies over it | One place in six | One in four | One in three, and two may lie together |
| The gate enemy is shown on the road card | Always | Usually | Half the time |
| A price written into the law | Three quarters | As written | Half as much again |

What is added in mid depth:

- A location that plays against the law.
- A guardian that reads the count the law kept.
- States of the uncommon tier.

What is added in late depth:

- A second edge to the law: the `deepens` line.
- Enemies of stage 4, and only as guardians.
- Legendary and mythic places.
- Partings that last for the rest of the road.
- Two states at once.

What never changes:

- The mechanism of the law. Depth changes its numbers, never what it is.
- The family, and what the place leads to.
- The hint: it stays free of numbers at every depth.

How often each tier lies on the roads, out of 100 road cards. A mythic place is never dealt by chance alone: its condition must be met first.

| | Common | Uncommon | Rare | Legendary | Mythic |
|---|---|---|---|---|---|
| Early | 70 | 26 | 4 | 0 | 0 |
| Mid | 56 | 32 | 9 | 3 | 0 |
| Late | 46 | 34 | 13 | 6 | 1 |

### Partings

The parting closes the stay after the guardian. No two work the same way. In use:

| Parting | Place | Mechanism |
|---|---|---|
| What there is | Hamlet | `labour-repaid` |
| The reeve’s reckoning | Village | `judgement` |
| The closing bell | Market town | `unsold-at-half` |
| The freedom of the city | Walled city | `guild-mark` |
| A share in a voyage | Port | `invest-for-later` |
| An audience | Old capital | `audience` |
| A stamped pass | Toll bridge | `gate-pass` |
| The captain’s strongbox | Watchtower | `one-of-three-kinds` |
| Paid off | Keep | `coin-or-man` |
| Sharing by lot | Garrison | `lots-drawn` |
| Ransoms | Tourney field | `ransom-the-winnings` |
| The lord’s boon | Castle | `boon-with-oath` |
| The saint’s finger | Wayside shrine | `give-back-or-keep` |
| What did not wait | Hermitage | `one-burden-stays` |
| The vigil | Pilgrim road | `vigil-upgrade` |
| Guest-house and tithe | Abbey | `rest-then-tithe` |
| The plenary | Cathedral close | `all-burdens-for-purse` |
| A name in the wall | Penitents’ stair | `threshold-honour` |
| The swainmote | King’s forest | `fine-or-debt` |
| A night in the open | Heath | `rest-or-march` |
| The mist lifts | Moor | `go-back-for-one` |
| The eel-men’s offer | Fen | `sell-stowed-at-full` |
| Bounty | Wolf-wood | `bounty-by-count` |
| Two ways down | Mountain pass | `descent-choice` |
| Grave goods | Barrow field | `take-more-for-dread` |
| Under the milestone | Old road | `swap-a-card` |
| The watch relieved | Fallen hall | `lay-or-strip` |
| The woman in the belfry | Drowned village | `guide-joins` |
| The inner treasury | Dead city | `vaults-by-attribute` |
| The Hollow Crown | The Hollow Court | `crown-or-release` |
| A length of the rope | Gallows hill | `one-use-charm` |
| What is left | Burnt land | `turn-the-rest` |
| The victor’s harness | Battlefield | `re-arm` |
| Pay day | Siege camp | `pay-per-survivor` |
| The people on the road | Sacked town | `escort-refugees` |
| What it slept on | Cave | `hoard-by-light` |
| The assay | Mine | `gear-reforged` |
| Up through the floor | Cistern | `first-step-free` |
| Three buyers | Catacomb | `three-buyers` |
| The last office | Sunk abbey | `copy-a-card` |
| Cold water | Ford | `wound-to-scar` |
| The ferryman’s chest | Ferry | `fare-back` |
| The stranger’s share | Wreckers’ coast | `village-share` |
| Ebb or flood | Salt marsh | `wait-or-go` |
| The strongbox | Wreck | `locked-box` |
| A fire on the shore | Ice road | `card-gains-held` |
| Stepping out | Standing stones | `keep-the-swap` |
| The fourth road | Crossroads | `fourth-road` |
| Her mark | Witch-wood | `witch-mark` |
| Staying to dinner | The house that was not there | `guest-for-the-count` |
| Unfinished business | The Dead Men’s Fair | `inherit-ambition` |
| The chief’s horn | Outlaw camp | `summon-once` |
| Alms in hand | Leper house | `promise-paid-now` |
| Burn what you took | Plague village | `give-all-back` |
| A job | Fair of thieves | `the-job` |
| A favour owed | Liberty | `debts-for-a-favour` |

Not yet used:

- [ ] `double-or-nothing` Fight the guardian again at once, 1 level harder, for double its spoils; lose, and you keep none.
- [ ] `spare-the-guardian` Spare the guardian at the last blow: no spoils, and it follows you for one place.
- [ ] `take-its-card` Take one of the guardian’s own moves into your deck as a card, in place of its spoils.
- [ ] `trade-a-trait` Leave one trait here and take one of two offered.
- [ ] `name-the-next-state` Choose which of two states lies over the next place.
- [ ] `leave-a-cache` Bury one piece of gear or up to 20 coin here, for whoever walks this road after you.
- [ ] `auction` Three rewards are cried: bid coin for one. Somebody bids against you, to a limit you are not told.
- [ ] `scar-for-skill` A point of an attribute, paid for with a Scar that cannot be laid down.
- [ ] `followers-share` Each follower asks a share of the stay’s coin, a fifth each. Those paid play a better card; those refused may leave.
- [ ] `heal-or-harden` Rest (heal 12) or drill (one card made better). Not both.
- [ ] `the-place-changes` By what you did, you leave the place under a state: the next traveller, or your next character, finds it so.
- [ ] `a-grave` Bury the guardian (a Guilt lifted) or rob it (20 coin, and a Dread).
