# The world language

Everything outside a fight is data that `run.js` runs: what a door holds, what a service sells, what a piece of gear does. Cards and enemies are described in [EFFECTS.md](EFFECTS.md).

A run: pick a character, then three roads. A road leads to a place with a law. A place is a short row of steps: a gate fight, then places to go and fights by turns, then the fight at the way out, then a parting. A place to go is one of three things: **three doors** (three events are drawn, their line and hint are shown, the player opens one), a **service**, or an **unknown** (one event, shown only as "?").

## Effects: `fx` is a list

| Effect | Does |
|---|---|
| `['coin', n]` | Gain coin; negative pays |
| `['body', n]` | Negative: lose Body. Positive: heal |
| `['heal', n]` `['max', n]` | Heal up to greatest Body; change greatest Body |
| `['nerve', n]` `['nerveMax', n]` | Nerve now; how much Nerve holds |
| `['attr', 'might', n]` | might, finesse, wits, will, presence |
| `['card', id, {up: true}]` | That card joins the deck |
| `['cards', {n: 3, tier: [0, 2], type, school}]` | An offer: take one of n or none. `school`: `'open'` (default: the open schools and the common pool), `'any'`, or a school id |
| `['remove', {n: 1, burden: false}]` | The player chooses cards to remove for good. `burden`: `false` no burdens, `true` any card, `'only'` burdens only |
| `['upgrade', {n: 1, random: false, type}]` | Cards are upgraded: chosen, or at random |
| `['hold']` | The player chooses a card: it is Held from now on |
| `['burden', id, n]` `['mend', id, n]` | Burdens join the deck for good; burdens leave it (`id` may be `'any'`, `n` may be `'all'`) |
| `['gear', id]` `['gears', {n: 2, tier: [1, 2], slot, title}]` | A named piece; or a choice of one of n (`title` heads the sheet) |
| `['follower', id]` `['dismiss']` | A follower joins (if there is room); the player sends one away |
| `['trait', id]` `['untrait', id]` | |
| `['school']` | The player opens one of three schools |
| `['fight', foe, {lvl: 1, terms: {}, win: [fx]}]` | A fight now. `foe`: an enemy id, or `'local'` for one that belongs to the place. `lvl` is added to the level of the place. `terms` as in the engine. `win` is paid on top of the spoils |
| `['chance', p, [fx], [fx]]` | |
| `['test', 'wits', 3, [fx], [fx]]` | Passes if the attribute is at least that. No dice |
| `['pick', [option, option], {title, text}]` | A further choice; the third part is optional and heads the new sheet (without it the heading is "A choice") |
| `['say', text]` | A line in the result |
| `['var', key, n]` | Adds to a counter of this stay, for the law of the place to read |
| `['carry', key, value]` | Holds at the next place: `'noGate'` (no gate fight), `'gateIdle'` (its gate enemy does nothing in round 1), `'noHeal'` (no healing until the next gate is passed) |

## An option

```js
{ label: 'Pay the toll', hint: '6 coin', need: { coin: 6 }, foul: false, fx: [['coin', -6]], text: 'He lifts the chain an inch at a time.' }
```

`need` (all must hold; an option that fails is shown greyed with the reason): `coin: 12`, `body: 6` (more than this), `nerve: 1`, `attr: ['wits', 3]`, `trait: id`, `notTrait: id`, `card: { type: 'curse' }` (also `school`, `tier`), `burden: 'wound'`, `follower: true` or an id, `gear: 'off'` (a slot that is filled) or an id, `room: true` (room for a follower). `foul: true` marks a dishonourable choice: the Oathbound will not take it. A price in `need.coin` is not paid by itself: put `['coin', -6]` in `fx`. An option that would kill is refused automatically.

## An event (a door, or an unknown)

