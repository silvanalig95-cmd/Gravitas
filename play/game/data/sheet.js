// Gravitas — the sheet of the first build: gear, followers, traits, the cards they bring, and the services of the twelve places.
// Data only, in the two languages the engines run: WORLD.md (kit, offers, needs, the world's effects) and EFFECTS.md (cards).
//   GEAR, FOLLOWERS, TRAITS, SERVICES   keyed by id; every entry also carries its id
//   CARDS            the bound cards: in the deck while their gear, follower or trait is carried, and gone with it
//   PLACE_SERVICES   place kind -> location name (as in design/world/places.js) -> service id
//   PRICES           the going rates the services are priced by
// `from` names the entry in design/world/rewards.js that a thing was made from. Its name, line and tone are kept;
// its rule is rewritten into what the engines can run, and `text` says only what it does in this build.
// `later` is the rest of the catalogue's rule, left out for now. The thing works without it.
// `wants` on a piece of gear means the piece does nothing yet: it names the rule the engine would need, and run.js keeps
// such a piece out of every draw. `wants` on a service says what its location holds that no offer can say yet.
// Card ids: g- gear, f- follower, t- trait. Check with: node play/game/data/check-sheet.js
(function (root) {
'use strict';

function byId(kind, list) { const o = {}; for (const x of list) { if (!x.id) throw new Error(kind + ' without an id'); if (o[x.id]) throw new Error(kind + ' twice: ' + x.id); o[x.id] = x; } return o; }

// ---------------------------------------------------------------------------------------------------------------- bound cards
// {a7} attack, {g7} Guard, {h4} Hex, {f6} Fear grow with the character; on a companion card every number that grows is {c5}.
// [4] is a fixed number. A card with cost null cannot be played: it works by being drawn, or by staying in the hand.
// Worded and priced as the cards in design/cards/cards.js are: for 1 Effort about 9, 11, 13 and 16 points by tier, for none 4 to 8;
// a point is 1 damage or 1 Guard, a Hex is 3, a Bleed or a Fear 1.5, a card drawn 3, and Once in a fight pays half as much again.
const B = { school: 'bound', bound: true };
const card = c => Object.assign({}, B, c);
const CARDS = byId('Card', [
  // ---- hand
  card({ id: 'g-loose', name: 'Loose', type: 'attack', cost: 1, tier: 0, art: null,
    text: 'Deal {a7}. In the first round of a fight, deal {a14} instead.', fx: [['if', 'firstRound', [['hit', 14]], [['hit', 7]]]],
    up: { text: 'Deal {a7}. In the first round of a fight, deal {a14} instead, and this card costs [0] Effort.', cheaper: ['firstRound', 0] } }),
  card({ id: 'g-butchers-work', name: 'Butcher’s Work', type: 'attack', cost: 1, tier: 1, art: 'bleed',
    text: 'Deal {a4}. The enemy gains [3] **Bleed**. Then gain {g0} Guard, and [1] more for each **Bleed** on the enemy (up to [8] more).',
    fx: [['hit', 4], ['bleed', 3], ['guard', [0, 'theirBleed', 1, 8]]],
    up: { text: 'Deal {a4}. The enemy gains [4] **Bleed**. Then gain {g0} Guard, and [1] more for each **Bleed** on the enemy (up to [10] more).',
      fx: [['hit', 4], ['bleed', 4], ['guard', [0, 'theirBleed', 1, 10]]] } }),
  card({ id: 'g-great-stroke', name: 'Great Stroke', type: 'attack', cost: 2, tier: 1, art: 'strike',
    text: 'Deal {a16}. If this is the first card you play this round, deal {a23} instead.', fx: [['if', { played: 1 }, [['hit', 16]], [['hit', 23]]]],
    up: { text: '**Held**. Deal {a16}. If this is the first card you play this round, deal {a23} instead.', traits: ['held'] } }),
  card({ id: 'g-fork-the-curse', name: 'Fork the Curse', type: 'guard', cost: 1, tier: 1, art: 'curse',
    text: 'Gain {g4} Guard, and [1] more for each **Hex** on the enemy (up to [10] more).', fx: [['guard', [4, 'theirHex', 1, 10]]],
    up: { text: 'Gain {g6} Guard, and [1] more for each **Hex** on the enemy (up to [12] more).', fx: [['guard', [6, 'theirHex', 1, 12]]] } }),
  card({ id: 'g-mercy-stroke', name: 'Mercy Stroke', type: 'attack', cost: 0, tier: 1, traits: ['held'], art: 'vein',
    text: '**Held**. Deal {a4}. If the enemy is at half Health or less, deal {a9} instead.', fx: [['if', 'foeHalf', [['hit', 9]], [['hit', 4]]]],
    up: { text: '**Held**. Deal {a4}. If the enemy is at half Health or less, deal {a12} instead.', fx: [['if', 'foeHalf', [['hit', 12]], [['hit', 4]]]] } }),
  card({ id: 'g-hook-the-leg', name: 'Hook the Leg', type: 'attack', cost: 1, tier: 1, art: null,
    text: 'Deal {a7}. If the enemy shows a **Wind-up** card, deal {a14} instead.', fx: [['if', 'foeWinding', [['hit', 14]], [['hit', 7]]]],
    up: { text: 'Deal {a7}. If the enemy shows a **Wind-up** card, deal {a14} instead and draw [1] card.', fx: [['if', 'foeWinding', [['hit', 14], ['draw', 1]], [['hit', 7]]]] } }),
  card({ id: 'g-quarrel', name: 'Quarrel', type: 'attack', cost: 2, tier: 2, traits: ['held'], art: null,
    text: '**Held**. Deal {a20}. This attack ignores Guard and **Armour**.', fx: [['hit', 20, { through: true, pierce: true }]],
    up: { text: '**Held**. Deal {a20}. This attack ignores Guard and **Armour**. If the enemy shows a **Wind-up** card, the prepared card is cancelled.',
      fx: [['hit', 20, { through: true, pierce: true }], ['if', 'foeWinding', [['spoil']]]] } }),
  card({ id: 'g-the-distaff', name: 'The Distaff', type: 'curse', cost: null, tier: 3, traits: ['held'], art: 'blight',
    text: '**Held**. Cannot be played. **Unplayed**: the enemy gains {h2} **Hex**, and [2] more for each Burden in your hand.',
    fx: [], unplayed: [['hex', [2, 'burdensHand', 2]]],
    up: { text: '**Held**. Cannot be played. **Unplayed**: the enemy gains {h3} **Hex**, and [3] more for each Burden in your hand.',
      unplayed: [['hex', [3, 'burdensHand', 3]]] } }),
  // ---- off hand
  card({ id: 'g-dagger-hand', name: 'Dagger Hand', type: 'attack', cost: 0, tier: 0, art: 'quick',
    text: 'Deal {a3}. If you have Guard, deal {a6} instead.', fx: [['if', 'guarded', [['hit', 6]], [['hit', 3]]]],
    up: { text: 'Deal {a4}. If you have Guard, deal {a8} instead.', fx: [['if', 'guarded', [['hit', 8]], [['hit', 4]]]] } }),
  card({ id: 'g-behind-the-boards', name: 'Behind the Boards', type: 'guard', cost: 1, tier: 0, traits: ['held'], art: 'brace',
    text: '**Held**. Gain {g8} Guard.', fx: [['guard', 8]],
    up: { text: '**Held**. Gain {g8} Guard. **Unplayed**: you begin next round with {g3} Guard.', unplayed: [['guardNext', 3]] } }),
  card({ id: 'g-boss-and-spike', name: 'Boss and Spike', type: 'guard', cost: 1, tier: 1, art: 'riposte',
    text: 'Gain {g6} Guard. If the enemy attacks this round, deal {a6}.', fx: [['guard', 6], ['if', 'foeAttacks', [['hit', 6]]]],
    up: { text: 'Gain {g7} Guard. If the enemy attacks this round, deal {a9}.', fx: [['guard', 7], ['if', 'foeAttacks', [['hit', 9]]]] } }),
  card({ id: 'g-javelin', name: 'Javelin', type: 'attack', cost: 1, tier: 1, art: 'lunge',
    text: 'Deal {a8}. **Thrown**: deal {a12}.', fx: [['hit', 8]], thrown: [['hit', 12]],
    up: { text: 'Deal {a10}. **Thrown**: deal {a14}.', fx: [['hit', 10]], thrown: [['hit', 14]] } }),
  card({ id: 'g-let-it-split', name: 'Let It Split', type: 'guard', cost: 1, tier: 1, traits: ['once'], art: 'sunder',
    text: '**Once in a fight**. Gain {g4} Guard. This round you cannot lose more than [6] Health.', fx: [['guard', 4], ['turn', 'cap', 6]],
    up: { text: '**Held**. **Once in a fight**. Gain {g4} Guard. This round you cannot lose more than [6] Health.', traits: ['once', 'held'] } }),
  card({ id: 'g-stand-together', name: 'Stand Together', type: 'guard', cost: 1, tier: 2, art: 'shield-wall',
    text: 'Gain {g5} Guard, and [5] more for each Companion card in your hand (up to [15] more).', fx: [['guard', [5, 'companionsHand', 5, 15]]],
    up: { text: 'Take a Companion card from your draw pile into your hand. Then gain {g5} Guard, and [5] more for each Companion card in your hand (up to [15] more).',
      fx: [['fetch', 'companion', 1], ['guard', [5, 'companionsHand', 5, 15]]] } }),
  card({ id: 'g-plant-the-wall', name: 'Plant the Wall', type: 'guard', cost: 2, tier: 3, traits: ['once'], art: 'bulwark',
    text: '**Once in a fight**. Gain {g12} Guard. For the rest of the fight, your Guard is not removed when a new round begins.', fx: [['guard', 12], ['power', 'keep', 1]],
    up: { cost: 1 } }),
  // ---- body
  card({ id: 'g-laced-tight', name: 'Laced Tight', type: 'guard', cost: 1, tier: 1, art: 'hold',
    text: 'Gain {g7} Guard. Your Guard is not removed when the next round begins.', fx: [['guard', 7], ['keep']],
    up: { text: 'Gain {g7} Guard. Your Guard is not removed when the next round begins. Draw [1] card.', fx: [['guard', 7], ['keep'], ['draw', 1]] } }),
  card({ id: 'g-visor-down', name: 'Visor Down', type: 'guard', cost: 1, tier: 1, traits: ['once'], art: 'guard',
    text: '**Once in a fight**. Gain {g7} Guard. For the rest of the fight, you get a Wound only if you lose [10] Health or more in a single round.',
    fx: [['guard', 7], ['power', 'scar', 10]],
    up: { cost: 0 } }),
  card({ id: 'g-faceless', name: 'Faceless', type: 'trick', cost: 0, tier: 1, art: 'fear',
    text: 'The enemy gains {f2} **Fear** and deals [3] less damage this round.', fx: [['fear', 2], ['cut', 3]],
    up: { text: 'The enemy gains {f3} **Fear** and deals [4] less damage this round.', fx: [['fear', 3], ['cut', 4]] } }),
  card({ id: 'g-blackthorn', name: 'Blackthorn', type: 'guard', cost: 1, tier: 2, traits: ['once'], art: 'caltrops',
    text: '**Once in a fight**. Gain {g6} Guard. For the rest of the fight, the enemy loses [3] Health each time the enemy plays an attack card. A Ranged attack does not count.', fx: [['guard', 6], ['power', 'caltrops', 3]],
    up: { text: '**Once in a fight**. Gain {g6} Guard. For the rest of the fight, the enemy loses [4] Health each time the enemy plays an attack card. A Ranged attack does not count.', fx: [['guard', 6], ['power', 'caltrops', 4]] } }),
  card({ id: 'g-nothing-inside', name: 'Nothing Inside', type: 'guard', cost: null, tier: 3, traits: ['held'], art: 'last-stand',
    text: '**Held**. Cannot be played. **Unplayed**: you cannot get a Wound this round.', fx: [], unplayed: [['turn', 'noWound']],
    up: { text: '**Held**. Cannot be played. **Unplayed**: you cannot get a Wound this round, and you begin next round with {g4} Guard.',
      unplayed: [['turn', 'noWound'], ['guardNext', 4]] } }),
  // ---- feet
  card({ id: 'g-on-your-toes', name: 'On Your Toes', type: 'guard', cost: 0, tier: 1, art: 'feint',
    text: 'Gain {g2} Guard, and [2] more for each card you have already played this round (up to [10] more).', fx: [['guard', [2, 'played', 2, 10]]],
    up: { text: 'Gain {g4} Guard, and [2] more for each card you have already played this round (up to [10] more).', fx: [['guard', [4, 'played', 2, 10]]] } }),
  card({ id: 'g-show-your-heels', name: 'Show Your Heels', type: 'trick', cost: 1, tier: 2, traits: ['once'], art: 'lowblow',
    text: '**Once in a fight**. The enemy’s attacks deal no damage to you this round. A Dread is added to your discard pile for this fight.', fx: [['turn', 'untouched'], ['burden', 'dread']],
    up: { text: '**Held**. **Once in a fight**. The enemy’s attacks deal no damage to you this round. A Dread is added to your discard pile for this fight.', traits: ['once', 'held'] } }),
  // ---- charm
  card({ id: 'g-thumb-the-tooth', name: 'Thumb the Tooth', type: 'trick', cost: 0, tier: 0, art: null,
    text: '[1] Dread in your hand is set aside until the fight ends. Draw [1] card.', fx: [['toss', 'dread'], ['draw', 1]],
    up: { text: '[1] Dread and [1] Wound in your hand are set aside until the fight ends. Draw [1] card.', fx: [['toss', 'dread'], ['toss', 'wound'], ['draw', 1]] } }),
  card({ id: 'g-through-the-hole', name: 'Through the Hole', type: 'curse', cost: 1, tier: 1, art: 'eye',
    text: 'The enemy gains {h2} **Hex** and is **Weakened** this round.', fx: [['hex', 2], ['weak', 1]],
    up: { text: 'The enemy gains {h3} **Hex** and is **Weakened** this round.', fx: [['hex', 3], ['weak', 1]] } }),
  card({ id: 'g-call-them-in', name: 'Call Them In', type: 'trick', cost: 0, tier: 1, art: null,
    text: 'Take a Companion card from your draw pile into your hand.', fx: [['fetch', 'companion', 1]],
    up: { text: 'Take up to [2] Companion cards from your draw pile into your hand.', fx: [['fetch', 'companion', 2]] } }),
  card({ id: 'g-a-knot-tied', name: 'A Knot Tied', type: 'guard', cost: 1, tier: 1, art: 'vow',
    text: 'Gain {g7} Guard. **Thrown**: gain [1] Effort.', fx: [['guard', 7]], thrown: [['effort', 1]],
    up: { text: 'Gain {g10} Guard. **Thrown**: gain [1] Effort.', fx: [['guard', 10]] } }),
  card({ id: 'g-what-is-left', name: 'What Is Left', type: 'attack', cost: 1, tier: 2, art: 'reckoning',
    text: 'Deal {a6}, and [4] more for each Wound in your deck (up to [16] more).', fx: [['hit', [6, 'wounds', 4, 16]]],
    up: { text: 'Deal {a6}, and [4] more for each Wound in your deck (up to [16] more). This card costs [0] Effort while [3] or more Wounds are in your deck.', cheaper: [{ wounds: 3 }, 0] } }),
  card({ id: 'g-light-the-hand', name: 'Light the Hand', type: 'trick', cost: 1, tier: 2, traits: ['once', 'foul'], art: 'torch',
    text: '**Foul**. **Once in a fight**. The enemy is **Stalled** this round.', fx: [['stall']],
    up: { cost: 0 } }),
  // ---- pack
  card({ id: 'g-flat-of-the-spade', name: 'Flat of the Spade', type: 'attack', cost: 1, tier: 0, art: null,
    text: 'Deal {a5} and gain {g4} Guard.', fx: [['hit', 5], ['guard', 4]],
    up: { text: 'Deal {a5} and gain {g5} Guard. This attack deals double damage to the Dead and to Bodiless enemies.', fx: [['hit', 5, { dead2: true }], ['guard', 5]] } }),
  card({ id: 'g-pry', name: 'Pry', type: 'trick', cost: 1, tier: 0, art: 'sunder',
    text: 'The enemy loses all Guard. Then deal {a6}.', fx: [['breakGuard'], ['hit', 6]],
    up: { text: 'The enemy loses all Guard. Then deal {a9}.', fx: [['breakGuard'], ['hit', 9]] } }),
  card({ id: 'g-poppy-milk', name: 'Poppy Milk', type: 'trick', cost: 0, tier: 0, traits: ['once'], art: null,
    text: '**Once in a fight**. [1] Wound and [1] Dread in your hand are set aside until the fight ends. Draw [2] cards. Next round you draw [1] card fewer.',
    fx: [['toss', 'wound'], ['toss', 'dread'], ['draw', 2], ['drawNext', -1]],
    up: { text: '**Once in a fight**. [1] Wound and [1] Dread in your hand are set aside until the fight ends. Draw [2] cards.', fx: [['toss', 'wound'], ['toss', 'dread'], ['draw', 2]] } }),
  card({ id: 'g-probe-and-needle', name: 'Probe and Needle', type: 'trick', cost: 1, tier: 1, traits: ['once'], art: 'bloodprice',
    needs: 'woundHand', needsText: 'There is no Wound in your hand.',
    text: '**Once in a fight**. Can only be played with a Wound in your hand. Lose [3] Health. The Wound is removed from your deck for the rest of the run.', fx: [['pay', 3], ['mend', 'wound']],
    up: { text: '**Once in a fight**. Can only be played with a Wound in your hand. The Wound is removed from your deck for the rest of the run.', fx: [['mend', 'wound']] } }),
  card({ id: 'g-the-long-note', name: 'The Long Note', type: 'trick', cost: 1, tier: 2, traits: ['once'], art: 'goad',
    text: '**Once in a fight**. The enemy gains {f6} **Fear**. Take up to [2] Companion cards from your draw pile into your hand.', fx: [['fear', 6], ['fetch', 'companion', 2]],
    up: { cost: 0 } }),

  // ---- followers: one companion card each. The Hound, the Hired Blade, the Pilgrim, the Squire and the Herb-Wife play as their cards in design/cards/cards.js do.
  card({ id: 'f-hired-blade', name: 'The Hired Blade', type: 'companion', cost: 1, tier: 1, art: 'hired',
    text: 'Deal {c10}.', fx: [['hit', 10]],
    up: { text: 'Deal {c13}.', fx: [['hit', 13]] } }),
  card({ id: 'f-hound', name: 'The Hound', type: 'companion', cost: 1, tier: 0, art: 'hound',
    text: 'Deal {c5} and gain {c5} Guard.', fx: [['hit', 5], ['guard', 5]],
    up: { text: '**Held**. Deal {c5} and gain {c5} Guard.', traits: ['held'] } }),
  card({ id: 'f-pilgrim', name: 'The Pilgrim', type: 'companion', cost: 1, tier: 1, art: 'pilgrim',
    text: 'Heal {c1} Health and gain {c4} Guard.', fx: [['heal', 1], ['guard', 4]],
    up: { text: '**Litany**. Heal {c1} Health and gain {c4} Guard.', traits: ['litany'] } }),
  card({ id: 'f-squire', name: 'The Squire', type: 'companion', cost: 1, tier: 1, art: null,
    text: 'Gain {c6} Guard. Your next attack this round deals [4] more damage.', fx: [['guard', 6], ['once', 4]],
    up: { text: 'Gain {c8} Guard. Your next attack this round deals [6] more damage.', fx: [['guard', 8], ['once', 6]] } }),
  card({ id: 'f-hold-the-light', name: 'Hold the Light', type: 'companion', cost: 0, tier: 0, art: 'torch',
    text: 'Draw [1] card and gain {c2} Guard.', fx: [['draw', 1], ['guard', 2]],
    up: { text: 'Draw [1] card and gain {c2} Guard. The enemy deals [3] less damage this round.', fx: [['draw', 1], ['guard', 2], ['cut', 3]] } }),
  card({ id: 'f-bind-it-up', name: 'Bind It Up', type: 'companion', cost: 1, tier: 0, art: null,
    text: 'Heal {c2} Health. A Wound in your hand is set aside until the fight ends.', fx: [['heal', 2], ['toss', 'wound']],
    up: { text: 'Heal {c2} Health. A Wound in your hand is set aside until the fight ends. This card costs [0] Effort if you lost Health last round.', cheaper: ['lostLast', 0] } }),
  card({ id: 'f-set-spears', name: 'Set Spears', type: 'companion', cost: 1, tier: 0, art: 'lunge',
    text: 'Gain {c6} Guard. If the enemy attacks this round, deal {c5}.', fx: [['guard', 6], ['if', 'foeAttacks', [['hit', 5]]]],
    up: { text: '**Held**. Gain {c6} Guard. If the enemy attacks this round, deal {c5}.', traits: ['held'] } }),
  card({ id: 'f-herb-wife', name: 'The Herb-Wife', type: 'companion', cost: 1, tier: 1, art: 'hex',
    text: 'The enemy gains {h5} **Hex**. Lose [1] Health.', fx: [['hex', 5], ['pay', 1]],
    up: { text: 'The enemy gains {h5} **Hex**.', fx: [['hex', 5]] } }),
  card({ id: 'f-shrive', name: 'Shrive', type: 'companion', cost: 1, tier: 1, art: 'prayer',
    text: 'Gain {c8} Guard. [1] Guilt and [1] Dread in your hand are set aside until the fight ends.', fx: [['guard', 8], ['toss', 'guilt'], ['toss', 'dread']],
    up: { text: 'Gain {c8} Guard. [1] Guilt and [1] Dread in your hand are set aside until the fight ends. Draw [1] card.', fx: [['guard', 8], ['toss', 'guilt'], ['toss', 'dread'], ['draw', 1]] } }),
  card({ id: 'f-loose-the-dogs', name: 'Loose the Dogs', type: 'companion', cost: 1, tier: 1, art: null,
    text: 'Deal {c4} [2] times. If the enemy has **Bleed**, deal {c4} [3] times instead.', fx: [['if', 'foeBleeding', [['hit', 4, { times: 3 }]], [['hit', 4, { times: 2 }]]]],
    up: { text: 'Deal {c5} [2] times. If the enemy has **Bleed**, deal {c5} [3] times instead.', fx: [['if', 'foeBleeding', [['hit', 5, { times: 3 }]], [['hit', 5, { times: 2 }]]]] } }),

  // ---- traits. Show the Brand plays as it does in design/cards/cards.js.
  card({ id: 't-show-the-brand', name: 'Show the Brand', type: 'trick', cost: 0, tier: 1, traits: ['once'], art: 'brand',
    text: '**Once in a fight**. The enemy gains {f8} **Fear**.', fx: [['fear', 8]],
    up: { text: '**Once in a fight**. The enemy gains {f8} **Fear** and is **Weakened** this round.', fx: [['fear', 8], ['weak', 1]] } }),
  card({ id: 't-long-point', name: 'Stop Thrust', type: 'attack', cost: 1, tier: 1, art: 'lunge',
    text: 'Deal {a8}. If the enemy attacks this round, deal {a13} instead.', fx: [['if', 'foeAttacks', [['hit', 13]], [['hit', 8]]]],
    up: { text: 'Deal {a8}. If the enemy attacks this round, deal {a13} instead, and the enemy deals [3] less damage this round.', fx: [['if', 'foeAttacks', [['hit', 13], ['cut', 3]], [['hit', 8]]]] } }),
  card({ id: 't-old-arrow', name: 'Old Arrow', type: 'burden', cost: null, tier: 2, art: 'wound',
    text: 'Cannot be played. When you draw this card, your next attack this round deals [6] more damage. **Unplayed**: lose [1] Health.', fx: [], onDraw: [['once', 6]], unplayed: [['pay', 1]],
    up: { text: 'Cannot be played. When you draw this card, your attacks deal [4] more damage this round. **Unplayed**: lose [1] Health.', onDraw: [['edge', 4]] } }),
  card({ id: 't-rope-scar', name: 'Rope Scar', type: 'burden', cost: null, tier: 1, art: 'snare',
    text: 'Cannot be played. When you draw this card, if you have [10] Health or less, gain [1] Effort and draw [1] card.', fx: [], onDraw: [['if', { body: 10 }, [['effort', 1], ['draw', 1]]]],
    up: { text: 'Cannot be played. When you draw this card, if you have [15] Health or less, gain [1] Effort and draw [1] card.', onDraw: [['if', { body: 15 }, [['effort', 1], ['draw', 1]]]] } }),
  card({ id: 't-leechcraft', name: 'Leechcraft', type: 'trick', cost: 1, tier: 1, traits: ['once'], art: null,
    text: '**Once in a fight**. Heal [4] Health. A Wound in your hand is set aside until the fight ends.', fx: [['heal', 4], ['toss', 'wound']],
    up: { cost: 0 } }),
  card({ id: 't-last-rites', name: 'Last Rites', type: 'trick', cost: 1, tier: 2, traits: ['held', 'once'], art: 'prayer',
    text: '**Held**. **Once in a fight**. This round, if you would die, you stay at [1] Health instead.', fx: [['turn', 'spared']],
    up: { cost: 0 } }),
]);

// ---------------------------------------------------------------------------------------------------------------- gear
// One piece to a slot. kit: atk, grd, hex, comp, ward, first, nerve, max, light, watch (so much less risk of an attack for each night in camp, in 100). Tiers: 0 common, 1 uncommon, 2 rare, 3 legendary (never sold).
const GEAR = byId('Gear', [
  // ---- hand
  { id: 'arming-sword', name: 'Arming Sword', slot: 'hand', tier: 0, price: 12, art: 'arming-sword', from: 'arming-sword',
    line: 'Nobody ever wrote a song about one. Nobody needed to.', text: 'Damage of each of your **attacks** [+1]', kit: { atk: 1 } },
  { id: 'palmers-staff', name: 'Palmer’s Staff', slot: 'hand', tier: 0, price: 10, art: 'pilgrim-staff', from: 'palmers-staff',
    line: 'It has walked farther than you have. It complains less.', text: '**Guard** from each of your cards that gives Guard [+1]', kit: { grd: 1 }, later: 'You pass for a pilgrim' },
  { id: 'hunting-bow', name: 'Hunting Bow', slot: 'hand', tier: 0, price: 14, art: 'longbow', from: 'hunting-bow',
    line: 'It was a deer’s problem before it was anybody else’s.', text: 'Adds **Loose** to your deck', card: 'g-loose', later: 'Takes both hands' },
  { id: 'butchers-falchion', name: 'Butcher’s Falchion', slot: 'hand', tier: 1, price: 24, art: 'falchion', from: 'butchers-falchion',
    line: 'A trade tool. The trade changed.', text: 'Adds **Butcher’s Work** to your deck', card: 'g-butchers-work' },
  { id: 'great-sword-of-war', name: 'Great Sword of War', slot: 'hand', tier: 1, price: 28, art: 'greatsword', from: 'great-sword-of-war',
    line: 'Too long for a doorway. Fight outside.', text: 'Damage of each of your **attacks** [+1]\nAdds **Great Stroke** to your deck', kit: { atk: 1 }, card: 'g-great-stroke', later: 'Takes both hands' },
  { id: 'hag-fork', name: 'Hag-Fork', slot: 'hand', tier: 1, price: 26, art: 'hex-staff', from: 'hag-fork',
    line: 'Cut from a tree nobody would hang washing on.', text: '**Hex** your cards apply [+1]\n**Weakened** you apply [+1] stronger\nAdds **Fork the Curse** to your deck', kit: { hex: 1 }, card: 'g-fork-the-curse' },
  { id: 'misericord', name: 'Misericord', slot: 'hand', tier: 1, price: 22, art: 'stiletto', from: 'misericord',
    line: 'Mercy, in the old sense: quick.', text: 'Adds **Mercy Stroke** to your deck', card: 'g-mercy-stroke' },
  { id: 'barrow-blade', name: 'Barrow Blade', slot: 'hand', tier: 1, price: 28, art: 'arming-sword', from: 'barrow-blade',
    line: 'Green with a rust that is not rust.', text: 'Damage of each of your **attacks** [+2]\nMaximum **Nerve** [-1]', kit: { atk: 2, nerve: -1 }, later: 'Damage of each of your **attacks** against the **Dead** [+4]' },
  { id: 'sergeants-halberd', name: 'Sergeant’s Halberd', slot: 'hand', tier: 1, price: 26, art: 'halberd', from: 'sergeants-halberd',
    line: 'Three tools on one pole, and a use for each.', text: 'Damage of each of your **attacks** [+1]\nAdds **Hook the Leg** to your deck', kit: { atk: 1 }, card: 'g-hook-the-leg', later: 'Takes both hands' },
  { id: 'arbalest', name: 'Arbalest', slot: 'hand', tier: 2, price: 52, art: 'crossbow', from: 'arbalest',
    line: 'A winch, a hook, and a long minute of your life.', text: '_First round of every fight:_ **Effort** [+1]\nAdds **Quarrel** to your deck', kit: { first: 1 }, card: 'g-quarrel', later: 'Takes both hands' },
  { id: 'flagellants-flail', name: 'Flagellant’s Flail', slot: 'hand', tier: 2, price: 44, art: 'flail', from: 'flagellants-flail',
    line: 'It has only ever been used on one man at a time.', text: 'Damage of each of your **attacks** [+3]\n**Maximum Health** [-6]', kit: { atk: 3, max: -6 } },
  { id: 'night-mothers-distaff', name: 'The Night Mother’s Distaff', slot: 'hand', tier: 3, price: null, art: 'hex-staff', from: 'night-mothers-distaff',
    line: 'She spins. Nobody asks what from.', text: 'Damage of each of your **attacks** [-2]\nAdds **The Distaff** to your deck', kit: { atk: -2 }, card: 'g-the-distaff' },
  // ---- off hand
  { id: 'round-shield', name: 'Round Shield', slot: 'off', tier: 0, price: 12, art: 'round-shield', from: 'round-shield',
    line: 'Lime-wood and an iron boss. It asks only to be held in front of you.', text: '**Guard** at the start of every round [+2]', kit: { ward: 2 } },
  { id: 'belt-dagger', name: 'Belt Dagger', slot: 'off', tier: 0, price: 10, art: 'dagger', from: 'belt-dagger',
    line: 'Everybody has one. That is rather the point.', text: 'Adds **Dagger Hand** to your deck', card: 'g-dagger-hand' },
  { id: 'mantlet', name: 'Mantlet', slot: 'off', tier: 0, price: 14, art: 'pavise', from: 'mantlet',
    line: 'A door with a handle. It has stopped better men than its owner.', text: 'Adds **Behind the Boards** to your deck', card: 'g-behind-the-boards' },
  { id: 'spiked-buckler', name: 'Spiked Buckler', slot: 'off', tier: 1, price: 22, art: 'buckler', from: 'spiked-buckler',
    line: 'A small shield with an opinion.', text: '**Guard** from each of your cards that gives Guard [+1]\nAdds **Boss and Spike** to your deck', kit: { grd: 1 }, card: 'g-boss-and-spike' },
  { id: 'brace-of-javelins', name: 'Brace of Javelins', slot: 'off', tier: 1, price: 22, art: 'spear', from: 'brace-of-javelins',
    line: 'Three. You will want four.', text: 'Adds **Javelin** to your deck', card: 'g-javelin' },
  { id: 'linden-shield', name: 'Linden Shield', slot: 'off', tier: 1, price: 20, art: 'round-shield', from: 'linden-shield',
    line: 'Made to be broken, like a promise at a siege.', text: 'Adds **Let It Split** to your deck', card: 'g-let-it-split' },
  { id: 'shield-of-the-hearth-men', name: 'Shield of the Hearth-Men', slot: 'off', tier: 2, price: 46, art: 'round-shield', from: 'shield-of-the-hearth-men',
    line: 'Painted with a hall that burned. They stood in front of it.', text: 'Numbers on your **Companion** cards [+2]\nAdds **Stand Together** to your deck', kit: { comp: 2 }, card: 'g-stand-together',
    later: '_When a follower leaves or dies:_ **Dread** in your deck [+1!]' },
  { id: 'the-standing-wall', name: 'The Standing Wall', slot: 'off', tier: 3, price: null, art: 'pavise', from: 'the-standing-wall',
    line: 'The Free Company’s great pavise. Forty years in the line, never once carried backward.',
    text: '**Guard** at the start of every round [+3]\nDamage of each of your **attacks** [-2]\nAdds **Plant the Wall** to your deck', kit: { ward: 3, atk: -2 }, card: 'g-plant-the-wall',
    later: 'The Company wants it back\n> Its men bar your way in every third land' },
  // ---- body
  { id: 'gambeson', name: 'Gambeson', slot: 'body', tier: 0, price: 12, art: 'gambeson', from: 'gambeson',
    line: 'Thirty layers of linen and other people’s sweat.', text: '**Maximum Health** [+4]', kit: { max: 4 } },
  { id: 'mail-coif', name: 'Mail Coif', slot: 'body', tier: 0, price: 13, art: 'mail-coif', from: 'mail-coif',
    line: 'Nobody looks clever in one. Everybody looks alive.', text: '**Guard** at the start of every round [+2]', kit: { ward: 2 } },
  { id: 'brigandine', name: 'Brigandine', slot: 'body', tier: 1, price: 26, art: 'cuirass', from: 'brigandine',
    line: 'Plates riveted inside velvet. The velvet was a mistake.', text: '**Guard** at the start of every round [+3]\n**Maximum Health** [+3]', kit: { ward: 3, max: 3 } },
  { id: 'arming-doublet', name: 'Arming Doublet', slot: 'body', tier: 1, price: 24, art: 'gambeson', from: 'arming-doublet',
    line: 'Laced so tight you stand up straight whether you mean to or not.', text: 'Adds **Laced Tight** to your deck', card: 'g-laced-tight' },
  { id: 'great-helm', name: 'Great Helm', slot: 'body', tier: 1, price: 26, art: 'great-helm', from: 'great-helm',
    line: 'A bucket with a slit. The world goes away, with most of the blows.', text: '**Maximum Health** [+3]\nAdds **Visor Down** to your deck', kit: { max: 3 }, card: 'g-visor-down' },
  { id: 'faceless-barbute', name: 'Faceless Barbute', slot: 'body', tier: 1, price: 22, art: 'barbute', from: 'faceless-barbute',
    line: 'There is a man in there. He would rather you were not sure.', text: 'Adds **Faceless** to your deck', card: 'g-faceless' },
  { id: 'hair-shirt', name: 'Hair Shirt', slot: 'body', tier: 1, price: 20, art: null, from: 'hair-shirt',
    line: 'Goat hair, worn inward. The itching is the point.', text: 'Maximum **Nerve** [+1]\n**Maximum Health** [-3]', kit: { nerve: 1, max: -3 }, later: 'You pass for a penitent' },
  { id: 'plate-of-proof', name: 'Plate of Proof', slot: 'body', tier: 2, price: 56, art: 'cuirass', from: 'plate-of-proof',
    line: 'The dent is the armourer’s promise: he shot it himself.', text: '**Guard** at the start of every round [+6]\n_First round of every fight:_ **Effort** [-1]', kit: { ward: 6, first: -1 } },
  { id: 'thorn-jack', name: 'Thorn Jack', slot: 'body', tier: 2, price: 46, art: 'gambeson', from: 'thorn-jack',
    line: 'Quilted with blackthorn. It is not kind in either direction.', text: '**Maximum Health** [-3]\nAdds **Blackthorn** to your deck', kit: { max: -3 }, card: 'g-blackthorn' },
  { id: 'the-hollow-mail', name: 'The Hollow Mail', slot: 'body', tier: 3, price: null, art: 'mail-shirt', from: 'the-hollow-mail',
    line: 'The Hollow King wore it. When they opened it, that was all there was.', text: '**Guard** at the start of every round [+5]\n**Maximum Health** [-6]\nAdds **Nothing Inside** to your deck', kit: { ward: 5, max: -6 }, card: 'g-nothing-inside',
    later: 'It cannot be taken off\n_For each **Wound** it stops:_ **Maximum Health** for the rest of the run [-1]' },
  // ---- feet
  { id: 'hobnailed-boots', name: 'Hobnailed Boots', slot: 'feet', tier: 0, price: 11, art: 'boots', from: 'hobnailed-boots',
    line: 'You can hear them coming. So can the caltrops.', text: '**Guard** from each of your cards that gives Guard [+1]', kit: { grd: 1 } },
  { id: 'riding-boots', name: 'Riding Boots', slot: 'feet', tier: 0, price: 13, art: 'boots', from: 'riding-boots',
    line: 'The horse is gone. The boots still expect one.', text: '_First round of every fight:_ **Effort** [+1]', kit: { first: 1 } },
  { id: 'duellists-pumps', name: 'Duellist’s Pumps', slot: 'feet', tier: 1, price: 22, art: 'boots', from: 'duellists-pumps',
    line: 'Thin soles. You feel the ground, and everything on it.', text: 'Adds **On Your Toes** to your deck', card: 'g-on-your-toes' },
  { id: 'palmers-sandals', name: 'Palmer’s Sandals', slot: 'feet', tier: 1, price: 24, art: 'boots', from: 'palmers-sandals',
    line: 'Seven shrines in them already. The straps are newer than the soles.', text: 'Maximum **Nerve** [+1]', kit: { nerve: 1 }, later: 'You pass for a pilgrim' },
  { id: 'hare-skin-shoes', name: 'Hare-Skin Shoes', slot: 'feet', tier: 2, price: 50, art: 'boots', from: 'hare-skin-shoes',
    line: 'A hare runs fastest the first hundred paces. Then it is a meal.', text: '_First round of every fight:_ **Effort** [+2]\n**Guard** from each of your cards that gives Guard [-1]', kit: { first: 2, grd: -1 } },
  { id: 'deserters-boots', name: 'Deserter’s Boots', slot: 'feet', tier: 2, price: 42, art: 'boots', from: 'deserters-boots',
    line: 'Very little wear on the toes. A great deal on the heels.', text: 'Adds **Show Your Heels** to your deck', card: 'g-show-your-heels' },
  // ---- charm
  { id: 'tooth-charm', name: 'Tooth Charm', slot: 'charm', tier: 0, price: 10, art: 'tooth-charm', from: 'tooth-charm',
    line: 'A wolf’s, the seller said. It is a dog’s.', text: 'Adds **Thumb the Tooth** to your deck', card: 'g-thumb-the-tooth' },
  { id: 'copper-torc', name: 'Copper Torc', slot: 'charm', tier: 0, price: 12, art: 'torc', from: 'copper-torc',
    line: 'Green on the neck by evening. They follow you anyway.', text: 'Numbers on your **Companion** cards [+1]', kit: { comp: 1 } },
  { id: 'hag-stone', name: 'Hag-Stone', slot: 'charm', tier: 1, price: 24, art: 'amulet', from: 'hag-stone',
    line: 'A stone with a hole worn through. Look, and regret it.', text: '**Hex** your cards apply [+1]\n**Weakened** you apply [+1] stronger\nAdds **Through the Hole** to your deck', kit: { hex: 1 }, card: 'g-through-the-hole' },
  { id: 'shepherds-bell', name: 'Shepherd’s Bell', slot: 'charm', tier: 1, price: 22, art: 'bell', from: 'shepherds-bell',
    line: 'They come when it rings. They always have.', text: 'Numbers on your **Companion** cards [+1]\nAdds **Call Them In** to your deck', kit: { comp: 1 }, card: 'g-call-them-in' },
  { id: 'rosary-of-knots', name: 'Rosary of Knots', slot: 'charm', tier: 1, price: 24, art: 'prayer-beads', from: 'rosary-of-knots',
    line: 'One knot for each time you did not run.', text: 'Adds **A Knot Tied** to your deck', card: 'g-a-knot-tied' },
  { id: 'widows-ring', name: 'Widow’s Ring', slot: 'charm', tier: 2, price: 44, art: 'signet-ring', from: 'widows-ring',
    line: 'Too small for your finger. It goes on anyway.', text: 'Adds **What Is Left** to your deck', card: 'g-what-is-left' },
  { id: 'hand-of-glory', name: 'Hand of Glory', slot: 'charm', tier: 2, price: 50, art: 'candle', from: 'hand-of-glory',
    line: 'A hanged man’s hand, pickled, with a candle of his own fat.', text: 'Adds **Light the Hand** to your deck', card: 'g-light-the-hand', later: '_While you carry it:_ shrines are closed to you' },
  { id: 'night-mothers-tooth', name: 'The Night Mother’s Tooth', slot: 'charm', tier: 2, price: 46, art: 'tooth-charm', from: 'night-mothers-tooth',
    line: 'She has others.', text: '**Hex** your cards apply [+2]\n**Weakened** you apply [+2] stronger\n**Maximum Health** [-4]', kit: { hex: 2, max: -4 } },
  // ---- pack
  { id: 'lantern', name: 'Hooded Lantern', slot: 'pack', tier: 0, price: 12, art: 'lantern', from: 'hooded-lantern',
    line: 'Shut, it shows nothing. That is what it is for.', text: 'You carry a light\n_In a mine:_ the cards of the lord of the land are not hidden from you\n**Camp** risk each night [-3!]%', kit: { light: 1, watch: 3 } },
  { id: 'sextons-shovel', name: 'Sexton’s Shovel', slot: 'pack', tier: 0, price: 12, art: 'shovel', from: 'sextons-shovel',
    line: 'It has put more men in the ground than any sword here.', text: 'Adds **Flat of the Spade** to your deck', card: 'g-flat-of-the-spade', later: 'You can dig' },
  { id: 'crowbar', name: 'Crowbar', slot: 'pack', tier: 0, price: 12, art: 'crowbar', from: 'crowbar',
    line: 'The rich man’s lock and the poor man’s key.', text: 'Adds **Pry** to your deck', card: 'g-pry', later: 'You can break a thing open' },
  { id: 'poppy-milk', name: 'Poppy Milk', slot: 'pack', tier: 0, price: 13, art: 'flask', from: 'poppy-milk',
    line: 'It does not mend anything. You stop minding.', text: 'Adds **Poppy Milk** to your deck', card: 'g-poppy-milk' },
  { id: 'field-surgeons-roll', name: 'Field Surgeon’s Roll', slot: 'pack', tier: 1, price: 26, art: 'salve-jar', from: 'field-surgeons-roll',
    line: 'Saw, probe, needle, gag. In that order of use.', text: 'Adds **Probe and Needle** to your deck', card: 'g-probe-and-needle' },
  { id: 'war-horn', name: 'War Horn', slot: 'pack', tier: 2, price: 44, art: 'hunting-horn', from: 'war-horn',
    line: 'It says one thing, and says it to everybody.', text: 'Adds **The Long Note** to your deck', card: 'g-the-long-note' },

  // ---- not yet: the catalogue's best pieces whose point is a rule the engines do not have. They do nothing until it exists.
  { id: 'locking-gauntlet', name: 'Locking Gauntlet', slot: 'off', tier: 1, price: 24, art: 'gauntlet', from: 'locking-gauntlet',
    line: 'It does not let go. You may, when it lets you.', text: '_At the end of each round:_ 1 card of your choice stays in your hand as if it were **Held**',
    wants: 'At the end of a round the player keeps one card of their choice in hand, as if Held for that round.' },
  { id: 'heralds-tabard', name: 'Herald’s Tabard', slot: 'body', tier: 2, price: 46, art: null, from: 'heralds-tabard',
    line: 'A herald’s person is sacred. The tabard is all that says so.', text: '_Once in each land:_ you may put off 1 fight\n> You then fight that enemy straight after the fight against the lord of that land, without healing in between',
    wants: 'Once a land, a fight at a site is put off: its enemy is fought straight after the fight against the land’s lord, piles and Health as they lie. Void for good on a Foul card.' },
  { id: 'outriders-boots', name: 'Outrider’s Boots', slot: 'feet', tier: 1, price: 24, art: 'boots', from: 'outriders-boots',
    line: 'Worn by a man paid to know what was over the hill.', text: 'You know the kind of every site within 2 moves of you',
    wants: 'Nothing any more: run.js has the rule (KNOW.carried). The boots stay out of every draw until the checks accept a piece whose rule lies outside kit and card.' },
  { id: 'marked-ring', name: 'Marked Ring', slot: 'charm', tier: 1, price: 24, art: 'rune-ring', from: 'marked-ring',
    line: 'Three marks. Nobody living reads them the same way.', text: '_If you play cards of 3 different types in a round:_ **Effort** next round [+1]',
    wants: 'A count of the different card types played this round, and a trigger on gear at the end of a round.' },
  { id: 'lodestone', name: 'Lodestone', slot: 'charm', tier: 2, price: 48, art: 'amulet', from: 'lodestone',
    line: 'It points at what you want. It also points at what wants you.', text: '1 card of your choice in your deck is in your first hand of every fight\n_If you have any **Burden** in your deck:_ 1 **Burden** is in your first hand as well',
    wants: 'A named card, and one burden if any is carried, in the first hand of every fight. The fight term startHand does the half of it; the piece needs a way to name the card.' },
  { id: 'grapnel', name: 'Grapnel', slot: 'pack', tier: 1, price: 24, art: 'grapnel', from: 'grapnel',
    line: 'Three hooks and forty feet of somebody’s bell-rope.', text: '_Once in each land, at a stop with 3 doors:_ you may spend [1] **Nerve** to open a second door',
    wants: 'At three doors, once a stay: pay 1 Nerve and open a second door after the first.' },
  { id: 'the-thirteenth-key', name: 'The Thirteenth Key', slot: 'pack', tier: 3, price: null, art: 'key', from: 'the-thirteenth-key',
    line: 'Twelve doors in the house. The steward counted twice.', text: '_Once in each land:_ a stop with 3 doors has a fourth door\n> The fourth door comes from a later part of the run and shows no hint\n> _If you take it:_ the enemy at the way out is [1] level stronger',
    wants: 'A fourth door at three doors, once a stay, drawn from a later depth with its hint hidden; taking it raises the way-out fight by a level.' },
  { id: 'boundary-chain', name: 'Boundary Chain', slot: 'pack', tier: 3, price: null, art: null, from: 'boundary-chain',
    line: 'Forty links. It measured every field in the hundred, and moved a few.', text: '_When you choose your next place:_ you may swap the laws of 2 of the places on offer\n> This works [3] times in a run',
    wants: 'At the roads: swap the laws of two places on offer, three times in a run. Needs a law that can be carried to another kind of place.' },
]);

// ---------------------------------------------------------------------------------------------------------------- followers
// Each is one companion card in the deck. You lead 1, and 1 more for every 2 Presence.
const FOLLOWERS = byId('Follower', [
  { id: 'hired-blade', name: 'The Hired Blade', tier: 1, who: 'hired-blade', from: 'free-lance', card: 'f-hired-blade',
    line: 'His sword is for hire. So, he points out, is yours.', text: 'Adds **The Hired Blade** to your deck', later: '_In an event with armed men:_ this follower counts in your favour' },
  { id: 'hound', name: 'The Stray Hound', tier: 0, who: null, from: 'stray-hound', card: 'f-hound',
    line: 'Nobody’s dog. He has decided the matter is closed.', text: 'Adds **The Hound** to your deck\n**Camp** risk each night [-5!]%', kit: { watch: 5 }, later: 'Shows you whether a fight is hidden behind an unknown stop on the map' },
  { id: 'pilgrim', name: 'The Pilgrim', tier: 1, who: 'pilgrim', from: 'palmer', card: 'f-pilgrim',
    line: 'He has been to the far shrine twice. Nothing has happened yet.', text: 'Adds **The Pilgrim** to your deck', later: '_While this follower is with you:_ you count as a pilgrim in events' },
  { id: 'squire', name: 'The Squire', tier: 1, who: 'squire', from: 'squire', card: 'f-squire',
    line: 'Fifteen, and certain you are a better man than you are.', text: 'Adds **The Squire** to your deck', later: 'Carries 1 spare piece of gear for you' },
  { id: 'torchbearer', name: 'The Torchbearer', tier: 0, who: 'torchbearer', from: 'torchbearer', card: 'f-hold-the-light', kit: { light: 1, watch: 3 },
    line: 'He holds the light and looks at the floor. Wise, on both counts.', text: 'You have a light, and it uses no gear slot\n_In a mine:_ the cards of the lord of the land are not hidden from you\n**Camp** risk each night [-3!]%\nAdds **Hold the Light** to your deck' },
  { id: 'camp-follower', name: 'The Camp Follower', tier: 0, who: 'camp-follower', from: 'camp-follower', card: 'f-bind-it-up',
    line: 'She has buried two armies and sold the boots of both.', text: 'Adds **Bind It Up** to your deck', later: '_Every fight you win:_ **Coin** [+2] more\n_At a rest:_ **Health** [+3] more' },
  { id: 'levy-spearman', name: 'The Levy Spearman', tier: 0, who: 'levy-spearman', from: 'levy-spearman', card: 'f-set-spears',
    line: 'Forty days’ service owed. This is day two hundred.', text: 'Adds **Set Spears** to your deck' },
  { id: 'herb-wife', name: 'The Herb-Wife', tier: 1, who: 'herbwife', from: 'herb-wife', card: 'f-herb-wife',
    line: 'She knows what cures. It is the same list as what kills, differently measured.', text: 'Adds **The Herb-Wife** to your deck', later: '_At a rest:_ **Wound** in your deck [-1!]' },
  { id: 'hedge-priest', name: 'The Hedge-Priest', tier: 1, who: 'hedge-priest', from: 'hedge-priest', card: 'f-shrive',
    line: 'No bishop ordained him. He says God did not wait for the paperwork.', text: 'Adds **Shrive** to your deck', later: '_At a rest:_ **Guilt** in your deck [-1!] for [5] **coin**' },
  { id: 'hound-keeper', name: 'The Hound-Keeper', tier: 1, who: 'hound-keeper', from: 'hound-keeper', card: 'f-loose-the-dogs',
    line: 'He talks to the dogs. The dogs are the better conversation.', text: 'Adds **Loose the Dogs** to your deck\n**Camp** risk each night [-5!]%', kit: { watch: 5 } },
]);

// ---------------------------------------------------------------------------------------------------------------- traits
// What you are. A scar gives something and takes something. `kind` is the catalogue's: training, blessing, reputation, scar, vow.
const TRAITS = byId('Trait', [
  { id: 'oathbound', name: 'Oathbound', kind: 'vow', from: null, oathbound: true, kit: { nerve: 1 },
    line: 'You swore, and you meant it. It has cost you since.', text: 'You cannot take a **Foul** choice in an event or at a service\nMaximum **Nerve** [+1]' },
  { id: 'branded', name: 'Branded', kind: 'scar', from: null, card: 't-show-the-brand', kit: { comp: -1 },
    line: 'A thief’s brand, where a glove will not cover it. Nobody stands close to it.', text: 'Adds **Show the Brand** to your deck\nNumbers on your **Companion** cards [-1]', later: 'Everything bought in a town or a hold costs a quarter more' },
  { id: 'shield-trained', name: 'Shield-Trained', kind: 'training', from: 'shield-trained', kit: { grd: 1 },
    line: 'Six weeks of a sergeant hitting your shield until you stopped flinching.', text: '**Guard** from each of your cards that gives Guard [+1]' },
  { id: 'long-point', name: 'Stop Thrust', kind: 'training', from: 'long-point', card: 't-long-point',
    line: 'The first lesson: be where his sword is not, and yours is.', text: 'Adds **Stop Thrust** to your deck' },
  { id: 'leechcraft', name: 'Leechcraft', kind: 'training', from: 'leechcraft', card: 't-leechcraft',
    line: 'A season with the barber. You know now what is inside people.', text: 'Adds **Leechcraft** to your deck' },
  { id: 'captains-voice', name: 'Captain’s Voice', kind: 'training', from: 'captains-voice', kit: { comp: 2 },
    line: 'They do not obey the words. They obey the certainty.', text: 'Numbers on your **Companion** cards [+2]', later: '_With no follower, each time you enter a new land:_ **Nerve** [-1]' },
  { id: 'unction', name: 'Unction', kind: 'blessing', from: 'unction', card: 't-last-rites',
    line: 'The last rites, taken early. The priest said it could do no harm.', text: 'Adds **Last Rites** to your deck', later: 'Your **Maximum Health** can never rise again' },
  { id: 'witch-named', name: 'Witch-Named', kind: 'reputation', from: 'witch-named', kit: { hex: 1 },
    line: 'Somebody said it in the market. That is all it takes.', text: '**Hex** your cards apply [+1]\n**Weakened** you apply [+1] stronger', later: 'Shrines are closed to you\n> Each is closed until you pay [10] **coin** in penance there' },
  { id: 'vow-of-silence', name: 'Vow of Silence', kind: 'vow', from: 'vow-of-silence', kit: { nerve: 1, comp: -2 },
    line: 'You have not said a word since. It has not been missed.', text: 'Maximum **Nerve** [+1]\nNumbers on your **Companion** cards [-2]' },
  { id: 'one-eye', name: 'One Eye', kind: 'scar', from: 'one-eye', kit: { atk: 2, grd: -1 },
    line: 'You see half of everything. The half coming at you.', text: 'Damage of each of your **attacks** [+2]\n**Guard** from each of your cards that gives Guard [-1]' },
  { id: 'old-arrow', name: 'Old Arrow', kind: 'scar', from: 'old-arrow', card: 't-old-arrow',
    line: 'The head is still in there. The leech said leave it. Mostly right.', text: 'Adds **Old Arrow** to your deck\n> Nothing removes this card' },
  { id: 'rope-scarred', name: 'Rope-Scarred', kind: 'scar', from: 'rope-scarred', card: 't-rope-scar',
    line: 'They cut you down too soon. Or not soon enough.', text: 'Adds **Rope Scar** to your deck\n> Nothing removes this card' },
]);

// ---------------------------------------------------------------------------------------------------------------- services
// An offer is bought for its price in coin and may be bought again unless `once`. A ware is stock drawn when the place is made.
// A price in Health is in the fx. On the ferry the law turns every price into a card: to 12 coin a Common, to 25 an Uncommon, more a Rare.
const heal = (label, n, price, o) => Object.assign({ label, text: `**Health** [+${n}]`, price, fx: [['heal', n]] }, o);
const nerve = (label, price) => ({ label, text: '**Nerve** [+1]', price, fx: [['nerve', 1]], once: true });
const wound = (label, price, o) => Object.assign({ label, text: '**Wound** in your deck [-1!]', price, need: { burden: 'wound' }, fx: [['mend', 'wound', 1]] }, o);
const lift = (label, id, name, price) => ({ label, text: `**${name}** in your deck [-1!]`, price, need: { burden: id }, fx: [['mend', id, 1]] });
const remove = (label, price) => ({ label, text: 'Removes 1 card of your choice from your deck for the rest of the run\n> Not a **Burden**', price, fx: [['remove', { n: 1, burden: false }]], once: true });
const upgrade = (label, price) => ({ label, text: '**Upgrade** 1 card of your choice', price, fx: [['upgrade', { n: 1 }]], once: true });
const upgradeAny = (label, price) => ({ label, text: '**Upgrade** 1 random card', price, fx: [['upgrade', { n: 1, random: true }]], once: true });
const hire = (label, id, name, price) => ({ label, text: `${name} joins you as a **follower**`, price, need: { room: true }, fx: [['follower', id]], once: true });
const lamp = label => ({ label, text: 'You get the Hooded Lantern\n> It goes into your Pack slot\n> It is a light', price: 12, fx: [['gear', 'lantern']], once: true });
const slow = label => ({ label, text: '_Your next fight:_ the enemy plays no card in round 1', price: 12, fx: [['carry', 'gateIdle', true]], once: true });

const SERVICES = byId('Service', [
  // ---- ten that many places share
  { id: 'stalls', name: 'The Stalls', who: null, line: 'Everything has a price. Most of it has had several.',
    offers: [{ ware: 'gear', tier: [0, 1] }, { ware: 'gear', tier: [1, 2] }, { ware: 'card', tier: [0, 1] }, { ware: 'card', tier: [1, 2] }, heal('Pie and small beer', 6, 6)] },
  { id: 'leech', name: 'The Leech', who: 'plague-doctor', line: 'He washes his hands afterwards. It is a start.',
    offers: [heal('Wounds dressed', 10, 10), wound('A Wound closed', 14),
      { label: 'The saw', text: 'Removes every **Wound** from your deck\n**Maximum Health** [-2]', price: 26, need: { burden: 'wound' }, fx: [['mend', 'wound', 'all'], ['max', -2]], once: true },
      { label: 'Sell blood', text: '**Health** [-6]\n**Coin** [+8]', price: 0, fx: [['body', -6], ['coin', 8]], once: true }] },
  { id: 'smith', name: 'The Smith', who: 'smith', line: 'Heat, hammer, water. He will not be hurried, and charges as if he were.',
    offers: [upgrade('Temper', 20), upgradeAny('Whatever is on top', 12), { ware: 'gear', tier: [0, 2], slot: 'hand' }, { ware: 'gear', tier: [0, 2], slot: 'off' },
      { label: 'The iron, since it is hot', text: '**Health** [-3]\n**Wound** in your deck [-1!]', price: 8, need: { burden: 'wound' }, fx: [['body', -3], ['mend', 'wound', 1]] }] },
  { id: 'trainer', name: 'The Master’s Yard', who: 'duelist', line: 'He teaches the way he was taught. He points to the scar.',
    offers: [upgrade('A lesson', 20),
      { label: 'A bout with the master', text: 'Costs no **coin**\n**Health** [-6]\n**Upgrade** 1 card of your choice', price: 0, fx: [['body', -6], ['upgrade', { n: 1 }]], once: true },
      remove('A habit beaten out of you', 15),
      { label: 'Drill', text: 'You may add 1 of 3 **attack** cards to your deck', price: 14, fx: [['cards', { n: 3, tier: [0, 1], type: 'attack', school: 'any' }]] },
      hire('A man who needs the work', 'hired-blade', 'The Hired Blade', 20)] },
  { id: 'rest', name: 'A Place to Rest', who: null, line: 'A fire, a wall at your back, and nobody asking.',
    offers: [heal('A night’s sleep', 12, 10, { once: true }), heal('A meal', 5, 5), nerve('Sit a while', 6), wound('A Wound rested', 14, { once: true }),
      hire('A stray at the fire', 'hound', 'The Stray Hound', 12)] },
  { id: 'shrine', name: 'The Shrine', who: null, line: 'There is a box by the altar. Nobody asks what goes into it.',
    offers: [remove('Lay it down', 15), lift('Confess', 'guilt', 'Guilt', 8), lift('A candle against the dark', 'dread', 'Dread', 8), nerve('Keep a short vigil', 5),
      { label: 'A blessing', text: '**Maximum Health** [+2]\n**Health** [+2]', price: 16, fx: [['max', 2]], once: true }] },
  { id: 'sutler', name: 'The Sutler', who: 'camp-follower', line: 'Broth, salve, and all of yesterday’s news.',
    offers: [heal('Broth', 8, 8), nerve('Something stronger', 6), { ware: 'gear', tier: [0, 1], slot: 'pack' }, { ware: 'card', tier: [0, 1] },
      hire('She comes along', 'camp-follower', 'The Camp Follower', 18)] },
  { id: 'armourer', name: 'The Armourer', who: 'smith', line: 'Sold by weight. He keeps a thumb on the scale.',
    offers: [{ ware: 'gear', tier: [0, 2], slot: 'body' }, { ware: 'gear', tier: [0, 2], slot: 'off' }, { ware: 'gear', tier: [0, 1], slot: 'hand' }, upgrade('Straps and rivets', 20),
      hire('A squire without a knight', 'squire', 'The Squire', 20)] },
  { id: 'tinker', name: 'The Tinker', who: null, line: 'He mends what he can and sells what he cannot.',
    offers: [{ ware: 'gear', tier: [0, 1] }, { ware: 'gear', tier: [0, 1], slot: 'pack' }, { ware: 'card', tier: [0, 1] }, upgrade('An hour at the grindstone', 20), remove('Scrap taken', 15)] },
  { id: 'hospice', name: 'The Hospice', who: 'abbess', line: 'A bed, bread, and your feet washed by somebody who does not ask your name.',
    offers: [heal('Bread and a bed', 15, 12, { once: true }), nerve('Feet washed', 5), wound('The infirmary', 14),
      { label: 'A week in the long ward', text: '**Health** up to your maximum\n**Nerve** up to your maximum', price: 28, fx: [['heal', 99], ['nerve', 9]], once: true },
      hire('A pilgrim falls in with you', 'pilgrim', 'The Pilgrim', 16)] },

  // ---- written for one location
  { id: 'station-of-the-stone', name: 'The Station of the Stone', who: null, line: 'A stone the size of a child, worn where the hands go.',
    offers: [{ label: 'Carry the stone', text: 'Costs no **coin**\n**Health** [-8]\n> _With Might 3 or more:_ **Health** [-4] instead\n**Maximum Health** [+4]\n**Health** [+4]', price: 0, need: { body: 8 }, fx: [['test', 'might', 3, [['body', -4]], [['body', -8]]], ['max', 4]], once: true },
      lift('Leave a sin under it', 'guilt', 'Guilt', 6), heal('Water from the monk', 6, 5), hire('The priest shuts his book', 'hedge-priest', 'The Hedge-Priest', 18)],
    wants: 'Nothing of the law of the road: under the earlier law, blood given at this station counted double. The law now in force (your attacks hit harder, each attack card costs you Health) keeps no such count.' },
  { id: 'waystation', name: 'The Waystation', who: null, line: 'Four walls and most of a roof. The well still draws.',
    offers: [heal('A night under what roof there is', 10, 8, { once: true }), wound('A Wound bound', 14), nerve('An hour by the well', 5)],
    wants: 'For 4 coin the deck is gathered and shuffled: the next fight on this road starts with every card back in the draw pile. The old road’s law already has the deed (gather); an offer needs a way to call it.' },
  { id: 'house-chapel', name: 'The Chapel of the House', who: null, line: 'His lord lies here. Somebody still sweeps.',
    offers: [nerve('A prayer at the tomb', 5), lift('Leave the fear with the dead', 'dread', 'Dread', 8), remove('Lay something in the tomb', 15)],
    wants: 'A prayer said here: the Revenant Knight omits the Salute at the next meeting.' },
  { id: 'sighting-stone', name: 'The Sighting Stone', who: null, line: 'A hole worn through the stone at the height of an eye. Not your eye.',
    offers: [slow('Look through the hole'),
      { label: 'Learn to wait', text: '1 card of your choice is **Held** from now on', price: 18, fx: [['hold']], once: true }, nerve('Stand in the quiet', 5)],
    wants: 'What lies ahead: an offer with the effect reveal, which shows sites on the map.' },
  { id: 'keeper-of-the-ring', name: 'The Keeper of the Ring', who: 'bog-witch', line: 'She keeps the ring the way a shepherd keeps a hillside: by knowing it.',
    offers: [{ label: 'A lesson', text: '1 attribute of your choice [+1]', price: 30, once: true,
        fx: [['pick', [{ label: 'Might', fx: [['attr', 'might', 1]] }, { label: 'Finesse', fx: [['attr', 'finesse', 1]] }, { label: 'Wits', fx: [['attr', 'wits', 1]] }, { label: 'Will', fx: [['attr', 'will', 1]] }, { label: 'Presence', fx: [['attr', 'presence', 1]] }]]] },
      { label: 'What she knows', text: 'You may add 1 of 3 **curse** cards to your deck', price: 14, fx: [['cards', { n: 3, tier: [0, 2], type: 'curse', school: 'any' }]] },
      upgrade('Steep', 18),
      { label: 'Give it here', text: 'Costs no **coin**\n**Health** [-3]\nRemoves 1 **Burden** of your choice from your deck', price: 0, need: { burden: 'any' }, fx: [['body', -3], ['remove', { n: 1, burden: 'only' }]], once: true },
      heal('A draught', 8, 8)] },
  { id: 'dew-pond', name: 'The Dew Pond', who: null, line: 'Clay-lined, older than the sheep. The water is cold enough to count your teeth.',
    offers: [wound('A Wound washed and bound', 10), heal('Drink', 6, 5), lift('Wash off the road', 'dread', 'Dread', 8), hire('A woman gathering by the water', 'herb-wife', 'The Herb-Wife', 18)] },
  { id: 'landing-stage', name: 'The Landing Stage', who: 'ferryman', line: 'Bread, a blanket, a seat out of the wind. He prices them by looking at your pack.',
    offers: [heal('Bread', 10, 10), nerve('A blanket', 8), lift('A seat out of the wind', 'dread', 'Dread', 10)] },
  { id: 'ferrymans-chest', name: 'The Ferryman’s Chest', who: 'ferryman', line: 'Every fare he ever took. He does not remember faces. He remembers these.',
    offers: [{ ware: 'card', tier: [0, 0] }, { ware: 'card', tier: [1, 1] }, { ware: 'card', tier: [1, 1] }, { ware: 'card', tier: [2, 2] }, upgrade('He turns one over', 20)] },
  { id: 'prow-lantern', name: 'The Lantern at the Prow', who: 'ferryman', line: 'He hangs it out where the water is worst. He knows both banks.',
    offers: [wound('A mending', 12), slow('The far bank, told plainly'), heal('Something for the cold', 8, 8)],
    wants: 'The far bank told plainly: an offer with the effect reveal, which shows sites on the map.' },
  { id: 'sledge-camp', name: 'The Sledge Camp', who: null, line: 'Furs, a winter cloak, and things from across the water that nobody here can name.',
    offers: [{ ware: 'gear', tier: [0, 1], slot: 'body' }, { ware: 'gear', tier: [0, 1], slot: 'feet' }, { ware: 'gear', tier: [1, 2] },
      { label: 'Furs', text: '**Maximum Health** [+2]\n**Health** [+2]', price: 16, fx: [['max', 2]], once: true }] },
  { id: 'charcoal-sled', name: 'The Charcoal Sled', who: 'charcoal-burner', line: 'He has not spoken since Lammas. The fire says what needs saying.',
    offers: [heal('A warm hour', 6, 5), nerve('Hands to the fire', 5), upgrade('A point hardened in the coals', 20), remove('Fed to the fire', 15)],
    wants: 'A warm hour: in your next fight on the ice you draw 5 cards a round, as anywhere.' },
  { id: 'muster-field', name: 'The Muster Field', who: 'sergeant', line: 'A sergeant, a field, and the same six movements until your arms do them alone.',
    offers: [{ label: 'Shield drill', text: 'You may add 1 of 3 **Guard cards** to your deck', price: 14, fx: [['cards', { n: 3, tier: [0, 1], type: 'guard', school: 'any' }]] },
      upgrade('Drilled until it holds', 20),
      { label: 'A season at the pell', text: '**Might** [+1]', price: 30, fx: [['attr', 'might', 1]], once: true },
      hire('A levy man is spared to you', 'levy-spearman', 'The Levy Spearman', 16)] },
  { id: 'farrier', name: 'The Farrier', who: null, line: 'Boots, straps, and an iron that is always hot.',
    offers: [{ ware: 'gear', tier: [0, 2], slot: 'feet' },
      { label: 'Closed with hot iron', text: '**Health** [-3]\n**Wound** in your deck [-1!]', price: 8, need: { burden: 'wound' }, fx: [['body', -3], ['mend', 'wound', 1]] },
      heal('A horse-doctor’s draught', 8, 8)] },
  { id: 'surgeons-wagon', name: 'The Surgeon’s Wagon', who: 'plague-doctor', line: 'Coin first. He has been paid in promises by men who then died.',
    offers: [{ label: 'Closed fast', text: '**Health** [-2]\n**Wound** in your deck [-1!]', price: 10, need: { burden: 'wound' }, fx: [['body', -2], ['mend', 'wound', 1]] },
      { label: 'Closed badly, all at once', text: 'Removes every **Wound** from your deck\n**Maximum Health** [-3]', price: 22, need: { burden: 'wound' }, fx: [['mend', 'wound', 'all'], ['max', -3]], once: true },
      heal('Bound up', 10, 10)] },
  { id: 'tally-man', name: 'The Tally-Man’s Hut', who: null, line: 'Lamp oil, rope, a pick. He buys ore and asks nothing, which is its own kind of question.',
    offers: [lamp('A lamp and oil'), { ware: 'gear', tier: [0, 1], slot: 'pack' }, heal('A pallet by the stove', 10, 10, { once: true }), hire('A boy to carry the light', 'torchbearer', 'The Torchbearer', 14)],
    wants: 'He buys ore: the seam’s pay could be taken here before the way out, for less than its weight.' },
  { id: 'lamp-seller', name: 'The Lamp-Seller', who: null, line: 'Light, and felt to wrap your boots in. Down here both are the same mercy.',
    offers: [lamp('A lamp and oil'), { ware: 'gear', tier: [0, 1], slot: 'feet' }, { ware: 'card', tier: [0, 1] }, hire('A boy to carry the light', 'torchbearer', 'The Torchbearer', 14)],
    wants: 'Felt to wrap your boots in: 1 Wake taken off the catacomb’s count, never below 0. [["var", "wake", -1]] would do it if the law held the floor.' },
  { id: 'martyrs-vault', name: 'The Martyrs’ Vault', who: null, line: 'A relic behind a grille, kissed smooth. The lamp over it has never been let go out.',
    offers: [{ label: 'Touch the relic', text: '**Nerve** up to your maximum', price: 8, fx: [['nerve', 9]], once: true },
      { label: 'Keep the hour', text: 'Maximum **Nerve** [+1]\n**Nerve** [+1]', price: 30, fx: [['nerveMax', 1]], once: true },
      heal('Oil from the lamp', 8, 8), lift('Leave the fear here', 'dread', 'Dread', 8)],
    wants: 'A Litany learned: an offer of three Litany cards. The cards offer can ask for a type or a school, not a keyword.' },
  { id: 'bone-sorter', name: 'The Bone-Sorter', who: null, line: 'An old lay brother with a ledger of who lies where. He has a shelf for anything.',
    offers: [remove('A card shelved', 15), remove('Another, on the shelf below', 22),
      { label: 'A burden laid with the bones', text: 'Removes 1 **Burden** of your choice from your deck', price: 18, need: { burden: 'any' }, fx: [['remove', { n: 1, burden: 'only' }]], once: true }] },
]);

// ---------------------------------------------------------------------------------------------------------------- where they stand
// Every service location of the twelve places, by its name in design/world/places.js.
const PLACE_SERVICES = {
  'market-town':     { 'The Stalls': 'stalls', 'The Leech’s Door': 'leech', 'The Fencing-Master’s Yard': 'trainer' },
  'pilgrim-road':    { 'The First Cross': 'shrine', 'The Hospice': 'hospice', 'The Station of the Stone': 'station-of-the-stone' },
  'old-road':        { 'The Waystation': 'waystation', 'The Tinker': 'tinker' },
  'fallen-hall':     { 'The Chapel of the House': 'house-chapel', 'The Buttery': 'rest' },
  'standing-stones': { 'The Sighting Stone': 'sighting-stone', 'The Keeper of the Ring': 'keeper-of-the-ring' },
  'heath':           { 'The Shepherd’s Fold': 'rest', 'The Tinkers’ Fire': 'tinker', 'The Dew Pond': 'dew-pond' },
  'ferry':           { 'The Landing Stage': 'landing-stage', 'The Ferryman’s Chest': 'ferrymans-chest', 'The Lantern at the Prow': 'prow-lantern' },
  'ice-road':        { 'The Fishing Holes': 'rest', 'The Sledge Camp': 'sledge-camp', 'The Charcoal Sled': 'charcoal-sled' },
  'garrison':        { 'The Quartermaster': 'armourer', 'The Muster Field': 'muster-field', 'The Farrier': 'farrier' },
  'battlefield':     { 'The Surgeon’s Wagon': 'surgeons-wagon', 'The Camp-Followers’ Fire': 'sutler' },
  'mine':            { 'The Tally-Man’s Hut': 'tally-man', 'The Adit Shrine': 'shrine', 'The Smelting Hearth': 'smith' },
  'catacomb':        { 'The Lamp-Seller': 'lamp-seller', 'The Martyrs’ Vault': 'martyrs-vault', 'The Bone-Sorter': 'bone-sorter' },
};

// ---------------------------------------------------------------------------------------------------------------- the going rates
// card: the price of a card ware by its tier, common to mythic. heal: coin for a point of Health. mend: a Wound. remove and upgrade: one card.
// A second removal at the same service costs more (see the Bone-Sorter); the language has no price that rises by itself.
const PRICES = { card: [12, 20, 34, 60, 99], heal: 1, mend: 14, remove: 15, upgrade: 20 };

// ---------------------------------------------------------------------------------------------------------------- the second company
// Followers and gear of the second round (design/world/more-company.md). One entry a line. They are added to the lists above, so no line above is changed.
// What a thing does outside a fight is run by the section “the company” of run.js, which reads these fields:
//   kit       also: camp (Health more each night in camp), days (a way over land of 2 days or more takes so many fewer), rough (the same, on a path, a ford or a pass), swift (every way takes 1 day),
//             price (every price at a service, in 100), gearPrice (the price of a piece of gear, in 100), room (followers more), named (coin when your Favour with a realm rises),
//             hold (a broken enemy's chance to get away is so much lower, in 100), spoils (coin for every fight won), lure (risk of an attack each night in camp, in 100), noToll, noDread, noCamp, doors (what is behind a door is shown)
//   when      { followers: n } or { burden: id }, with the kit that holds only then
//   terms, lordTerms   fight terms on every fight, and on a fight against the lord of a land. Numbers are added to what the fight has
//   sorts     { shrine: -50 }: the prices of one sort of service, in 100.   refuses: [sorts of service that sell you nothing]
//   wage      { every, coin, sold, what }: after every so many fights you win, pay or the follower leaves (`sold`: you get so much coin when it does)
//   low       { at, coin }: leaves if a fight ends with your Health at so much or less, and takes so much coin
//   leaves    ['yield', 'guilt']: what makes a follower leave (`takes`: with so much coin).   lost: the same, for a piece of gear
//   shuns     [followers]: they do not travel together: when one joins, the other leaves.   drives: [followers] who never stay beside this one.   stays: nothing makes it leave
//   grows     { by: 'lord' | 'won' | 'towns', n }: the deed after which its card is upgraded
//   of        the enemy that leaves this thing when it is slain as the lord of a land.   unique: no shop and no draw holds it
//   Each of the rest belongs to the one rule of its name in run.js: slot, town, night, buys, work, mends, sings, loan, takesIn, favour, payout, noWages, eats, gifts, interest, bread, decoy, spent, wet.
const add = (list, kind, more) => { const o = byId(kind, more); for (const id in o) { if (list[id]) throw new Error(kind + ' twice: ' + id); list[id] = o[id]; } };
add(CARDS, 'Card', [
  card({ id: 'f-quick-fingers', name: 'Quick Fingers', type: 'companion', cost: 0, tier: 0, art: null, text: '**Once in a fight**. Gain [3] coin and draw [1] card.', fx: [['coin', 3], ['draw', 1]], traits: ['once'], up: { text: '**Once in a fight**. Gain [5] coin and draw [1] card.', fx: [['coin', 5], ['draw', 1]] } }),
  card({ id: 'f-say-the-words', name: 'Say the Words', type: 'companion', cost: 1, tier: 0, art: null, text: '**Once in a fight**. Gain {c8} Guard and [1] Nerve.', fx: [['guard', 8], ['nerve', 1]], traits: ['once'], up: { text: '**Once in a fight**. Gain {c11} Guard and [1] Nerve.', fx: [['guard', 11], ['nerve', 1]] } }),
  card({ id: 'f-last-orders', name: 'Last Orders', type: 'companion', cost: 1, tier: 0, art: null, text: 'Deal {c4}. The enemy is **Weakened** this round.', fx: [['hit', 4], ['weak', 1]], up: { text: 'Deal {c7}. The enemy is **Weakened** this round.', fx: [['hit', 7], ['weak', 1]] } }),
  card({ id: 'f-the-psalter', name: 'The Psalter', type: 'companion', cost: 0, tier: 0, art: null, text: 'Gain {c3} Guard. You see the cards the enemy will play next round. Those cards are **Known**.', fx: [['guard', 3], ['look', 1]], up: { text: 'Gain {c5} Guard. You see the cards the enemy will play next round. Those cards are **Known**.', fx: [['guard', 5], ['look', 1]] } }),
  card({ id: 'f-go-for-the-eyes', name: 'Go for the Eyes', type: 'companion', cost: 0, tier: 0, art: null, text: 'The enemy deals [4] less damage this round.', fx: [['cut', 4]], up: { text: 'The enemy deals [6] less damage this round.', fx: [['cut', 6]] } }),
  card({ id: 'f-from-the-trees', name: 'From the Trees', type: 'companion', cost: 1, tier: 1, art: null, text: 'Deal {c6}. The enemy gains [3] **Bleed**.', fx: [['hit', 6], ['bleed', 3]], up: { text: 'Deal {c8}. The enemy gains [4] **Bleed**.', fx: [['hit', 8], ['bleed', 4]] } }),
  card({ id: 'f-something-in-the-pack', name: 'Something in the Pack', type: 'companion', cost: 0, tier: 1, art: null, text: '**Once in a fight**. Draw [2] cards.', fx: [['draw', 2]], traits: ['once'], up: { text: '**Once in a fight**. Draw [3] cards.', fx: [['draw', 3]] } }),
  card({ id: 'f-old-drill', name: 'Old Drill', type: 'companion', cost: 1, tier: 1, art: null, text: 'Deal {c6} and gain {c6} Guard.', fx: [['hit', 6], ['guard', 6]], up: { text: 'Deal {c8} and gain {c8} Guard.', fx: [['hit', 8], ['guard', 8]] } }),
  card({ id: 'f-the-lancet', name: 'The Lancet', type: 'companion', cost: 1, tier: 1, art: null, text: 'The enemy gains [4] **Bleed**. Heal {c2} Health.', fx: [['bleed', 4], ['heal', 2]], up: { text: 'The enemy gains [5] **Bleed**. Heal {c3} Health.', fx: [['bleed', 5], ['heal', 3]] } }),
  card({ id: 'f-a-verse-about-you', name: 'A Verse About You', type: 'companion', cost: 1, tier: 1, art: null, text: '**Once in a fight**. The enemy gains {f6} **Fear**. Gain [1] Nerve.', fx: [['fear', 6], ['nerve', 1]], traits: ['once'], up: { text: '**Once in a fight**. The enemy gains {f9} **Fear**. Gain [1] Nerve.', fx: [['fear', 9], ['nerve', 1]] } }),
  card({ id: 'f-what-is-owed', name: 'What Is Owed', type: 'companion', cost: 1, tier: 1, art: null, text: 'Deal {c8}, and [1] more for each **Burden** in your deck (up to [6] more).', fx: [['hit', [8, 'burdens', 1, 6]]], up: { text: 'Deal {c9}, and [2] more for each **Burden** in your deck (up to [8] more).', fx: [['hit', [9, 'burdens', 2, 8]]] } }),
  card({ id: 'f-lance-couched', name: 'Lance Couched', type: 'companion', cost: 2, tier: 2, art: null, text: 'Deal {c16}. In the first round of a fight, deal {c24} instead.', fx: [['if', 'firstRound', [['hit', 24]], [['hit', 16]]]], up: { text: 'Deal {c20}. In the first round of a fight, deal {c28} instead.', fx: [['if', 'firstRound', [['hit', 28]], [['hit', 20]]]] } }),
  card({ id: 'f-under-the-hooves', name: 'Under the Hooves', type: 'companion', cost: 1, tier: 2, art: null, text: 'Deal {c8}. The enemy gains {f4} **Fear**.', fx: [['hit', 8], ['fear', 4]], up: { text: 'Deal {c10}. The enemy gains {f5} **Fear**.', fx: [['hit', 10], ['fear', 5]] } }),
  card({ id: 'f-the-quiet-knife', name: 'The Quiet Knife', type: 'companion', cost: 1, tier: 2, art: null, text: 'Deal {c9}. This attack ignores Guard and **Armour**.', fx: [['hit', 9, { pierce: true, through: true }]], up: { text: 'Deal {c12}. This attack ignores Guard and **Armour**.', fx: [['hit', 12, { pierce: true, through: true }]] } }),
  card({ id: 'f-her-rule', name: 'Her Rule', type: 'companion', cost: 1, tier: 3, art: null, text: 'Gain {c10} Guard. [1] Wound, [1] Guilt and [1] Dread in your hand are set aside until the fight ends. Draw [1] card.', fx: [['guard', 10], ['toss', 'wound'], ['toss', 'guilt'], ['toss', 'dread'], ['draw', 1]], up: { text: 'Gain {c13} Guard. [1] Wound, [1] Guilt and [1] Dread in your hand are set aside until the fight ends. Draw [1] card.', fx: [['guard', 13], ['toss', 'wound'], ['toss', 'guilt'], ['toss', 'dread'], ['draw', 1]] } }),
  card({ id: 'f-the-pale-horse', name: 'The Pale Horse', type: 'companion', cost: 2, tier: 4, art: null, text: '**Once in a fight**. The enemy is **Stalled** this round and gains {f10} **Fear**.', fx: [['stall'], ['fear', 10]], traits: ['once'], up: { text: '**Once in a fight**. The enemy is **Stalled** this round and gains {f14} **Fear**.', fx: [['stall'], ['fear', 14]] } }),
  card({ id: 'g-the-sword-remembers', name: 'The Sword Remembers', type: 'attack', cost: 1, tier: 2, art: null, text: 'Deal {a7}, and [2] more for each **Oath** card in your deck (up to [10] more).', fx: [['hit', [7, 'oaths', 2, 10]]], up: { text: 'Deal {a9}, and [2] more for each **Oath** card in your deck (up to [12] more).', fx: [['hit', [9, 'oaths', 2, 12]]] } }),
  card({ id: 'g-no-second-stroke', name: 'No Second Stroke', type: 'attack', cost: 2, tier: 3, art: null, text: 'Deal {a14}. If the enemy does not attack this round, deal {a30} instead.', fx: [['if', 'foeIdle', [['hit', 30]], [['hit', 14]]]], up: { text: 'Deal {a16}. If the enemy does not attack this round, deal {a34} instead.', fx: [['if', 'foeIdle', [['hit', 34]], [['hit', 16]]]] } }),
  card({ id: 'g-the-answer', name: 'The Answer', type: 'attack', cost: 1, tier: 4, art: null, text: '**Held**. Deal {a8}. If you lost Health last round, deal {a8} [3] times instead.', fx: [['if', 'lostLast', [['hit', 8, { times: 3 }]], [['hit', 8]]]], traits: ['held'], up: { text: '**Held**. Deal {a10}. If you lost Health last round, deal {a10} [3] times instead.', fx: [['if', 'lostLast', [['hit', 10, { times: 3 }]], [['hit', 10]]]] } }),
  card({ id: 'g-the-quiet-thrust', name: 'The Quiet Thrust', type: 'attack', cost: 0, tier: 2, art: null, text: '**Once in a fight**. Deal {a7}. This attack ignores Guard and **Armour**.', fx: [['hit', 7, { pierce: true, through: true }]], traits: ['once'], up: { text: '**Once in a fight**. Deal {a10}. This attack ignores Guard and **Armour**.', fx: [['hit', 10, { pierce: true, through: true }]] } }),
  card({ id: 'g-throw-the-net', name: 'Throw the Net', type: 'trick', cost: 1, tier: 2, art: null, text: '**Once in a fight**. The enemy loses all Guard and is **Stalled** this round.', fx: [['breakGuard'], ['stall']], traits: ['once'], up: { text: '**Once in a fight**. The enemy loses all Guard and is **Stalled** this round. Draw [1] card.', fx: [['breakGuard'], ['stall'], ['draw', 1]] } }),
  card({ id: 'g-the-eleventh-finger', name: 'The Eleventh Finger', type: 'guard', cost: 1, tier: 1, art: null, text: 'Gain {g6} Guard. **Litany** [3].', fx: [['guard', [6, 'litany', 3]]], traits: ['litany'], up: { text: 'Gain {g8} Guard. **Litany** [3].', fx: [['guard', [8, 'litany', 3]]] } }),
  card({ id: 'g-borrowed-time', name: 'Borrowed Time', type: 'trick', cost: 0, tier: 3, art: null, text: '**Held**. This round, if you would die, you stay at [1] Health instead. A Debt is added to your deck for the rest of the run.', fx: [['turn', 'spared'], ['burden', 'debt', true]], traits: ['held'], up: { text: '**Held**. Gain {g6} Guard. This round, if you would die, you stay at [1] Health instead. A Debt is added to your deck for the rest of the run.', fx: [['guard', 6], ['turn', 'spared'], ['burden', 'debt', true]] } }),
  card({ id: 'g-hemlock', name: 'Hemlock', type: 'curse', cost: 0, tier: 1, art: null, text: '**Once in a fight**. The enemy gains {h9} **Hex**. When the fight ends, the Hemlock Vial is gone.', fx: [['hex', 9]], traits: ['once'], up: { text: '**Once in a fight**. The enemy gains {h12} **Hex**. When the fight ends, the Hemlock Vial is gone.', fx: [['hex', 12]] } }),
]);
add(GEAR, 'Gear', [
  { id: 'bailiffs-tipstaff', name: 'Bailiff’s Tipstaff', slot: 'hand', tier: 1, price: 24, art: 'cudgel', from: 'bailiffs-tipstaff', line: 'The crown on the end is brass. It still counts.', text: '_Every enemy that can break:_ its **breaking point** is [4] **Health** higher, so it breaks sooner\nDamage of each of your **attacks** [-1]', kit: { atk: -1 }, terms: { breakMore: 4 } },
  { id: 'sword-of-the-order', name: 'Sword of the Order', slot: 'hand', tier: 2, price: 46, art: 'arming-sword', from: 'sword-of-the-order', line: 'The Vigil ended at Hoar Field. The sword has not been told.', text: 'Adds **The Sword Remembers** to your deck\n_If **Guilt** is added to your deck:_ the sword breaks and is gone', card: 'g-the-sword-remembers', lost: ['guilt'] },
  { id: 'the-headsmans-axe', name: 'The Headsman’s Axe', slot: 'hand', tier: 3, price: null, art: 'great-axe', from: 'headsmans-axe', line: 'The Headsman of Dorvel’s. It was never meant for anyone who could move.', text: 'Adds **No Second Stroke** to your deck\n**Guard** from each of your cards that gives Guard [-2]', kit: { grd: -2 }, card: 'g-no-second-stroke' },
  { id: 'even-hand', name: 'Even-Hand', slot: 'hand', tier: 4, price: null, art: 'greatsword', from: 'even-hand', unique: true, of: 'revenant-knight', line: 'Swithun the Justiciar’s sword. It has never struck first, and never failed to answer.', text: 'Adds **The Answer** to your deck\nDamage of each of your **attacks** [+3]\n**Guard** at the start of every round [+4]\n_First round of every fight:_ **Effort** [-2]', kit: { atk: 3, ward: 4, first: -2 }, card: 'g-the-answer' },
  { id: 'lepers-clapper', name: 'Leper’s Clapper', slot: 'off', tier: 1, price: 22, art: 'bell', from: 'lepers-clapper', line: 'Three boards on a cord. The road empties ahead of it.', text: 'You pay no toll at a crossing\n**Camp** risk each night [-10!]%\nEvery price at a service [+25!]%', kit: { noToll: 1, watch: 10, price: 25 } },
  { id: 'wisp-jar', name: 'Wisp-Jar', slot: 'off', tier: 2, price: 46, art: 'lantern', from: 'wisp-jar', line: 'The light in it was going somewhere when it was caught.', text: 'You carry a light\n_At the start of every fight:_ you see the cards the enemy will play in rounds 1 to 3\nMaximum **Nerve** [-1]', kit: { light: 1, nerve: -1 }, terms: { foresee: 3 } },
  { id: 'regicides-dirk', name: 'Regicide’s Dirk', slot: 'off', tier: 2, price: 44, art: 'dagger', from: 'regicides-dirk', line: 'It has only ever been used once. Once was a great deal.', text: 'Adds **The Quiet Thrust** to your deck\n_In a fight against the lord of a land:_ the enemy starts with [8] **Hex**\nYou cannot **yield**', card: 'g-the-quiet-thrust', terms: { noYield: true }, lordTerms: { hex: 8 } },
  { id: 'fowlers-net', name: 'Fowler’s Net', slot: 'off', tier: 2, price: 42, art: 'rope-and-irons', from: null, line: 'Made for geese. Geese are stronger than they look.', text: 'Adds **Throw the Net** to your deck', card: 'g-throw-the-net' },
  { id: 'the-raven-banner', name: 'The Raven Banner', slot: 'off', tier: 3, price: null, art: null, from: null, line: 'Lost with Earl Hargund at Sable Lea. The march would give a great deal to have it back, and has nothing to give.', text: '_With 2 followers or more:_ numbers on your **Companion** cards [+3]\n> **Guard** at the start of every round [+2]\n_If you **yield**:_ the banner is taken from you', when: { followers: 2, kit: { comp: 3, ward: 2 } }, lost: ['yield'] },
  { id: 'travellers-cloak', name: 'Traveller’s Cloak', slot: 'body', tier: 0, price: 11, art: 'cloak', from: 'travellers-cloak', line: 'Wool, grease, and the smell of every inn since.', text: '_Each night in camp:_ **Health** [+2] more', kit: { camp: 2 } },
  { id: 'pilgrims-weeds', name: 'Pilgrim’s Weeds', slot: 'body', tier: 0, price: 10, art: 'cloak', from: 'pilgrims-weeds', line: 'Grey wool and a tin shell. Stops nothing but questions.', text: 'You pay no toll at a crossing\n_At a shrine:_ every price [-25!]%', kit: { noToll: 1 }, sorts: { shrine: -25 } },
  { id: 'winding-sheet', name: 'Winding Sheet', slot: 'body', tier: 2, price: 42, art: 'cloak', from: 'winding-sheet', line: 'It was cut for somebody. They may want it back.', text: '**Guard** at the start of every round [+3]\n_Outside a fight:_ no **Dread** is added to your deck\n_At a healer:_ nothing is sold to you', kit: { ward: 3, noDread: 1 }, refuses: ['healer'] },
  { id: 'drowned-mans-mail', name: 'Drowned Man’s Mail', slot: 'body', tier: 2, price: 44, art: 'mail-shirt', from: 'drowned-mans-mail', line: 'It has never dried. It will not start now.', text: '**Guard** at the start of every round [+5]\n_Each time you travel over a ford, a ferry or a bridge:_ Fen-Water in your deck [+1!]', kit: { ward: 5 }, wet: ['ford', 'ferry', 'bridge'] },
  { id: 'aldhelms-shirt', name: 'Thelan’s Shirt', slot: 'body', tier: 3, price: null, art: 'gambeson', from: null, unique: true, of: 'flayedprior', line: 'The Flayed Prior of Grim Priory wore it on his bare back, straight after the whip.', text: '_Each fight you begin with a **Wound** in your deck:_ damage of each of your **attacks** [+3]\nMaximum **Nerve** [+1]\n**Maximum Health** [-5]', kit: { nerve: 1, max: -5 }, when: { burden: 'wound', kit: { atk: 3 } } },
  { id: 'fen-pattens', name: 'Fen Pattens', slot: 'feet', tier: 0, price: 10, art: 'boots', from: 'fen-pattens', line: 'Boards strapped under the foot. Graceless, and dry.', text: 'A path, a ford or a pass of 2 days or more takes [1] day fewer', kit: { rough: 1 } },
  { id: 'gilt-spurs', name: 'Gilt Spurs', slot: 'feet', tier: 1, price: 24, art: 'boots', from: 'gilt-spurs', line: 'Knighthood, by the pair, from a man who asked no questions.', text: 'The chance of a broken enemy to **get away** [-10]%\nEvery price at a service [+10!]%', kit: { price: 10, hold: 10 } },
  { id: 'the-restless-boots', name: 'The Restless Boots', slot: 'feet', tier: 3, price: null, art: 'boots', from: 'the-restless-boots', line: 'Cut from the last man of the Black Pilgrimage, on the Way of Ashes. He was still walking.', text: 'Every way takes [1] day\n_First round of every fight:_ **Effort** [+1]\nYou cannot make camp', kit: { swift: 1, first: 1, noCamp: 1 } },
  { id: 'brass-signet', name: 'Brass Signet', slot: 'charm', tier: 0, price: 12, art: 'signet-ring', from: 'brass-signet', line: 'Some merchant’s. It still gets you served ahead of the queue.', text: 'Every price at a service [-10!]%', kit: { price: -10 } },
  { id: 'saints-finger', name: 'Saint’s Finger', slot: 'charm', tier: 1, price: 22, art: 'finger-bone', from: 'saints-finger', line: 'There are eleven of Saint Velian’s fingers in the See alone. All genuine.', text: 'Adds **The Eleventh Finger** to your deck\n_At a shrine:_ every price [-25!]%', card: 'g-the-eleventh-finger', sorts: { shrine: -25 } },
  { id: 'straw-crown', name: 'Straw Crown', slot: 'charm', tier: 2, price: 44, art: 'crown', from: 'straw-crown', line: 'The harvest king wears it for a day. Then the harvest is brought in.', text: 'You can lead [1] more **follower**\n_In a fight against the lord of a land:_ damage of each of the enemy’s **attacks** [+1!]\n> **Health** of the enemy [+10!]', kit: { room: 1 }, lordTerms: { extraHit: 1, extraBody: 10 } },
  { id: 'torc-of-the-ring-giver', name: 'Torc of the Ring-Giver', slot: 'charm', tier: 3, price: null, art: 'torc', from: 'torc-of-the-ring-giver', unique: true, of: 'jarl', line: 'Jarl Thrand gave rings while he had them. This is what he kept for himself.', text: 'You can lead [1] more **follower**\nNumbers on your **Companion** cards [+1]\n_After every 3rd fight you win:_ **Coin** [-2] for each follower with you', kit: { room: 1, comp: 1 }, gifts: { every: 3, coin: 2 } },
  { id: 'the-lenders-coin', name: 'The Lender’s Coin', slot: 'charm', tier: 3, price: null, art: 'amulet', from: null, unique: true, line: 'From the mound at Chalk Barrow. The debt does not end when the borrower does.', text: 'Adds **Borrowed Time** to your deck', card: 'g-borrowed-time' },
  { id: 'the-high-crown', name: 'The High Crown', slot: 'charm', tier: 4, price: null, art: 'crown', from: null, unique: true, of: 'hollowking', line: 'Ormund’s. Two kings have gone to war for the chair it goes with. Neither has sent a carpenter.', text: 'You can lead [1] more **follower**\nNumbers on your **Companion** cards [+2]\nMaximum **Nerve** [+1]\n_In a fight against the lord of a land:_ damage of each of the enemy’s **attacks** [+2!]\n> **Health** of the enemy [+15!]\n_If you **yield**:_ the crown is taken from you', kit: { room: 1, comp: 2, nerve: 1 }, lordTerms: { extraHit: 2, extraBody: 15 }, lost: ['yield'] },
  { id: 'travel-bread', name: 'Travel Bread', slot: 'pack', tier: 0, price: 8, art: null, from: 'travel-bread', line: 'Twice baked. You could shoe a horse with it.', text: '_When a fight ends with your **Health** at [8] or less:_ **Health** [+10]\n> Then the bread is gone', bread: { at: 8, heal: 10 } },
  { id: 'decoy-purse', name: 'Decoy Purse', slot: 'pack', tier: 0, price: 8, art: 'purse', from: 'decoy-purse', line: 'Eight coppers, a lead slug, and a prayer.', text: '_When you **yield**:_ the enemy takes [8] **coin** at most\n> If that saved you coin, the purse is gone', decoy: { coin: 8, gone: true } },
  { id: 'hemlock-vial', name: 'Hemlock Vial', slot: 'pack', tier: 1, price: 20, art: 'poison', from: 'hemlock-vial', line: 'Looks like parsley. That is most of its history.', text: 'Adds **Hemlock** to your deck\n> After a fight in which you played it, the vial is gone', card: 'g-hemlock', spent: 'g-hemlock' },
  { id: 'couriers-satchel', name: 'Courier’s Satchel', slot: 'pack', tier: 1, price: 22, art: 'forged-seal', from: null, line: 'Oiled leather, and a seal nobody has dared to break yet.', text: '_When your **Favour** with a realm rises:_ **Coin** [+8]', kit: { named: 8 } },
  { id: 'road-book', name: 'Road-Book', slot: 'pack', tier: 2, price: 42, art: 'chained-book', from: null, line: 'The straight roads are older than the Church. Somebody drew them before anybody counted years.', text: 'You know the kind of every site within [3] moves of you' },
  { id: 'strongbox', name: 'Strongbox', slot: 'pack', tier: 2, price: 40, art: 'reliquary', from: null, line: 'Iron-bound, and it rattles. Everybody within a mile knows that sound.', text: '_When you **yield**:_ the enemy takes no **coin**\nRisk of an attack each night in camp [+5!]%', kit: { lure: 5 }, decoy: { coin: 0 } },
  { id: 'the-red-ledger', name: 'The Red Ledger', slot: 'pack', tier: 3, price: null, art: 'deed', from: null, unique: true, of: 'creditor', line: 'Every loan of the war is in it. Valosse would like it back before anybody reads the last page.', text: '_The first time you enter a village, a town or a city:_ **Coin** [+10]\n_After every 3rd fight you win:_ **Debt** in your deck [+1!]', town: { coin: 10 }, interest: { every: 3, debt: 1 } },
]);
add(FOLLOWERS, 'Follower', [
  { id: 'pack-mule', name: 'The Pack Mule', tier: 0, who: null, from: null, line: 'It has carried three masters to market and one to the churchyard, at the same pace.', text: 'Carries [1] more piece of gear of the Pack slot\n> _When you take a new piece for the Pack slot:_ the piece in your Pack slot goes to the Mule, and the piece the Mule carried is left behind\n_If a fight ends with your **Health** at [5] or less:_ the Mule leaves you with the piece it carries', slot: 'pack2', low: { at: 5 } },
  { id: 'gutter-boy', name: 'The Gutter Boy', tier: 0, who: 'cutpurse', from: 'gutter-boy', card: 'f-quick-fingers', line: 'Nine years old, or fourteen. He has never been asked.', text: 'Adds **Quick Fingers** to your deck\n_The first time you enter a village, a town or a city:_ **Coin** [+3]\n> You are told the kind of [2] more unknown sites\n_After the 4th such place you enter with him:_ **Quick Fingers** is upgraded\n_If you **yield**:_ he leaves you and takes [5] **coin**', town: { coin: 3, sites: 2 }, grows: { by: 'towns', n: 4 }, leaves: ['yield'], takes: 5 },
  { id: 'sexton', name: 'The Sexton', tier: 0, who: null, from: 'sexton', card: 'f-say-the-words', line: 'He knows where everyone is. It is a small parish, underneath.', text: 'Adds **Say the Words** to your deck\n_Each night in camp:_ **Dread** or **Doubt** in your deck [-1!]\n_If **Guilt** is added to your deck:_ he leaves you', night: { mend: ['dread', 'doubt'] }, leaves: ['guilt'] },
  { id: 'alewife', name: 'The Alewife', tier: 0, who: null, from: 'alewife', card: 'f-last-orders', line: 'She has thrown out bigger men than you, and she watered their beer first.', text: 'Adds **Last Orders** to your deck\n_Each night in camp:_ **Health** [+3] more\n_Every fight you win:_ **Coin** [-2]', kit: { camp: 3, spoils: -2 } },
  { id: 'runaway-novice', name: 'The Runaway Novice', tier: 0, who: null, from: 'runaway-novice', card: 'f-the-psalter', line: 'She left the abbey over the wall. She kept the psalter.', text: 'Adds **The Psalter** to your deck\nYou see what is behind every door before you open it\n_At a shrine:_ nothing is sold to you', kit: { doors: 1 }, refuses: ['shrine'] },
  { id: 'raven', name: 'The Raven', tier: 0, who: null, from: null, card: 'f-go-for-the-eyes', line: 'It followed an army for the food and stayed for the conversation.', text: 'Adds **Go for the Eyes** to your deck\nYou know the kind of every site within [2] moves of you' },
  { id: 'poachers-daughter', name: 'The Poacher’s Daughter', tier: 1, who: null, from: 'poachers-daughter', card: 'f-from-the-trees', line: 'She can put an arrow through a wedding ring. She was asked not to.', text: 'Adds **From the Trees** to your deck\nA path, a ford or a pass of 2 days or more takes [1] day fewer\n_After you win 6 fights with her:_ **From the Trees** is upgraded', kit: { rough: 1 }, grows: { by: 'won', n: 6 } },
  { id: 'pedlar', name: 'The Pedlar', tier: 1, who: null, from: 'pedlar', card: 'f-something-in-the-pack', line: 'Ribbons, needles, and a saint’s tooth, if you are the sort who asks.', text: 'Adds **Something in the Pack** to your deck\n_When you take a piece of gear in place of another:_ he pays you half the price of the old piece\nThe price of every piece of gear [-20!]%', kit: { gearPrice: -20 }, buys: 50 },
  { id: 'journeyman-smith', name: 'The Journeyman Smith', tier: 1, who: 'smith', from: 'journeyman-smith', line: 'Three years on the road before the guild calls him master. This is the third.', text: '_After every 3rd fight you win:_ you may pay [4] **coin** to **Upgrade** 1 card of your choice\n_After 4 such upgrades:_ he leaves you, and you may take 1 of 2 pieces of gear for the Hand slot', work: { every: 3, coin: 4, times: 4, gears: { n: 2, tier: [1, 2], slot: 'hand', title: 'What the journeyman made' } } },
  { id: 'straggler', name: 'The Straggler', tier: 1, who: 'deserter', from: 'deserter', card: 'f-old-drill', line: 'He fell behind his company on purpose. He says the company fell behind first.', text: 'Adds **Old Drill** to your deck\n_If a fight ends with your **Health** at [8] or less:_ he leaves you and takes [10] **coin**', low: { at: 8, coin: 10 } },
  { id: 'plague-doctor', name: 'The Plague Doctor', tier: 1, who: 'plague-doctor', from: 'plague-doctor', card: 'f-the-lancet', line: 'The beak is stuffed with herbs. So, he believes, is the problem.', text: 'Adds **The Lancet** to your deck\n_Every fight you win:_ **Wound** in your deck [-1!]\n_After every 3rd fight you win:_ pay a wage of [4] **coin**, or he leaves you', mends: 'wound', wage: { every: 3, coin: 4 } },
  { id: 'gleeman', name: 'The Gleeman', tier: 1, who: null, from: 'gleeman', card: 'f-a-verse-about-you', line: 'He is making a song about you. You were not consulted on the tune.', text: 'Adds **A Verse About You** to your deck\n_When your **Favour** with a realm rises:_ **Coin** [+8]\n> **Nerve** [+1]\n_If you **yield**:_ Shame in your deck [+1!]', kit: { named: 8 }, sings: { nerve: 1, shame: 1 } },
  { id: 'moneylenders-bruiser', name: 'The Moneylender’s Bruiser', tier: 1, who: 'bruiser', from: 'moneylenders-bruiser', card: 'f-what-is-owed', line: 'He is here to see that nothing happens to you. Until it is paid.', text: 'Adds **What Is Owed** to your deck\n_When he joins you:_ **Coin** [+30]\n> **Debt** in your deck [+2!]\n_After a fight, with no **Debt** in your deck:_ he leaves you', loan: { coin: 30, debt: 2 } },
  { id: 'poor-knight', name: 'The Poor Knight', tier: 2, who: 'hedge-knight', from: 'hedge-knight', card: 'f-lance-couched', line: 'No land, one horse, and a name he insists on in full.', text: 'Adds **Lance Couched** to your deck\n_After you beat the lord of a land with him:_ **Lance Couched** is upgraded\n_If you **yield**, or if **Guilt** is added to your deck:_ he leaves you', leaves: ['yield', 'guilt'], grows: { by: 'lord' } },
  { id: 'destrier', name: 'The Destrier', tier: 2, who: null, from: null, card: 'f-under-the-hooves', line: 'Bred to run at spears. Nobody has asked what it thinks of that.', text: 'Adds **Under the Hooves** to your deck\nEvery way over land of 2 days or more takes [1] day fewer\n_After every 3rd fight you win:_ pay [3] **coin** for fodder, or it is sold for [10] **coin**\nDoes not travel with The Pack Mule', kit: { days: 1 }, wage: { every: 3, coin: 3, sold: 10, what: 'fodder' }, shuns: ['pack-mule'] },
  { id: 'cunning-woman', name: 'The Cunning Woman', tier: 2, who: 'bog-witch', from: 'bog-witch', line: 'She came out of the fen for you. She has not said why.', text: 'The enemy starts every fight with [4] **Hex**\nMaximum **Nerve** [-1]\n_At a shrine:_ nothing is sold to you\nDoes not travel with The Pilgrim, The Hedge-Priest or The Abbess of Saint Hild’s', kit: { nerve: -1 }, terms: { hex: 4 }, refuses: ['shrine'], shuns: ['pilgrim', 'hedge-priest', 'abbess-of-saint-hilds'] },
  { id: 'catchpole', name: 'The Catchpole', tier: 2, who: 'gaoler', from: null, line: 'Paid on delivery. He has never asked what happens after delivery.', text: '_Every enemy that can break:_ its **breaking point** is [4] **Health** higher, so it breaks sooner\nThe chance of a broken enemy to **get away** [-15]%\n_After every 3rd fight you win:_ pay a wage of [5] **coin**, or he leaves you\n_When he joins you:_ The Straggler leaves you, and you get [12] **coin**', kit: { hold: 15 }, terms: { breakMore: 4 }, wage: { every: 3, coin: 5 }, takesIn: { who: 'straggler', coin: 12 } },
  { id: 'quiet-woman', name: 'The Quiet Woman', tier: 2, who: 'assassin', from: 'assassin', card: 'f-the-quiet-knife', line: 'You hired her in a crowd and could not afterwards describe her.', text: 'Adds **The Quiet Knife** to your deck\n_In a fight against the lord of a land:_ the enemy starts with [8] **Hex** and plays no card in round 1\n_After every 3rd fight you win:_ pay a wage of [8] **coin**, or she leaves you', lordTerms: { hex: 8, idle: 1 }, wage: { every: 3, coin: 8 } },
  { id: 'hostage', name: 'The Hostage', tier: 2, who: null, from: null, line: 'Somebody’s second son, in good boots. His house pays on delivery, and the realm knows who has him.', text: '_When he joins you:_ your **Favour** with the realm you stand in falls by 1\n_In a fight against the lord of a land:_ the enemy plays no card in round 1\n_After you beat the lord of a land with him:_ **Coin** [+45], and he leaves you\n_If you **yield**:_ he leaves you', favour: -1, lordTerms: { idle: 1 }, payout: 45, leaves: ['yield'] },
  { id: 'abbess-of-saint-hilds', name: 'The Abbess of Saint Hild’s', tier: 3, who: 'abbess', from: 'abbess-in-exile', card: 'f-her-rule', line: 'Her house went down a mine at matins, with the choir in it. She was away that morning.', text: 'Adds **Her Rule** to your deck\nNo follower of yours asks a wage or fodder\n_At a shrine:_ every price [-50!]%\n_If **Guilt** is added to your deck:_ she leaves you\nDoes not travel with The Hedge-Priest or The Cunning Woman', noWages: true, sorts: { shrine: -50 }, leaves: ['guilt'], shuns: ['hedge-priest', 'cunning-woman'] },
  { id: 'hungry-child', name: 'The Hungry Child', tier: 3, who: null, from: 'the-hungry-child', line: 'It was sitting at the gate of Saint Ysmere’s. It has not grown since, or stopped eating.', text: '_After every 3rd fight you win:_ it eats 1 card of your choice from your deck, for the rest of the run\n> A **Burden** may be chosen\n> _With [10] cards or fewer in your deck:_ **Maximum Health** [-2] instead\nIt does not leave you', eats: { every: 3, floor: 10, max: -2 }, stays: true },
  { id: 'pale-horse', name: 'The Pale Horse', tier: 4, who: null, from: null, card: 'f-the-pale-horse', unique: true, of: 'palerider', line: 'It asked nobody the way to Arnbridge. It knew.', text: 'Adds **The Pale Horse** to your deck\nEvery way takes [1] day\n_At a healer or a place of rest:_ nothing is sold to you\nNo other animal stays with you', kit: { swift: 1 }, refuses: ['healer', 'rest'], drives: ['hound', 'hound-keeper', 'pack-mule', 'destrier', 'raven'] },
]);
// where they are hired: one more offer at a service that stands in the game already. The events that bring the others are in data/events.js (COMPANY_2)
const hires = (id, ...offers) => { if (!SERVICES[id]) throw new Error('No service ' + id); SERVICES[id].offers.push(...offers); };
// someOf(k, offer): the offer stands in one of k such places (run.js, coHere). The common services of a town had five offers each: with a hire in every one of them a sheet of six rows was the rule
const someOf = (some, o) => Object.assign(o, { some });
hires('farrier', hire('A mule that has seen worse', 'pack-mule', 'The Pack Mule', 14), hire('A war horse, its rider not coming back', 'destrier', 'The Destrier', 44));
hires('sledge-camp', hire('A mule for the ice', 'pack-mule', 'The Pack Mule', 14));
hires('stalls', someOf(2, hire('A boy who knows the town', 'gutter-boy', 'The Gutter Boy', 8)));
hires('shrine', someOf(3, hire('A sexton with no parish left', 'sexton', 'The Sexton', 12)));
hires('rest', someOf(3, hire('She will keep your pot', 'alewife', 'The Alewife', 12)));
hires('hospice', someOf(2, hire('A novice who wants the road', 'runaway-novice', 'The Runaway Novice', 10)));
hires('dew-pond', hire('A girl who hunts here', 'poachers-daughter', 'The Poacher’s Daughter', 20));
hires('tinker', someOf(2, hire('He walks your way', 'pedlar', 'The Pedlar', 20)));
hires('smith', someOf(3, hire('The journeyman', 'journeyman-smith', 'The Journeyman Smith', 22)));
hires('muster-field', someOf(2, hire('A man who missed the roll', 'straggler', 'The Straggler', 14)), someOf(2, hire('A catchpole between warrants', 'catchpole', 'The Catchpole', 30)));
hires('surgeons-wagon', hire('The doctor with the beak', 'plague-doctor', 'The Plague Doctor', 22));
hires('waystation', hire('A singer for the road', 'gleeman', 'The Gleeman', 18));
hires('landing-stage', hire('A singer waiting for a boat', 'gleeman', 'The Gleeman', 18));
hires('armourer', someOf(2, hire('A knight without a lord', 'poor-knight', 'The Poor Knight', 38)));
hires('sutler', someOf(2, hire('A woman who came with the baggage', 'quiet-woman', 'The Quiet Woman', 40)));
hires('prow-lantern', hire('A woman from the fen', 'cunning-woman', 'The Cunning Woman', 36));
hires('charcoal-sled', hire('The bird that follows the sled', 'raven', 'The Raven', 6));
hires('tally-man', hire('A loan, and a man to mind it', 'moneylenders-bruiser', 'The Moneylender’s Bruiser', 0));
hires('station-of-the-stone', someOf(2, hire('An abbess without a house', 'abbess-of-saint-hilds', 'The Abbess of Saint Hild’s', 55)), { label: 'Grey weeds from the chest', text: 'You get Pilgrim’s Weeds\n> They go into your Worn slot', price: 8, fx: [['gear', 'pilgrims-weeds']], once: true });
hires('sighting-stone', { label: 'A coin from under the hill', text: 'You get The Lender’s Coin\n> It goes into your Charm slot\n**Coin** [+20]\n**Debt** in your deck [+1!]', price: 0, fx: [['gear', 'the-lenders-coin'], ['coin', 20], ['burden', 'debt', 1]], once: true });
// EXPANSION 3A begin: the gear, the followers and their cards of The Long Winter (x3a.js), and a service that hires one of them
{ const X3 = typeof require === 'function' ? require('./x3a.js') : root.X3aData; for (const x of X3.GEAR) GEAR[x.id] = x; for (const x of X3.FOLLOWERS) FOLLOWERS[x.id] = x; for (const x of X3.CARDS) CARDS[x.id] = x; hires('sledge-camp', someOf(2, hire('A driver who is looking for work', 'sled-driver', 'The Sled Driver', 18))); }
// EXPANSION 3A end

// ==== EXPANSION 3C begin ====
{ const X3 = typeof require === 'function' ? require('./x3c.js') : root.X3c; if (X3) { add(GEAR, 'Gear', X3.GEAR); add(FOLLOWERS, 'Follower', X3.FOLLOWERS); add(CARDS, 'Card', X3.CARDS.map(card)); } }   // The Old Things: seven pairs of gear and three followers
// ==== EXPANSION 3C end ====
// ==== EXPANSION 4c begin ====
{ const X4 = typeof require === 'function' ? require('./x4c.js') : root.X4cData; if (X4) { add(GEAR, 'Gear', X4.GEAR); add(FOLLOWERS, 'Follower', X4.FOLLOWERS); add(CARDS, 'Card', X4.CARDS.map(card)); } }   // The Drowned Shore: ten pieces of gear and three followers
// ==== EXPANSION 4c end ====
// ==== WOLFSKIN B begin ====
{ const W = typeof require === 'function' ? require('./wolfskin-b.js') : root.WolfskinB; if (W) { add(GEAR, 'Gear', W.GEAR); add(FOLLOWERS, 'Follower', W.FOLLOWERS); add(TRAITS, 'Trait', W.TRAITS); add(CARDS, 'Card', W.CARDS); } }   // The Wolfskin: 9 pieces of gear, 3 followers, 6 traits, 4 cards
// ==== WOLFSKIN B end ====
const api = { GEAR, FOLLOWERS, TRAITS, CARDS, SERVICES, PLACE_SERVICES, PRICES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GameSheet = api;
})(typeof self !== 'undefined' ? self : this);
