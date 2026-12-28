// Written by make-previews-data.js on 2026-12-28 14:31 UTC from design/cards, design/world, play/game/data, play/road/world.js and art/pipeline.
// A snapshot for the preview sheets. Do not edit by hand: run the script again.
const PV = {
 "made": "2026-12-28 14:31 UTC",
 "notes": [],
 "school": {
  "source": "design/cards/cards.js",
  "id": "blood",
  "name": "The Red Ledger",
  "line": "Body and Wounds as a second purse. Every card here is a bad idea that works.",
  "plays": "How much of yourself to spend this round: a Blood card is a good trade inside the fight and a bad one across ten fights. A round that cost you Body makes the next one Raw, so being hit is half the plan.",
  "beats": "Its own bill: Body does not come back between fights. Enemies that hit harder for every Wound you carry. A road with no leech on it. Anything that kills in one blow from 12 Body.",
  "keywords": [
   {
    "name": "Blood",
    "rule": "Blood N: you lose N Body as you play the card."
   },
   {
    "name": "Raw",
    "rule": "A Raw effect happens if you lost Body last round, to the enemy or to your own Blood cards."
   }
  ],
  "schools": [
   "The Headsman’s Trade",
   "A Thousand Cuts",
   "The Evil Eye",
   "The Red Ledger",
   "The Penitent",
   "Cold Nerve",
   "The Wall",
   "The Bleeder",
   "The Terror",
   "The Company",
   "The Sworn Sword",
   "The Knife in the Dark",
   "The Reader"
  ],
  "count": 381,
  "cards": [
   {
    "id": "bitedown",
    "name": "Bite Down",
    "type": "trick",
    "tier": 0,
    "cost": 0,
    "text": "**Blood** [2]. Draw [2] cards.",
    "art": "quick"
   },
   {
    "id": "grit",
    "name": "Grit",
    "type": "trick",
    "tier": 0,
    "cost": 0,
    "text": "Can only be played when **Raw**. Gain [1] Effort.",
    "art": "wind"
   },
   {
    "id": "bleedfor",
    "name": "Bleed for It",
    "type": "attack",
    "tier": 0,
    "cost": 1,
    "text": "**Blood** [3]. Deal [17].",
    "art": "bleed"
   },
   {
    "id": "tithe",
    "name": "Blood Tithe",
    "type": "curse",
    "tier": 0,
    "cost": 0,
    "text": "**Blood** [2]. The enemy gains [3] **Hex**.",
    "art": "hex"
   },
   {
    "id": "clench",
    "name": "Clench",
    "type": "guard",
    "tier": 0,
    "cost": 1,
    "text": "Gain [8] Guard. **Raw**: gain [12] instead.",
    "art": "hold"
   },
   {
    "id": "redhand",
    "name": "Red Hand",
    "type": "attack",
    "tier": 0,
    "cost": 1,
    "text": "Deal [8]. **Raw**: deal [12] instead.",
    "art": "vein"
   },
   {
    "id": "drain",
    "name": "Drain",
    "type": "attack",
    "tier": 0,
    "cost": 2,
    "text": "Deal [13]. Heal [2].",
    "art": "drain"
   },
   {
    "id": "headbutt",
    "name": "Headbutt",
    "type": "attack",
    "tier": 0,
    "cost": 0,
    "text": "**Blood** [2]. Deal [9].",
    "art": "maul"
   },
   {
    "id": "usepain",
    "name": "Use the Pain",
    "type": "trick",
    "tier": 1,
    "cost": 0,
    "text": "Can only be played with a Wound in your hand. The Wound is out of this fight. Gain [2] Effort.",
    "art": "poison"
   },
   {
    "id": "oldscars",
    "name": "Old Scars",
    "type": "guard",
    "tier": 1,
    "cost": 1,
    "text": "Gain [7] Guard, and [5] more for each Wound in your hand.",
    "art": "last-stand"
   },
   {
    "id": "scab",
    "name": "Pick the Scab",
    "type": "attack",
    "tier": 1,
    "cost": 1,
    "text": "Deal [9]. If you have a Wound in your hand, deal [17] instead and lose [2] Body.",
    "art": "strike"
   },
   {
    "id": "cauterise",
    "name": "Cauterise",
    "type": "trick",
    "tier": 1,
    "cost": 1,
    "text": "**Blood** [2]. A Wound in your hand is out of this fight. Draw [2] cards.",
    "art": "torch"
   },
   {
    "id": "scartissue",
    "name": "Scar Tissue",
    "type": "guard",
    "tier": 1,
    "cost": 1,
    "text": "Gain [8] Guard. For the rest of the fight, a Wound joins your deck only when you lose [10] or more in a round.",
    "art": "brace"
   },
   {
    "id": "pact",
    "name": "Pact",
    "type": "trick",
    "tier": 1,
    "cost": 0,
    "text": "**Blood** [3]. Gain [2] Effort.",
    "art": "pact"
   },
   {
    "id": "reckoning",
    "name": "Reckoning",
    "type": "attack",
    "tier": 2,
    "cost": 2,
    "text": "Deal [10], and [6] more for each Wound in your deck, to [30] more at most.",
    "art": "reckoning"
   },
   {
    "id": "bloodprice",
    "name": "Blood Price",
    "type": "attack",
    "tier": 2,
    "cost": 1,
    "text": "Deal [24]. A Wound joins your deck.",
    "art": "bloodprice"
   },
   {
    "id": "redmist",
    "name": "Red Mist",
    "type": "trick",
    "tier": 2,
    "cost": 1,
    "text": "For the rest of the fight your attacks deal [4] more, and your cards give you no Guard.",
    "traits": [
     "Once in a fight"
    ],
    "art": "smoke"
   },
   {
    "id": "backwall",
    "name": "Back to the Wall",
    "type": "trick",
    "tier": 2,
    "cost": 0,
    "text": "Can only be played at [8] Body or less. Gain [3] Effort.",
    "traits": [
     "Once in a fight"
    ],
    "art": "rally"
   },
   {
    "id": "nothingleft",
    "name": "Nothing Left to Lose",
    "type": "attack",
    "tier": 2,
    "cost": 2,
    "text": "Deal [10], and [1] more for each Body you are missing, to [24] more at most.",
    "art": "lunge"
   },
   {
    "id": "sharewound",
    "name": "Share the Wound",
    "type": "attack",
    "tier": 2,
    "cost": 1,
    "text": "Deal [7]. A Wound in your hand goes to the enemy: it is out of this fight, and each of the enemy’s attacks loses [3] for the rest of it.",
    "art": "twin"
   },
   {
    "id": "pastcaring",
    "name": "Past Caring",
    "type": "trick",
    "tier": 3,
    "cost": 1,
    "text": "For the rest of the fight no Wound can join your deck, and your attacks deal [3] more.",
    "traits": [
     "Once in a fight"
    ],
    "art": "feint"
   },
   {
    "id": "redledger",
    "name": "The Red Ledger",
    "type": "trick",
    "tier": 3,
    "cost": 0,
    "text": "If you win this fight, heal all the Body your own cards have cost you in it.",
    "traits": [
     "Once in a fight"
    ],
    "art": "grudge"
   }
  ],
  "ups": [
   {
    "base": {
     "id": "redhand",
     "name": "Red Hand",
     "type": "attack",
     "tier": 0,
     "cost": 1,
     "text": "Deal [8]. **Raw**: deal [12] instead.",
     "art": "vein"
    },
    "up": {
     "id": "redhand",
     "name": "Red Hand+",
     "type": "attack",
     "tier": 0,
     "cost": 1,
     "text": "Deal {10}. **Raw**: deal {15} instead.",
     "art": "vein",
     "cheaper": false
    }
   },
   {
    "base": {
     "id": "cauterise",
     "name": "Cauterise",
     "type": "trick",
     "tier": 1,
     "cost": 1,
     "text": "**Blood** [2]. A Wound in your hand is out of this fight. Draw [2] cards.",
     "art": "torch"
    },
    "up": {
     "id": "cauterise",
     "name": "Cauterise+",
     "type": "trick",
     "tier": 1,
     "cost": 0,
     "text": "**Blood** [2]. A Wound in your hand is out of this fight. Draw [2] cards.",
     "art": "torch",
     "cheaper": true
    }
   },
   {
    "base": {
     "id": "bloodprice",
     "name": "Blood Price",
     "type": "attack",
     "tier": 2,
     "cost": 1,
     "text": "Deal [24]. A Wound joins your deck.",
     "art": "bloodprice"
    },
    "up": {
     "id": "bloodprice",
     "name": "Blood Price+",
     "type": "attack",
     "tier": 2,
     "cost": 1,
     "text": "Deal [24]. A Wound joins your deck <span class=\"n up\">for this fight only</span>.",
     "art": "bloodprice",
     "cheaper": false
    }
   }
  ],
  "offer": [
   {
    "id": "clench",
    "name": "Clench",
    "type": "guard",
    "tier": 0,
    "cost": 1,
    "text": "Gain [8] Guard. **Raw**: gain [12] instead.",
    "art": "hold",
    "school": "The Red Ledger"
   },
   {
    "id": "cutcover",
    "name": "Cut and Cover",
    "type": "attack",
    "tier": 1,
    "cost": 2,
    "text": "Deal [12] and gain [12] Guard.",
    "art": "riposte",
    "school": "The common pool"
   },
   {
    "id": "pastcaring",
    "name": "Past Caring",
    "type": "trick",
    "tier": 3,
    "cost": 1,
    "text": "For the rest of the fight no Wound can join your deck, and your attacks deal [3] more.",
    "traits": [
     "Once in a fight"
    ],
    "art": "feint",
    "school": "The Red Ledger"
   }
  ]
 },
 "enemy": {
  "source": "design/cards/foes.js",
  "id": "bailiffs",
  "name": "The Bailiff’s Men",
  "fig": "gaoler",
  "line": "They have a warrant. One of them can nearly read it.",
  "habit": "They want you in irons, not dead.",
  "plays": "Cudgels, a fine, and the warrant read aloud behind three shields.",
  "role": "gatekeeper",
  "stage": 1,
  "body": 42,
  "perLevel": 8,
  "breakAt": 12,
  "pace": 2,
  "band": 3,
  "natures": [
   "Serves a lord"
  ],
  "yields": "A fine of 8 coin. If you cannot pay, the Brand.",
  "teaches": "Burdens with a price, and coin as a way through a fight.",
  "size": 8,
  "kinds": [
   {
    "id": "e_allatonce",
    "name": "All at Once",
    "type": "attack",
    "tier": null,
    "text": "Deal [3] for each man standing.",
    "art": "twin",
    "blow": 9,
    "kind": "enemy",
    "spoil": null,
    "up": null,
    "n": 2
   },
   {
    "id": "e_cudgel",
    "name": "Cudgel",
    "type": "attack",
    "tier": null,
    "text": "Deal [6].",
    "art": "maul",
    "blow": 6,
    "kind": "enemy",
    "spoil": null,
    "up": null,
    "n": 1
   },
   {
    "id": "e_bristle",
    "name": "Bristle",
    "type": "guard",
    "tier": null,
    "text": "Gain [6] Guard. **Counter** [2].",
    "art": "shield-wall",
    "blow": null,
    "kind": "enemy",
    "spoil": null,
    "up": null,
    "n": 1
   },
   {
    "id": "e_clapirons",
    "name": "Clap in Irons",
    "type": "attack",
    "tier": null,
    "text": "Deal [4]. An Irons joins your deck for this fight.",
    "art": "snare",
    "blow": 4,
    "kind": "enemy",
    "spoil": null,
    "up": null,
    "n": 1
   },
   {
    "id": "e_fine",
    "name": "Levy a Fine",
    "type": "trick",
    "tier": null,
    "text": "It takes [5] coin. If you have not got it, an Irons joins your deck for this fight.",
    "art": "grudge",
    "blow": null,
    "kind": "enemy",
    "spoil": null,
    "up": null,
    "n": 1
   },
   {
    "id": "parry",
    "name": "Parry",
    "type": "guard",
    "tier": 0,
    "cost": 1,
    "text": "Gain [9] Guard.",
    "art": "parry",
    "blow": null,
    "kind": "shared",
    "spoil": null,
    "up": "Gain {12} Guard.",
    "n": 1
   },
   {
    "id": "s_warrant",
    "name": "Read the Warrant",
    "type": "trick",
    "tier": null,
    "text": "**Spoil** [9]. Gain [9] Guard. Next round: in the king’s name.",
    "traits": [
     "Held"
    ],
    "art": "held",
    "blow": null,
    "kind": "signature",
    "spoil": 9,
    "up": null,
    "n": 1
   }
  ],
  "signature": {
   "id": "s_warrant2",
   "name": "In the King’s Name",
   "type": "attack",
   "tier": null,
   "text": "Deal [16]. If it leaves you with no Guard, an Irons joins your deck for this fight.",
   "art": "judgement",
   "blow": 16,
   "kind": "landing",
   "spoil": null,
   "up": null
  },
  "trophy": {
   "id": "t_warrant",
   "name": "Read the Warrant",
   "type": "trick",
   "tier": 1,
   "cost": 1,
   "text": "Gain [5] Guard. Your first attack next round deals [6] more.",
   "art": "held",
   "blow": null,
   "kind": "trophy",
   "spoil": null,
   "up": "Gain {8} Guard. Your first attack next round deals {8} more."
  },
  "offer": {
   "chance": 0.5,
   "risk": "The warrant must be read to the end. Leave it unspoiled behind its 9 Guard, then take or stop the 16 that follows."
  },
  "rules": {
   "known": "The deck list is hidden. A card is known once this enemy has shown it in this run. After one whole fight against it the rest of the list is known too, except a card marked hidden, which is listed only once seen.",
   "trophy": "A trophy can be offered after the fight only if the enemy showed its signature: you learn what you survive. For a wind-up the signature is the blow it brings, so a wind-up you spoiled teaches nothing. Ordinary enemies offer it half the time, guardians always. It is one of the cards in the reward, never a fourth pick.",
   "pace": "How many cards the enemy plays in a round: 1, 2 or 3. It pays no Effort. Pace is its Effort and its hand at once.",
   "band": "Several with one Body. Each time it loses a man’s worth, one is down, and cards that count “a man” count those standing.",
   "spoil": "A wind-up shows a Spoil number. Take that much from the enemy’s Body in the round it is shown, through its Guard, and it is thrown away: what it does this round does not happen either, and nothing comes next round.",
   "held": "If a Held card is in your hand when the round ends, it stays there, and you draw one card fewer next round.",
   "irons": "In hand, your attacks deal 3 less. 2 Effort throws them off."
  },
  "foes": 84
 },
 "doors": {
  "source": "play/game/data/events.js",
  "playable": true,
  "count": 49,
  "place": {
   "kind": "Market town",
   "name": "Coldbury",
   "line": "Everything is for sale, and some of it is real.",
   "lawName": "The peace of the market",
   "law": "Once during your stay, a fight can be bought off for coin: 30 early in a run, 40 later, 60 late. A fight bought off pays no spoils.",
   "steps": 5,
   "banner": "saltmere",
   "at": {
    "name": "The Counting-House",
    "holds": "A loan, a debt bought, a ledger altered"
   }
  },
  "hero": {
   "name": "The Sworn",
   "attr": {
    "might": 3,
    "finesse": 1,
    "wits": 1,
    "will": 3,
    "presence": 2
   },
   "trait": "oathbound",
   "traitName": "Oathbound",
   "coin": 8
  },
  "doors": [
   {
    "id": "smith-who-is-owed",
    "name": "The Smith Who Is Owed",
    "line": "He does not want your coin. He wants his apprentice back, breathing.",
    "hint": "Better steel, paid for with a harder kind of fight.",
    "fig": "smith",
    "item": null
   },
   {
    "id": "the-bones",
    "name": "The Bones",
    "line": "Three bones, a flat stone, and a man who has not lost today.",
    "hint": "Coin against coin. A sharp eye and quick fingers both move the odds.",
    "fig": "cutpurse",
    "item": null
   },
   {
    "id": "debtors-stone",
    "name": "The Debtor’s Stone",
    "line": "Stand on it bareheaded, say you cannot pay, and it is somebody else’s.",
    "hint": "A Debt shed in public. The whole town watches you do it.",
    "fig": "magistrate",
    "item": null
   }
  ],
  "open": {
   "id": "smith-who-is-owed",
   "name": "The Smith Who Is Owed",
   "line": "He does not want your coin. He wants his apprentice back, breathing.",
   "text": "The boy was taken for a debt that was not his. The men who took him are still in the yard.",
   "fig": "smith",
   "item": null,
   "options": [
    {
     "label": "Take the errand",
     "hint": "A fight. Their blows deal 2 more",
     "foul": false,
     "own": null,
     "why": null
    },
    {
     "label": "Give your word the boy comes home",
     "hint": "Oathbound. The same fight",
     "foul": false,
     "own": "Oathbound",
     "why": null
    },
    {
     "label": "Pay him and skip the errand",
     "hint": "14 coin",
     "foul": false,
     "own": null,
     "why": "Needs 14 coin."
    },
    {
     "label": "Leave him to his forge",
     "hint": null,
     "foul": false,
     "own": null,
     "why": null
    }
   ]
  }
 },
 "gear": {
  "source": "play/game/data/sheet.js",
  "place": {
   "kind": "Market town",
   "name": "Coldbury"
  },
  "count": {
   "gear": 58,
   "services": 28
  },
  "slots": [
   "hand",
   "off",
   "body",
   "feet",
   "charm",
   "pack"
  ],
  "prices": {
   "card": [
    12,
    20,
    34,
    60,
    99
   ],
   "heal": 1,
   "mend": 14,
   "remove": 15,
   "upgrade": 20
  },
  "stall": [
   {
    "id": "riding-boots",
    "name": "Riding Boots",
    "tier": 0,
    "slot": "feet",
    "price": 13,
    "art": "boots",
    "text": "You have 1 more Effort in the first round of every fight.",
    "line": "The horse is gone. The boots still expect one.",
    "card": null
   },
   {
    "id": "round-shield",
    "name": "Round Shield",
    "tier": 0,
    "slot": "off",
    "price": 12,
    "art": "round-shield",
    "text": "Start every round with 2 Guard.",
    "line": "Lime-wood and a boss. It asks only to be between you and it.",
    "card": null
   },
   {
    "id": "butchers-falchion",
    "name": "Butcher’s Falchion",
    "tier": 1,
    "slot": "hand",
    "price": 24,
    "art": "falchion",
    "text": "Adds Butcher’s Work to your deck.",
    "line": "A trade tool. The trade changed.",
    "card": {
     "id": "g-butchers-work",
     "name": "Butcher’s Work",
     "type": "attack",
     "tier": 1,
     "cost": 1,
     "text": "Deal [4]. The enemy gains [3] **Bleed**. Then gain [0] Guard, and [1] more for each **Bleed** on it, to [8] more at most.",
     "art": "bleed"
    }
   },
   {
    "id": "hag-stone",
    "name": "Hag-Stone",
    "tier": 1,
    "slot": "charm",
    "price": 24,
    "art": "amulet",
    "text": "Your curse cards give 1 more Hex. Adds Through the Hole to your deck.",
    "line": "A stone with a hole worn through. Look, and regret it.",
    "card": {
     "id": "g-through-the-hole",
     "name": "Through the Hole",
     "type": "curse",
     "tier": 1,
     "cost": 1,
     "text": "The enemy gains [2] **Hex** and is **Weakened** this round.",
     "art": "eye"
    }
   },
   {
    "id": "plate-of-proof",
    "name": "Plate of Proof",
    "tier": 2,
    "slot": "body",
    "price": 56,
    "art": "cuirass",
    "text": "Start every round with 6 Guard. You have 1 less Effort in the first round of every fight.",
    "line": "The dent is the armourer’s promise: he shot it himself.",
    "card": null
   }
  ],
  "worn": {
   "hand": {
    "id": "arming-sword",
    "name": "Arming Sword",
    "tier": 0,
    "slot": "hand",
    "price": 12,
    "art": "arming-sword",
    "text": "Your attacks deal 1 more.",
    "line": "Nobody ever wrote a song about one. Nobody needed to.",
    "card": null
   },
   "body": {
    "id": "gambeson",
    "name": "Gambeson",
    "tier": 0,
    "slot": "body",
    "price": 12,
    "art": "gambeson",
    "text": "Your greatest Body is 4 higher.",
    "line": "Thirty layers of linen and other people’s sweat.",
    "card": null
   },
   "pack": {
    "id": "crowbar",
    "name": "Crowbar",
    "tier": 0,
    "slot": "pack",
    "price": 12,
    "art": "crowbar",
    "text": "Adds Pry to your deck.",
    "line": "The rich man’s lock and the poor man’s key.",
    "card": {
     "id": "g-pry",
     "name": "Pry",
     "type": "trick",
     "tier": 0,
     "cost": 1,
     "text": "The enemy loses all its Guard. Then deal [6].",
     "art": "sunder"
    }
   }
  },
  "services": [
   {
    "id": "stalls",
    "at": "The Stalls",
    "name": "The Stalls",
    "who": null,
    "line": "Everything has a price. Most of it has had several.",
    "wares": [
     {
      "ware": "gear",
      "tier": [
       0,
       1
      ],
      "slot": null
     },
     {
      "ware": "gear",
      "tier": [
       1,
       2
      ],
      "slot": null
     },
     {
      "ware": "card",
      "tier": [
       0,
       1
      ],
      "slot": null
     },
     {
      "ware": "card",
      "tier": [
       1,
       2
      ],
      "slot": null
     }
    ],
    "offers": [
     {
      "label": "Pie and small beer",
      "text": "Heal 6.",
      "price": 6,
      "once": false,
      "need": null,
      "kind": "heal"
     }
    ]
   },
   {
    "id": "leech",
    "at": "The Leech’s Door",
    "name": "The Leech",
    "who": "plague-doctor",
    "line": "He washes his hands afterwards. It is a start.",
    "wares": [],
    "offers": [
     {
      "label": "Wounds dressed",
      "text": "Heal 10.",
      "price": 10,
      "once": false,
      "need": null,
      "kind": "heal"
     },
     {
      "label": "A Wound closed",
      "text": "A Wound leaves your deck.",
      "price": 14,
      "once": false,
      "need": {
       "burden": "wound"
      },
      "kind": "mend"
     },
     {
      "label": "The saw",
      "text": "Every Wound leaves your deck. Your greatest Body falls by 2.",
      "price": 26,
      "once": true,
      "need": {
       "burden": "wound"
      },
      "kind": "mend"
     },
     {
      "label": "Sell blood",
      "text": "Lose 6 Body. Gain 8 coin. He says it is for a countess.",
      "price": 0,
      "once": true,
      "need": null,
      "kind": "coin"
     }
    ]
   },
   {
    "id": "trainer",
    "at": "The Fencing-Master’s Yard",
    "name": "The Master’s Yard",
    "who": "duelist",
    "line": "He teaches the way he was taught. He points to the scar.",
    "wares": [],
    "offers": [
     {
      "label": "A lesson",
      "text": "Upgrade a card of your choice.",
      "price": 20,
      "once": true,
      "need": null,
      "kind": "upgrade"
     },
     {
      "label": "A bout with the master",
      "text": "No coin. He does not pull his blows: lose 6 Body, and upgrade a card of your choice.",
      "price": 0,
      "once": true,
      "need": null,
      "kind": "upgrade"
     },
     {
      "label": "A habit beaten out of you",
      "text": "Remove a card from your deck, for good.",
      "price": 15,
      "once": true,
      "need": null,
      "kind": "remove"
     },
     {
      "label": "Drill",
      "text": "Learn one of three attack cards, or none.",
      "price": 14,
      "once": false,
      "need": null,
      "kind": "learn"
     },
     {
      "label": "A man who needs the work",
      "text": "The Hired Blade joins you.",
      "price": 20,
      "once": true,
      "need": {
       "room": true
      },
      "kind": "follower"
     }
    ]
   }
  ]
 },
 "places": {
  "source": "play/game/data/places.js",
  "roads": [
   "old-road",
   "garrison",
   "battlefield"
  ],
  "list": [
   {
    "id": "market-town",
    "kind": "Market town",
    "family": "town",
    "depth": "any",
    "danger": 2,
    "line": "Everything is for sale, and some of it is real.",
    "hint": "Trade, a lesson, a bed. Trouble here can be paid to go away.",
    "lawName": "The peace of the market",
    "law": "Once during your stay, a fight can be bought off for coin: 30 early in a run, 40 later, 60 late. A fight bought off pays no spoils.",
    "name": "Coldbury",
    "names": 10,
    "gateLine": "They take what the gate is worth to you.",
    "banner": null,
    "gate": null
   },
   {
    "id": "pilgrim-road",
    "kind": "Pilgrim road",
    "family": "holy",
    "depth": "any",
    "danger": 2,
    "line": "Everyone on it will be forgiven. Most are robbed first.",
    "hint": "Stations, relic-sellers, and a shrine at the end that answers what you gave.",
    "lawName": "Answered in kind",
    "law": "After each place to go you pass a station and may leave coin, blood or a card. Beat what bars the shrine and it answers: 8 coin mends a Wound, 4 Body raises your greatest Body by 1, a card brings a choice of three better ones.",
    "name": "The Way of Saint Orran",
    "names": 10,
    "gateLine": "The road is holy. The men beside it are not.",
    "banner": null,
    "gate": null
   },
   {
    "id": "old-road",
    "kind": "Old road",
    "family": "ruin",
    "depth": "any",
    "danger": 2,
    "line": "Built by an empire nobody remembers, and still the straightest thing for miles.",
    "hint": "A long march between other places. No camp: one fight runs into the next.",
    "lawName": "The long march",
    "law": "Your deck is not gathered up between fights. A card used up stays used up until you have passed the way out. Your Guard carries from one fight into the next, 15 at most.",
    "name": "The Legion Road",
    "names": 10,
    "gateLine": "A soldier, still holding a road for a war that ended.",
    "banner": "road",
    "gate": {
     "id": "lostsoldier",
     "name": "The Lost Soldier",
     "line": "Nobody told him it was over. Nobody would know who to tell.",
     "fig": "man-at-arms"
    }
   },
   {
    "id": "standing-stones",
    "kind": "Standing stones",
    "family": "uncanny",
    "depth": "any",
    "danger": 2,
    "line": "Nobody knows who raised them. Everybody knows not to count them.",
    "hint": "A ring of stones and the people who meet in it. Inside, you are not arranged as you were.",
    "lawName": "Nothing where it was",
    "law": "At the gate, choose 2 of your attributes. They change places for as long as you are inside the ring.",
    "name": "The Nine Sisters",
    "names": 10,
    "gateLine": "Five hoods, five candles. One of them is somebody’s daughter.",
    "banner": null,
    "gate": null
   },
   {
    "id": "heath",
    "kind": "Heath",
    "family": "wild",
    "depth": "early",
    "danger": 1,
    "line": "Nothing taller than a sheep for a day’s walk in any direction.",
    "hint": "Open ground. You see everything that is here, and everything here sees you.",
    "lawName": "Open ground",
    "law": "Nothing hides on the heath. Every door shows what is behind it, and every “?” what it is. There is one fight where other places offer two, and every enemy starts with 6 Guard.",
    "name": "Harrow Heath",
    "names": 10,
    "gateLine": "You saw him a mile off. He saw you first.",
    "banner": null,
    "gate": null
   },
   {
    "id": "ferry",
    "kind": "Ferry",
    "family": "water",
    "depth": "early",
    "danger": 2,
    "line": "A rope, a flat boat, and a man who does not take coin.",
    "hint": "A slow crossing with a strange boatman. He is paid in what you fight with.",
    "lawName": "The fare",
    "law": "The ferryman takes no coin. Every price on the crossing is paid with a card from your deck, for good: a Common card for a small thing, an Uncommon for a larger, a Rare for the best he has.",
    "name": "The Grey Ferry",
    "names": 10,
    "gateLine": "People who meant to cross and could not pay his kind of fare.",
    "banner": null,
    "gate": null
   },
   {
    "id": "garrison",
    "kind": "Garrison",
    "family": "hold",
    "depth": "mid",
    "danger": 2,
    "line": "A wall of shields is only as brave as its worst man.",
    "hint": "Arms sold by weight, drill, a captain’s pay. Inside, you fight in the line.",
    "lawName": "In the line",
    "law": "Here you fight in rank. You may play no more than 3 cards a round, and you begin every round with 5 Guard from the men either side of you.",
    "name": "Marchgarth",
    "names": 10,
    "gateLine": "Six frightened men with spears, and one who is not frightened.",
    "banner": "greywatch",
    "gate": {
     "id": "levy",
     "name": "The Levy",
     "line": "Called up, not asked.",
     "fig": "levy-spearman"
    }
   },
   {
    "id": "fallen-hall",
    "kind": "Fallen hall",
    "family": "ruin",
    "depth": "mid",
    "danger": 3,
    "line": "The roof fell in. The watch was never stood down.",
    "hint": "A lord’s hall, plate still on the table. One guardian, met again and again.",
    "lawName": "The one who is left",
    "law": "One enemy holds the hall, in every fight: the Revenant Knight. He has one Body for the whole stay, and Hex and Fear stay on him. He withdraws after 3 rounds, and pays for every meeting when he falls.",
    "name": "Harrowhall",
    "names": 9,
    "gateLine": "He asks your name and your lord’s. Neither answer relieves him.",
    "banner": null,
    "gate": null
   },
   {
    "id": "battlefield",
    "kind": "Battlefield",
    "family": "war",
    "depth": "mid",
    "danger": 3,
    "line": "Yesterday it was a barley field. The barley lost as well.",
    "hint": "Arms and harness for the taking. Nobody on this ground yields, and nobody is spared.",
    "lawName": "No quarter",
    "law": "No quarter. No enemy here breaks or yields, and neither can you. Each one you kill gives you the pick of 2 pieces of gear from the fallen.",
    "name": "Harrowfield",
    "names": 10,
    "gateLine": "The first of the crows have two legs.",
    "banner": "harrow",
    "gate": {
     "id": "deserter",
     "name": "The Starved Deserter",
     "line": "He ran from the war, and then from the war’s rations.",
     "fig": "deserter"
    }
   },
   {
    "id": "mine",
    "kind": "Mine",
    "family": "under",
    "depth": "mid",
    "danger": 2,
    "line": "The silver ran out. The digging did not.",
    "hint": "Silver, the deeper the better. You decide how deep, one level at a time.",
    "lawName": "Deeper",
    "law": "The mine is as deep as you make it. After each fight below you may go down a level: one more fight, a level stronger, with no rest. The seam pays 8 coin, then 16, then 32, weighed out when you come up.",
    "name": "Greyseam",
    "names": 10,
    "gateLine": "The owner’s overseer, and the men he keeps for arguments.",
    "banner": null,
    "gate": null
   },
   {
    "id": "ice-road",
    "kind": "Ice road",
    "family": "water",
    "depth": "late",
    "danger": 3,
    "line": "The lake is the road until spring, and spring has a say.",
    "hint": "A frozen crossing: a sledge camp, a ship held in the ice. Cold hands are slow, and keep what they hold.",
    "lawName": "Cold hands",
    "law": "Your hands are slow in the cold. You draw 3 cards a round, not 5. But nothing is thrown down: cards you do not play stay in your hand, which holds 8.",
    "name": "The Winter Road",
    "names": 10,
    "gateLine": "Raiders use the ice as you do, and for the same reason.",
    "banner": null,
    "gate": null
   },
   {
    "id": "catacomb",
    "kind": "Catacomb",
    "family": "under",
    "depth": "late",
    "danger": 3,
    "line": "Six hundred years of the faithful, shelved, and not all of them resting.",
    "hint": "Relics and grave goods among the quiet dead. They stay quiet if you do.",
    "lawName": "Tread softly",
    "law": "Every attack card costing 2 or more that you play down here adds 1 Wake. For every 3 Wake another of the dead gets up: each enemy after that has 12 more Body and deals 2 more with every blow.",
    "name": "The Long Sleep",
    "names": 9,
    "gateLine": "Somebody is already down here, working by a shuttered lamp.",
    "banner": null,
    "gate": null
   }
  ]
 },
 "pipeline": {
  "source": "art/pipeline",
  "classes": [
   {
    "id": "card",
    "paint": [
     1024,
     1024
    ],
    "show": [
     192,
     192
    ]
   },
   {
    "id": "figure",
    "paint": [
     864,
     1152
    ],
    "show": [
     96,
     128
    ]
   },
   {
    "id": "follower",
    "paint": [
     864,
     1152
    ],
    "show": [
     96,
     128
    ]
   },
   {
    "id": "item",
    "paint": [
     1024,
     1024
    ],
    "show": [
     96,
     96
    ]
   },
   {
    "id": "place",
    "paint": [
     1536,
     640
    ],
    "show": [
     728,
     300
    ]
   },
   {
    "id": "background",
    "paint": [
     1536,
     640
    ],
    "show": [
     1600,
     560
    ]
   },
   {
    "id": "event",
    "paint": [
     1216,
     832
    ],
    "show": [
     608,
     416
    ]
   }
  ],
  "example": {
   "id": "figure-bailiffs",
   "name": "The Bailiff’s Men",
   "cls": "figure",
   "subject": "Bailiff’s Men. They have a warrant. One of them can nearly read it.",
   "size": [
    864,
    1152
   ],
   "state": "todo"
  },
  "frame": "A full-length standing figure, head to foot, facing the viewer, alone in the middle of an upright picture: {subject}. The whole figure is in view, with a little empty ground above the head and below the feet; no close-up, no cropping. Behind the figure is a plain empty ground without scenery.",
  "world": "A harsh, poor, late-medieval northern land in decline; nothing modern, no machines.",
  "styles": [
   "Backlit shadow play",
   "Edge-lit figures in the dark",
   "Illuminated miniature on a dark ground",
   "Woodcut with one colour",
   "White line on black",
   "Muted oil painting, northern manner",
   "Pen, ink and wash",
   "Gouache on black paper"
  ]
 }
};