```js
{ id: 'witch-bottle', group: 'door', name: 'The Witch-Bottle', fits: ['uncanny', 'wild'], depth: 'any', tier: 2, who: 'bog-witch', art: null,
  line: 'Pins, hair, a little of your own water, and the right word.',     // flavour, on the door
  hint: 'A curse spent whole on one enemy. The card does not come back.',  // what could be gained or lost, on the door
  behind: 'Give up a curse card: the enemy at the way out starts with it played on it three times.',  // the plain truth, shown only where a law reveals doors
  text: 'She has the bottle ready. She had it ready before you knocked.',  // the scene, once opened
  options: [ … ], from: 'witch-bottle' }                                   // `from`: the catalogue entry it was made from, if any
```

`group`: `'door'` or `'unknown'`. `fits`: families (`town hold holy wild ruin war under water uncanny outcast`) or `['any']`. `depth`: `early`, `mid`, `late`, `any`. `tier`: 0 common to 4 mythic. `who` and `art` are picture ids from `art/manifest.json`, or null. Every event has at least two options, and one of them is always possible. Walking away is an option like any other and may cost something.

## A fight term

A condition that can lie on one fight of a place. It is shown on the map before the player commits.

```js
{ id: 'to-first-blood', name: 'To First Blood', fits: ['town', 'hold'], rule: 'Whoever loses 10 Body in one round has lost.', terms: { … }, win: [['coin', 8]] }
```

`terms` are the engine's (see the list at the top of the terms section in `fight.js`).

## A service

```js
{ id: 'leech', name: 'The Leech', line: 'He washes his hands afterwards.', who: 'plague-doctor',
  offers: [ { label: 'Wounds dressed', text: 'Heal 10.', price: 10, fx: [['heal', 10]] },
            { label: 'A Wound closed', text: 'A Wound leaves your deck.', price: 14, need: { burden: 'wound' }, fx: [['mend', 'wound', 1]], once: true },
            { ware: 'gear', tier: [0, 1], slot: 'body' }, { ware: 'card', tier: [0, 2] } ] }
```

An offer is bought for its `price` in coin (the engine takes it) and may be bought again unless `once`. A `ware` is stock drawn when the place is made: a piece of gear or a card, at its own price.

## Gear, followers, traits

```js
gear:      { id, name, slot: 'hand|off|body|feet|charm|pack', tier, price, kit: { atk: 2 }, card: 'bound card id', text, line, art }
follower:  { id, name, card: 'bound card id', text, line, who }
trait:     { id, name, text, kit: { nerve: 1 }, oathbound: true }
```

`kit` is what the thing adds while carried: `atk`, `grd`, `hex`, `comp` (to every attack, guard, curse, companion card), `ward` (Guard at the start of each round), `first` (Effort in round 1), `nerve` (Nerve holds more), `max` (greatest Body), `light` (a lamp). A bound card is in the deck while the thing is carried and leaves with it. Followers are limited to 1, and 1 more for every 2 Presence.

If something needs a rule that is not here, leave its `fx` or `kit` out and add `wants: 'what the engine would need'`.

## Rulings added after the first data was written

- **Bound cards.** A trait may carry `card` (or `cards`), like gear and followers. A bound card can be upgraded or made Held, and stays so while its source is carried; it cannot be removed, mended, or paid as a fare. `need.burden` and `mend` see only burdens that can be lifted, so a burden that comes with a scar does not count.
- **Card and gear wares.** `{ ware: 'card', tier, type, school }` and `{ ware: 'gear', tier, slot }`. A piece of gear without a `price` costs 12, 22, 40, 70 by rarity. Gear with `wants` is dormant: it is never drawn, sold or offered.
- **Offers that would do nothing are closed**, with the reason shown: an upgrade with no card to upgrade, a removal with no card for it, a mending with no such burden. An offer's own `need` is checked at the ferry too, where the price is a card.
- **"You would not live through it"** counts the Body an option can cost at worst: inside a `test` the branch that will be taken, inside a `chance` the worse branch, inside a `pick` the mildest choice.
- **`need.burden: 'any'`** means any burden that can be lifted.
- **`who`.** The location's `who` is shown; if it has none, the service's.
- **Not expressible yet** (leave in `later` or `wants`): a price that rises with use, an offer that calls a law's deed, a term for the next fight only, shop price modifiers, a keyword filter on card wares.

