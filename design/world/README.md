# World catalogue

Design material for the world of Gravitas: places, what happens in them, what can be gained, and what can be pursued. It sits beside the combat catalogue in [`design/combat/`](../combat/) and the reworked cards and enemies in [`design/cards/`](../cards/). It is a store to pick from. **None of it has been played.**

| File | Holds | Data | Checks and page |
|---|---|---|---|
| [lore/](lore/README.md) | the great book of lore, for reference: history, realms, houses, 190 persons, places, factions, faith, life, 18 tensions, 258 hooks for cards, events, Ordeals, people, enemies, gear, and laws; a register of about 1,000 names | | `node design/world/lore/check.js` |
| [places.md](places.md) | 56 kinds of place, each with a law, a gate, a boss, and a parting; 26 states; 29 new opponents in outline | `places.js` | `node design/world/make-places.js` |
| [events.md](events.md) | 286 entries: 95 doors, 69 unknown events, 36 obstacles, 36 challenges, 27 fight terms, 23 partings; 16 chains | `events.js` | `node design/world/make-events.js` |
| [rewards.md](rewards.md) | 316 rewards: 123 gear, 60 relics, 45 followers, 54 boons and scars, 34 services; 70 cards, each with an upgraded form | `rewards.js` | `node design/world/make-rewards.js` |
| [quests.md](quests.md) | 60 quests: 15 ambitions, 10 oaths, 8 debts, 8 hunts, 10 errands, 5 vendettas, 4 mythic | `quests.js` | the same script |

The data files are the source. The pages are generated from them, so edit the data and run the script. Each page opens with the process for writing more: a recipe, tests, what has been used, and ideas that have not.

## Where the three catalogues disagree

They were written side by side. Settle these before the entries they touch go into the game.

1. **Name.** The events use it as a currency and a requirement in about 110 places. The places and the rewards do not use it at all and let Presence and reputations do its work.
2. **Delay and Patience.** The events pay with time (Delay: a harder next fight) and with a follower's Patience. The other two do not have them.
3. **Laws.** Twenty rewards and seventeen events read the law of the place through a simpler model than the laws in `places.js`. Each has to be checked against the real laws.
4. **Card tiers.** Cards that come with legendary and mythic rewards are filed as rare.
5. **Ways round a fight.** Five events let a fight be skipped or bought off. Fights are meant to be hard to avoid, so they stay out of the first build.

## Likeliest to break the numbers

Guard kept from round to round (`the-standing-wall`, `arming-doublet`, the law of the old road), steady upgrades (`field-anvil`, `journeyman-smith`, `practised-hand`), and free card removal (`the-midwifes-knife`, `the-hungry-child`).
