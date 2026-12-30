// Gravitas — the glossary: every rule word the game shows, explained once, in plain words.
// This is the one place a rule word is explained. The screens show these texts when a word is hovered, and card texts are written to agree with them.
// How to write an entry is in ../WORDING.md. In short: say what happens, when, and to whom, in whole plain sentences. No images, no asides.
//   name   the word as it is printed (bold on cards)
//   text   what it means on your own cards and for you
//   foe    what it means when it stands on an enemy's card, where that differs (the reader is still you, the player)
//   kind   a small heading above the name, for words that are a kind of thing (a Nature, a Burden, a kind of card)
//   icon   the symbol the screens show beside it, where there is one (the names are in ../ui/kit.js, ICONS)
//   colour the colour that symbol stands in: a name of the palette in ../ui/kit.css (--sym-…). With both, the word carries its symbol wherever
//          it is printed as a keyword; with an icon alone, the symbol stands over its explanation only
// The numbers 3, 5, 6, 7 and 9 below restate Fight.RULES (effort, hand, weak, woundAt, wearyAt); build.js checks that they still agree.
(function (root) { 'use strict';
const GLOSSARY = {
  // ---- what a fighter has ----
  health: { name: 'Health', icon: 'body', colour: 'blood', text: 'How much damage you can still take. At 0 Health you die and the run ends. An enemy at 0 Health is slain.' },
  'maximum health': { name: 'Maximum Health', icon: 'max', colour: 'blood', text: 'The most Health you can have. You cannot heal above it. Some gear, traits, services, and events raise or lower it.' },
  guard: { name: 'Guard', icon: 'guard', colour: 'steel', text: 'Guard blocks damage from attacks. Each point of Guard blocks 1 damage and is used up by it. Guard you have left is removed when the next round begins. The enemy’s Guard is in place as soon as its cards are shown. Guard does not block Hex, Bleed, or any other loss of Health that is not an attack.' },
  effort: { name: 'Effort', icon: 'effort', colour: 'gold', text: 'Effort pays for your cards. You have 3 Effort each round. Effort you do not spend is lost when the round ends.' },
  nerve: { name: 'Nerve', icon: 'nerve', colour: 'ember', text: 'Spend 1 Nerve to steel yourself: you discard your whole hand and draw the same number of new cards. Nerve does not come back during a fight.' },
  coin: { name: 'Coin', icon: 'coin', colour: 'gold', text: 'Money. You pay with it at services and in some events, and you win it in fights.' },
  might: { name: 'Might', icon: 'might', kind: 'Attribute', text: 'Every 2 points of Might add 1 damage to each of your attacks.' },
  finesse: { name: 'Finesse', icon: 'finesse', kind: 'Attribute', text: 'Every 2 points of Finesse add 1 to the Guard each of your cards gives.' },
  wits: { name: 'Wits', icon: 'wits', kind: 'Attribute', text: 'Every 2 points of Wits add 1 to the Hex your cards apply, and make the Weakened you apply 1 stronger.' },
  will: { name: 'Will', icon: 'will', kind: 'Attribute', text: 'Every 2 points of Will give you 1 more Nerve.' },
  presence: { name: 'Presence', icon: 'presence', kind: 'Attribute', text: 'Every 2 points of Presence add 1 to the numbers on your Companion cards and to the Fear your cards apply.' },

  // ---- conditions ----
  hex: { name: 'Hex', icon: 'hex', colour: 'violet', text: 'At the end of each round, whoever has Hex loses that much Health. Guard does not block it. Hex on an enemy stays for the whole fight. Hex on you goes down by 1 each round. Every 2 points of Wits add 1 to the Hex your cards apply.' },
  bleed: { name: 'Bleed', icon: 'bleed', colour: 'blood', text: 'When a fighter with Bleed attacks, that fighter first loses Health equal to the Bleed, and the Bleed is then halved. Guard does not block it.' },
  fear: { name: 'Fear', icon: 'fear', colour: 'bone', text: 'Each Fear on an enemy raises its breaking point by 1 Health, up to 60% of the Health the enemy started with, and makes a broken enemy 2% likelier to get away, up to 20%. Fear stays for the whole fight. Every 2 points of Presence add 1 to the Fear your cards apply. An enemy that cannot break fights on whatever its Fear, but cards of yours that count Fear still count it.' },
  weakened: { name: 'Weakened', icon: 'weak', colour: 'violet', text: 'Each attack of a Weakened fighter deals 6 less damage. It lasts for the number of rounds shown. Every 2 points of Wits make the Weakened you apply 1 stronger.' },
  armour: { name: 'Armour', icon: 'armour', colour: 'steel', text: 'Each of your attacks deals that much less damage to an enemy with Armour. Hex, Bleed, and Fear are not reduced.' },
  counter: { name: 'Counter', icon: 'counter', colour: 'blood', text: 'In a round in which the enemy shows a card with Counter, you lose that much Health for each hit you make, whether the enemy’s Guard blocks the hit or not. A card that hits three times costs you that Health three times. Your Guard does not block it.' },
  crowded: { name: 'Crowded', text: 'Next round you draw 1 card fewer.' },
  winded: { name: 'Winded', text: 'Next round you have 1 less Effort.' },
  stalled: { name: 'Stalled', icon: 'hourglass', colour: 'ash', text: 'The enemy’s cards do nothing this round. Next round the enemy plays the card it was showing.' },
  open: { name: 'Open', text: 'The enemy is Open in a round in which no card the enemy shows will attack you. A card that attacks only under a condition counts as an attack while the condition holds. Some of your cards do more against an Open enemy.' },

  // ---- burdens ----
  burden: { name: 'Burden', icon: 'burden', colour: 'ash', text: 'A card that cannot be played. When you draw it, it takes up one place in your hand for that round.' },
  wound: { name: 'Wound', icon: 'wound', colour: 'blood', kind: 'Burden', text: 'If you lose 7 or more Health in one round, a Wound is added to your deck for the rest of the run. It cannot be played and takes up a place in your hand when you draw it. Some services and events remove Wounds.' },
  weariness: { name: 'Weariness', icon: 'burden', colour: 'ash', kind: 'Burden', text: 'From round 9 of a fight, one Weariness card is added to your discard pile every round. It cannot be played. All Weariness is removed when the fight ends.' },
  dread: { name: 'Dread', icon: 'burden', colour: 'ash', kind: 'Burden', text: 'A Burden that enemies and events put in your deck. It cannot be played, and it takes up one place in your hand in a round in which you draw it. It is removed from your deck when the fight ends in which you received it, whether you drew it or not. A Dread that you receive outside a fight is removed when your next fight ends.' },
  doubt: { name: 'Doubt', icon: 'burden', colour: 'ash', kind: 'Burden', text: 'It cannot be played. When you draw it, 1 other card in your hand is discarded at random. A Burden is never discarded this way.' },
  guilt: { name: 'Guilt', icon: 'burden', colour: 'ash', kind: 'Burden', text: 'It cannot be played. While it is in your hand, you cannot play Oath or Litany cards. It stays in your deck until a service or an event removes it.' },
  debt: { name: 'Debt', icon: 'burden', colour: 'ash', kind: 'Burden', text: 'When you draw it, you have 1 less Effort that round. You can play it for 6 coin. Then it is removed from your deck for the rest of the run.' },
  'broken oath': { name: 'Broken Oath', icon: 'burden', colour: 'ash', kind: 'Burden', text: 'What an Oath card becomes when you play a Foul card, and what A Promise becomes when you break the promise. It cannot be played. In a round in which you draw it, your attacks deal 2 less damage. It stays a Broken Oath for the rest of the run unless a card or a service mends it.' },
  'a promise': { name: 'A Promise', icon: 'burden', colour: 'ash', kind: 'Burden', text: 'You carry it while you hold an errand. It cannot be played, and nothing removes it but the errand. When you draw it, you gain a little Guard. When you keep the promise, it becomes the card that the errand pays. When you break the promise, it becomes a Broken Oath.' },

  // ---- your deck and your run ----
  'draw pile': { name: 'Draw pile', text: 'The cards of your deck that you have not drawn yet in this fight. You draw from it at the start of each round. When it is empty, your discard pile is shuffled and becomes the new draw pile. Cards you have played this round are left out until the round ends.' },
  'discard pile': { name: 'Discard pile', text: 'Cards you have played, and cards left in your hand when the round ends, go to your discard pile. When your draw pile is empty, the discard pile is shuffled and becomes the new draw pile. Cards you have played this round are left out until the round ends.' },
  'set aside': { name: 'Set aside', text: 'A card that is set aside takes no further part in the fight: you do not draw it again until the fight ends. It is back in your deck for the next fight.' },
  upgrade: { name: 'Upgrade', text: 'An upgraded card is a stronger form of the same card. Each card has exactly one upgraded form. An upgrade lasts for the rest of the run.' },
  rarity: { name: 'Rarity', text: 'Cards and gear come in five rarities: Common (grey), Uncommon (blue), Rare (gold), Legendary (ember), and Mythic (bile and dried blood). A rarer card or piece of gear is stronger or does something unusual, and is offered less often.' },
  'special edition': { name: 'Special edition', text: 'A card with a rare look, such as Gilded, Moonlit, or Shattered. It plays the same as the plain card. A few are offered by chance. Your card that kills the enemy in the last fight of an Ordeal becomes one, and a card that kills a lord may. Some events and a painter in the towns give one too.' },
  follower: { name: 'Follower', icon: 'companion', colour: 'sage', text: 'Someone who travels with you. A follower adds a Companion card to your deck for as long as that follower stays with you.' },
  test: { name: 'Test', text: 'A test compares one of your attributes with a number. “Tests Will 3” means that you pass if your Will is 3 or more, and fail if it is less. Nothing is rolled. The choice shows what happens when you pass and when you fail.' },
  level: { name: 'Level', text: 'How strong an enemy is. Each level gives an enemy more Health and makes each of its attacks deal more damage (1 more for each level, for most enemies). From some levels on, more cards join its deck. All enemies gain levels with what you do in a run: every fight you win counts, and a lord counts most. Enemies in Dangerous and Deadly lands have more levels.' },
  camp: { name: 'Camp', icon: 'rest', colour: 'ember', text: 'You can camp on any site you have dealt with, but not in a town. Each night takes 1 day and heals a fifth of your maximum Health and 1 Nerve. Each night you may be attacked, more often in a harder land and more often with every night at the same site.' },
  wake: { name: 'Wake', text: 'A count kept in a land under the law “Tread softly”. Each attack card with a cost of 2 or more Effort that you play there adds 1 Wake. Wake is counted at the end of each fight. For every 3 Wake, every enemy you meet in that land afterwards has 12 more Health and deals 2 more damage with each attack.' },

  // ---- words on your cards ----
  held: { name: 'Held', text: 'If this card is still in your hand when the round ends, it is not discarded. It stays in your hand, and you draw 1 card fewer next round.' },
  unplayed: { name: 'Unplayed', text: 'This effect happens if the card is still in your hand when you end the round. It happens before the enemy’s cards take effect.' },
  thrown: { name: 'Thrown', text: 'This effect happens if the card is in your hand when you steel yourself (spend Nerve).' },
  steel: { name: 'Steel', text: 'When you play this card, you may spend 1 Nerve to also get the effect written after the word Steel.' },
  'once in a fight': { name: 'Once in a fight', text: 'After you play this card, it is set aside until the fight ends. It is back in your deck for the next fight.' },
  'used up': { name: 'Used up', text: 'When you play this card, it is removed from your deck for the rest of the run.' },
  lasting: { name: 'Lasting', icon: 'card', colour: 'bronze', text: 'When you play this card, it stays in play. It does not go to your discard pile. What the card does happens at the start of each round after the round in which you played it, unless the card names another moment. The card says what makes it leave play. A card that leaves play goes to your discard pile, or is set aside until the fight ends if it is Once in a fight. Your cards in play are listed beside your character.' },   // expansion 1
  'begins in hand': { name: 'Begins in hand', text: 'This card is in your first hand of every fight. It takes the place of one card you would have drawn.' },
  bound: { name: 'Bound', text: 'This card is in your deck because of a piece of gear, a follower, or a trait. If you lose that, the card leaves your deck with it.' },
  heavy: { name: 'Heavy', text: 'A card is Heavy if you pay 2 or more Effort for it.' },
  oath: { name: 'Oath', icon: 's-oath', colour: 'oath', text: 'An Oath card is stronger than its cost. If you ever play a Foul card, every Oath card in your deck becomes a Broken Oath, a Burden, for the rest of the run.' },
  foul: { name: 'Foul', icon: 's-foul', colour: 'foul', text: 'Playing a Foul card breaks your Oaths: every Oath card in your deck becomes a Broken Oath, a Burden, for the rest of the run. If you have no Oath cards, a Foul card costs you nothing extra.' },
  litany: { name: 'Litany', icon: 's-faith', colour: 'faith', text: 'Litany with a number: the first number on this card is that much higher for each Litany card you have already played in this fight. The card shows what it comes to after “Now”. The number of Litany cards you have played is shown beside your character.',
    foe: 'The number on this card grows each time the enemy plays a Litany card. The card shows what it comes to after “Now”.' },
  blood: { name: 'Blood', icon: 's-blood', colour: 'blood', text: 'Blood with a number: you lose that much Health when you play this card.' },
  raw: { name: 'Raw', text: 'This effect happens only if you lost Health last round, whether to the enemy or to your own Blood cards.' },
  unmarked: { name: 'Unmarked', icon: 's-counter', colour: 'counter', text: 'This effect happens only if the enemy attacked you last round and you lost no Health in that round. A Ranged attack does not count as an attack for this.' },
  'follow-up': { name: 'Follow-up', icon: 's-quick', colour: 'quick', text: 'This effect happens only if you have already attacked this round.' },
  order: { name: 'Order', text: 'This effect happens only if you have already played a Companion card this round.' },
  goad: { name: 'Goad', text: 'One card the enemy shows that does not attack is replaced by an attack card for this round. The enemy plays the next attack card from the deck, or an attack card at hand if the deck holds none. A card drawn from the deck is replaced first, then the chosen card. A card that a Wind-up prepared is never replaced. A Mindless enemy cannot be goaded.' },
  backstab: { name: 'Backstab', text: 'This effect happens only if the enemy has no Guard just before this card attacks.', foe: 'This effect happens only if you have no Guard just before this card takes effect. 1 Guard is enough to prevent it. The enemy’s cards take effect from left to right, so an earlier attack can use up your Guard first.' },
  known: { name: 'Known', text: 'An enemy’s card is Known if you saw it before this round: this enemy played it in this fight or in an earlier fight of this run, a Wind-up prepared it, or one of your cards showed it to you.' },
  read: { name: 'Read', text: 'You have Read the round if 1 or more of the cards the enemy shows this round are Known.' },
  stance: { name: 'Stance', icon: 's-loft', colour: 'loft', text: 'A Stance effect happens when you end the round, and only if this card is the last card you played in that round. It happens before the enemy’s cards take effect. The Stance effects of the cards you played before it do not happen.' },
  now: { name: 'Now', text: 'What a growing number on this card comes to at this moment. It is worked out by the same rule that plays the card.' },
  raised: { name: 'Changed number', text: 'This number is not the one printed on the card. Hover it to see what changes it.' },

  // ---- words on an enemy's cards ----
  ranged: { name: 'Ranged', text: 'An attack from a distance. Guard blocks it like any other attack. Your cards and powers that react to an enemy attack (for example “If the enemy attacks this round”) do not count a Ranged attack. The enemy still counts as attacking, so it is not Open.' },
  'wind-up': { name: 'Wind-up', icon: 'hourglass', colour: 'ash', text: 'This card prepares a card for next round. The prepared card is shown apart from the others, under “Played next round”. Next round the enemy plays it as one of the cards of that round. If this card shows a Spoil number, you can cancel the prepared card by making the enemy lose that much Health this round. If it shows none, losing Health does not cancel the prepared card. A Wind-up card that names itself prepares the same card again: the enemy plays it every round, as well as the chosen card, until you reach its Spoil number.' },
  spoil: { name: 'Spoil', icon: 'spoil', colour: 'ash', text: 'Spoil with a number: if the enemy loses that much Health or more during the round in which it plays this Wind-up card, the prepared card is cancelled and is not played. The Wind-up card itself also does nothing more that round. Guard it has already given stays. Health blocked by the enemy’s Guard does not count.' },
  'chosen card': { name: 'Chosen card', text: 'Some enemies always have a few cards at hand. Each round such an enemy plays 1 of them by a rule of its own, and draws its other cards from its deck. Once you have seen its cards at hand and know its rule, you can tell which one it will choose. A card that a Wind-up prepared is played in place of the chosen card. A card that prepares itself again each round is played as well as the chosen card, not in place of it.' },
  'counted card': { name: 'Counted card', text: 'Some enemy cards say that they are counted cards. Other cards of that enemy are stronger for each counted card the enemy has already played in this fight. Such a card shows what it comes to after “Now”.' },
  'reads you': { name: 'Reads you', text: 'What this card does depends on you: on what you do this round (whether you attack, how much Guard you gain or have, how many cards you play), or on whether you lost Health last round. The card says which of these counts. What the screen shows for this card is what it would do if you ended the round now. The enemy does not see your hand.' },
  stays: { name: 'Stays', icon: 'hourglass', text: 'The enemy plays this card again every round, as well as the chosen card, until you play the number of cards it names, of the kind it names, in a single round. The count starts again each round. When you reach the number, the card stops at once: it does nothing more in that round, and the enemy does not play it next round. The enemy can choose the card again in a later round.' },
  falters: { name: 'Falters', text: 'Falters with a number: if the enemy has lost that much Health or more in this round when this attack is made, the attack deals half its damage, rounded down. Every Health the enemy loses in the round counts, whatever caused it. Health blocked by the enemy’s Guard does not count. The halving comes first: what your cards take off the enemy’s attacks is taken off the halved number.' },
  signature: { name: 'Signature', text: 'A card that only this enemy has. If you slay the enemy after it has shown this card, you may be offered it as a trophy for your own deck.' },
  job: { name: 'Job', text: 'In the Gauntlet. Somebody asks that your next fight, or the fight with the lord of the stretch, goes a certain way. You are paid if it does. Whoever you fail does not ask you again.' },
  trophy: { name: 'Trophy', text: 'A card taken from an enemy you have slain. Only a slain enemy leaves a trophy, and only if it showed its Signature card during the fight. An enemy that gets away or that you let go leaves none.' },

  // ---- the map: errands and favour ----
  errand: { name: 'Errand', icon: 'promise', text: 'Something a town asks you to do at a place on the map, by a day. When you take an errand, you make a promise. You keep the promise when you do what was asked by the last day. You break it when the last day passes, or when you give the errand up.' },
  favour: { name: 'Favour', icon: 'favour', colour: 'gold', text: 'How a realm regards you, from −3 to +3. It begins at 0. It rises by 1 when you keep a promise made in a town of that realm, and falls by 1 when you break one. When it rises, your favour with each rival of that realm falls by 1, but not below −1. It changes the prices in the towns of that realm and what their boards hold.' },

  // ---- how a fight ends ----
  breaks: { name: 'Breaking point', icon: 'flag', colour: 'bone', text: 'An enemy that can break does so as soon as its Health is at or below its breaking point, also in the middle of your round, and the fight goes on. The point is marked on its Health bar, and Fear raises it. A broken enemy does everything by half: the amounts on its cards are halved, rounded up. It plays other cards than before, and from the next round on it may get away. An enemy healed above the point is steady again. An enemy at 0 Health is slain.' },
  'get away': { name: 'Get away', icon: 'leave', colour: 'bone', text: 'A broken enemy may get away when a round ends, after its cards have taken effect, but not in the round in which it breaks. The chance stands beside its Health. It rises with every round and with Fear. Health you take from the enemy this round, Bleed, Stalled, and blocking its way lower it. If the enemy gets away, you win the fight and get half its coin, but no trophy, and the enemy may come back stronger.' },
  'let go': { name: 'Let go', text: 'You can let a broken enemy go. The fight ends at once, before the enemy’s cards take effect, and you win. The enemy pays no coin and leaves no trophy. It gives you something else instead, and it never comes back.' },
  'last stand': { name: 'Last stand', icon: 'holding', colour: 'bone', text: 'Some enemies do not run when they break. They never get away, and nothing they do is halved, but their cards give no Guard.' },
  slain: { name: 'Slain', icon: 'skull', colour: 'bone', text: 'An enemy at 0 Health is slain. You win the fight, and a slain enemy may leave its Signature card as a trophy.' },
  yield: { name: 'Yield', text: 'Give up the fight. You lose half your coin, rounded up, and you travel on. Some enemies and some places do not let you yield.' },

  // ---- natures of enemies ----
  dead: { name: 'The Dead', kind: 'Nature', text: 'This enemy cannot Bleed, takes no Fear, and does not break.' },
  bodiless: { name: 'Bodiless', kind: 'Nature', text: 'Your attacks deal half damage to this enemy. Hex is not halved.' },
  fearless: { name: 'Fearless', kind: 'Nature', text: 'This enemy takes no Fear.' },
  mindless: { name: 'Mindless', kind: 'Nature', text: 'This enemy cannot be Stalled, Weakened, or goaded, and effects that lower an enemy’s attack do not work on it.' },
  serves: { name: 'Serves a lord', kind: 'Nature', text: 'A lawman or a man in a lord’s livery. Some cards work only against such enemies, and some never do.' },
  band: { name: 'Band', kind: 'Nature', text: 'Several enemies who share one Health bar. Each time the band loses one member’s share of Health, one member is down. Cards that count the members still standing get weaker as members fall.' },

  // ---- kinds of card ----
  attack: { name: 'Attack', icon: 'fight', colour: 'blood', kind: 'Kind of card', text: 'Deals damage to the enemy. Every 2 points of Might add 1 damage to each attack.' },
  'guard card': { name: 'Guard card', icon: 'guard', colour: 'steel', kind: 'Kind of card', text: 'Gives you Guard. Every 2 points of Finesse add 1 to the Guard each card gives.' },
  trick: { name: 'Trick', icon: 'trick', colour: 'bronze', kind: 'Kind of card', text: 'Changes the round without dealing damage by itself: your cards, your Effort, or the cards the enemy shows.' },
  curse: { name: 'Curse', icon: 'hex', colour: 'violet', kind: 'Kind of card', text: 'Harms the enemy without an attack, mostly with Hex, Fear, or Weakened. Every 2 points of Wits add 1 to Hex.' },
  companion: { name: 'Companion', icon: 'companion', colour: 'sage', kind: 'Kind of card', text: 'A follower or an animal that acts for you. Every 2 points of Presence add 1 to the numbers on a Companion card.' },
};
// ---- THE HAND (added block): deeds, loads, ties, Renown (play/game/deeds.js) ----
Object.assign(GLOSSARY, {
  renown: { name: 'Renown', icon: 'renown', colour: 'gold', text: 'What is told of you, from −5 to +10. Deeds that others saw, errands you kept, and lords you beat raise it. Foul deeds lower it. Word travels 3 days of road in a day: a town that has not heard of you treats you as nobody.' },
  load: { name: 'Load', icon: 'load', text: 'Goods you carry: grain, physic, or arms. You buy a load on the market of a town and sell it in another, where it is dear. It lies in your deck as a card. If you play the card in a fight, the load is used up.' },
  grain: { name: 'Grain', icon: 'ld-grain', text: 'A load. It is dear where a harvest has failed. Played in a fight, it heals you.' },
  physic: { name: 'Physic', icon: 'ld-physic', text: 'A load. It is dear in a town that has the fever. Played in a fight, it removes your Bleed, Hex, and Weakened, and a Wound from your deck.' },
  arms: { name: 'Arms', icon: 'ld-arms', text: 'A load. It is dear in the realms of a war, and dearest where the war stands. Played in a fight, your attacks deal more damage for a round.' },
  tie: { name: 'Tie', icon: 'tie', text: 'Something you have bound yourself to. It lies in your deck as a card that you can play in every fight, and it holds you to something on the map. No service removes it. You can have 3 ties at most, one of each kind.' },
});
// ---- end of THE HAND ----
// ---- THE ROAD (added block): people on the road and rivals (play/game/wanderers.js) ----
Object.assign(GLOSSARY, {
  'on the road': { name: 'On the road', icon: 'w-rider', text: 'Somebody with a round of their own. They go where their own business takes them, whether you are there or not. You meet them where they are. A town tells you where they were last seen, and where they were bound.' },
  wanderer: { name: 'A wanderer like you', icon: 'w-rival', text: 'Four or five others live as you do in a run. They empty camps, do errands, claim bounties, buy the rare thing, and get hurt. A place they have emptied is empty. If one of them does your errand, nothing is broken. If one of them dies, that is the end of them for this run.' },
});
// ---- end of THE ROAD ----
// ---- THE WAYS (added block): how you travel, the leads, and who is after you (play/game/ways.js) ----
Object.assign(GLOSSARY, {
  footsore: { name: 'Footsore', icon: 'feet', text: 'A Burden that a forced march leaves in your deck. When you draw it, you have 1 less Effort that round, and it is set aside until the fight ends. Each night in camp removes 1, and so does each day on a cart. With 3 of them you cannot make a forced march.' },
  'forced march': { name: 'Forced march', icon: 'm-forced', text: 'A way takes you 1 day less. A Footsore is added to your deck for it.' },
  'off the road': { name: 'Off the road', icon: 'm-off', text: 'You go straight over open country to a place 2 ways off, round the place between. It takes 1 day more than the road, and Wits 3 or a guide. No water, ice, or mountains may lie on the line. Most who are after you lose 2 days by it.' },
  lead: { name: 'Lead', icon: 'lead', text: 'A rumour of a place that is on no chart. You are told who knows more. That one puts the place on your map, beside a site in the wild, a day off the road. What you find there is sold in no shop. Another wanderer may be there first.' },
  'after you': { name: 'Somebody is after you', icon: 'hunter', text: 'Somebody has set out after you because of something you did. They follow your own trail, so many days behind. If you march, the distance stays as it is. A day you stay is a day they gain. When they reach you on the way, they have the better of it. If you wait for them on ground you chose, you have. One comes at a time.' },
});
// ---- end of THE WAYS ----
// ---- The Stone Rite (design/cards/stone-rite.js): what stands on the field. Two kinds of card, and the two words of a Rite ----
Object.assign(GLOSSARY, {
  rite: { name: 'Rite', icon: 'rite', colour: 'rite', kind: 'Kind of card', text: 'A Rite card stays on the field beside you when you play it. Each time you end the round, before the enemy’s cards take effect, the Rite does what its card says after “Each round”, and it counts the round. You can have 1 Rite at a time: a Rite card cannot be played while a Rite of yours stands. If an attack of the enemy takes Health from you, your Rite is broken when the round ends: it goes to your discard pile and does nothing. Health your Ally loses, Hex, and Health you pay yourself do not break it. Your attributes add nothing to what a Rite deals, and Armour does not reduce it. What a Rite deals is no attack of yours: Counter does not answer it.',
    foe: 'A Rite of the enemy is a card that Stays and counts the rounds it has stayed. When it is Ripe, it is gone, and next round the enemy plays the card it names. It ends at once, and nothing follows, if you do what the card names after “Stays until”.' },
  ripe: { name: 'Ripe', icon: 'ripe', colour: 'gold', text: 'A Rite counts the rounds it has stood, and the count is shown on it. The Rite is Ripe when the count reaches the number its card names. If you release a Ripe Rite, it does what its card says after “Ripe”, which is about 3 times as much as before. A Ripe Rite can be released in any round.',
    foe: 'A Rite of the enemy is Ripe when it has stayed the number of rounds its card names. It is then gone, and next round the enemy plays the card it names.' },
  released: { name: 'Released', icon: 'release', colour: 'rite', text: 'You can release your Rite at any time in your turn, with the button on the Rite or with the R key. Releasing is no card and costs no Effort. The Rite goes to your discard pile and does what its card says after “Released”, or after “Ripe” if it is Ripe. A Rite that is not Ripe cannot be released in a round in which the enemy attacks: it stands or breaks with what you can stop. Release it early in a round with no attack if you expect an attack you cannot stop.' },
  ally: { name: 'Ally', icon: 'ally', colour: 'sage', kind: 'Kind of card', text: 'An Ally stands on the field beside you and has Health of its own. Every 2 points of Presence give an Ally 1 more Health. Damage of the enemy’s attacks that your Guard does not block is taken from the Ally’s Health before yours. Each time you end the round, before the enemy’s cards take effect, the Ally does what its card says after “Each round”. Your attributes add nothing to what an Ally deals, and Guard and Armour both reduce it. What an Ally deals is no attack of yours: Counter does not answer it. You can have 1 Ally at a time: a new one takes the place of the old one. An Ally with no Health left falls, and its card goes to your discard pile.',
    foe: 'An Ally of the enemy is a card that Stays and has Health of its own, shown on the card. Your attacks take that Health before the enemy’s. Health the Ally loses is not Health the enemy loses: it does not count for Spoil, for Falters, or for a card that Stays. When that Health is gone, the card is gone for the rest of the fight.' },
});
GLOSSARY.stays.text += ' Some cards name Health instead of cards: such a card stops when the enemy has lost that much Health or more in a single round. A card that Stays and names nothing to do is played every round until what the card itself says ends it.';
GLOSSARY.armour.text += ' What a Rite of yours deals is not reduced either.';
// ---- The second expansion (design/cards/expansion-2.js): the words Return, Forbidden, Blessed, Trap, Pledge, Kept; and Wind-up and Spoil, which a card of yours can now carry too ----
Object.assign(GLOSSARY, {
  return: { name: 'Return', icon: 'return', colour: 'sage', text: 'Return with a number: once you have played that many more cards this round, this card goes from your discard pile back into your hand. It then costs 1 Effort less until the round ends. A card returns only once each round.' },
  forbidden: { name: 'Forbidden', icon: 'forbid', colour: 'violet', text: 'Forbidden with a number: each time the enemy plays a card of the kind that is Forbidden, the enemy loses that much Health before the card takes effect. The enemy’s Guard does not block it. If the same kind is Forbidden twice, both numbers count.' },
  blessed: { name: 'Blessed', icon: 'bless', colour: 'gold', text: 'A Blessed attack card deals 3 more damage with its first attack. Any other Blessed card also gives you 3 Guard when you play it. A card can be Blessed more than once. It stays Blessed until the fight ends.' },
  trap: { name: 'Trap', icon: 'trap', colour: 'bronze', text: 'A Trap stays in play until what it waits for happens. Then it does what it says, before that card of the enemy takes effect, and goes to your discard pile. Your Traps are listed beside your character, with your other cards in play.' },
  pledge: { name: 'Pledge', icon: 'promise', colour: 'steel', text: 'A Pledge is a promise about next round. If you have kept it when you end that round, the effect after “Kept” happens. If you play a card that breaks it, you lose 3 Health at once and the effect does not happen. A broken Pledge does not break your Oath cards.' },
  kept: { name: 'Kept', icon: 'promise', colour: 'steel', text: 'What a Pledge gives you if you keep it. It happens when you end the round the Pledge was about, before the enemy’s cards take effect.' },
});
for (const [w, mine] of [['wind-up', 'On a card of yours, a Wind-up prepares what the card says after the word. It happens at the start of next round, after the enemy has shown its cards and you have drawn yours. An attack it makes counts as an attack you have made in that round. What you have prepared is listed beside your character. On an enemy’s card: '], ['spoil', 'On a Wind-up card of yours, Spoil with a number: if you lose that much Health or more in the round in which you play the card, what it prepares does not happen. On an enemy’s card: ']]) {
  GLOSSARY[w].foe = GLOSSARY[w].text + (w === 'spoil' ? ' The number is [1] higher for every [2] levels of the enemy.' : ''); GLOSSARY[w].text = mine + GLOSSARY[w].text.replace(/^This card prepares/, 'it prepares').replace(/^Spoil with a number: /, ''); }
// EXPANSION 3A begin: the one new word of The Long Winter (design/cards/expansion-3a.js)
Object.assign(GLOSSARY, { frozen: { name: 'Frozen', icon: 'effort', colour: 'steel', text: 'A Frozen card costs 1 Effort more until you play it. It stays Frozen in your hand and in every pile until you play it or the fight ends. A card that is Frozen already does not become more expensive.' } });
// EXPANSION 3A end
// ---- KEEPERS (added block): the words the keepers, the week and the strangers add (play/game/keepers.js) ----
Object.assign(GLOSSARY, {
  news: { name: 'News', icon: 'rumor', text: 'You carry fresh News for 7 days after you leave a village, a town, or a city. It is not news in the place it comes from. Some keepers take fresh News in payment. When you pay with it, you carry none until you leave another town.' },
  keeper: { name: 'Keeper', icon: 'man', text: 'The person who keeps a service at a place. A keeper has offers of their own, takes a payment of their own, and has a temper. The same keeper stays at that place for the whole run.' },
  temper: { name: 'Temper', icon: 'coin', text: 'How a keeper deals with you. The line beside the word says what it does, and what it does to you now. A keeper you have paid on an earlier day asks 10% less coin from then on, unless that keeper is Grasping.' },
  week: { name: 'Week', icon: 'hourglass', text: 'The week has 7 days. Sunday is the holy day everywhere. Every town holds its market on one other day of the week, always the same one.' },
});
// ---- end of KEEPERS ----
// ==== EXPANSION 3C begin ====
Object.assign(GLOSSARY, {
  pair: { name: 'Pair', icon: 'charm', colour: 'bronze', text: 'Two pieces of gear that belonged to the same dead person. Each works alone. While you wear both, they also do what both name after the word Pair. While you wear one, the other is 3 times as likely wherever gear is drawn for you.' },
});
// ==== EXPANSION 3C end ====
// ---- EXPANSION 3B (added block): the word of the gear with a curse (play/game/data/x3b.js) ----
Object.assign(GLOSSARY, {
  cursed: { name: 'Cursed', icon: 'curse', colour: 'violet', text: 'A cursed piece of gear cannot be taken off, sold, or replaced once you wear it. No other gear goes into its slot. Every shrine frees you of it for 12 coin: you lose the piece, and the slot is empty again.' },
});
// ---- EXPANSION 3B end ----
if (typeof module !== 'undefined' && module.exports) module.exports = { GLOSSARY }; else root.GravitasGlossary = { GLOSSARY };
})(typeof self !== 'undefined' ? self : this);
