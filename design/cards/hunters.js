// Gravitas — the pursuers: nine who come after you because of something you did (design/world/living/WAYS.md). At most one at a time.
// This file is what they are in a fight: nine enemies with their cards and trophies, their plans, and what they say. How each of them follows you, and what shakes them off, is
// play/game/data/ways.js (HUNTERS) and play/game/ways.js. It is one file so that it can be read whole. The catalogues take their part of it with one marked line each:
//   design/cards/foes.js          require('./hunters.js').foes(...)      the signature cards, the trophies, the nine enemies
//   design/cards/foe-scripts.js   require('./hunters.js').scripts(...)   their plans, and what a card of your schools says when a pursuer holds it
//   design/cards/voices.js        require('./hunters.js').voices(...)    what they say in a fight
// It holds the Burden of a forced march as well (CARDS). Each has one signature card that asks about the chase or about how you fight:
//   Harka      how tired are you? (Burdens)          Tervesse   have you Nerve left?
//   Madoss     do you bleed? (the hounds)            household  how many of them still stand?
//   Bastane    are you worth more alive?             Ulden      what do you keep back in your hand?
//   Raedwulf   have you set your feet? (Guard)       Uthe       what do you carry in your hand? (Burdens)
//   Cynewulf   can you hold your hand still?
(function (root) { 'use strict';

const KNOWN = 'The cards it has shown. After one fight, the whole deck.';
const YIELD = 'You lose half your coin, rounded up. The enemy takes it as settled and goes home. Coin the enemy took from you during the fight is not returned.';
const IDS = ['h-harka', 'h-madoss', 'h-bastane', 'h-raedwulf', 'h-tervesse', 'h-household', 'h-ulden', 'h-uthe', 'h-cynewulf'];

// The Burden a forced march leaves in your deck (play/game/ways.js). It is a bound card: no shop, no draft and no enemy gives it. play/game/data/build.js takes it
const CARDS = { footsore: { id: 'footsore', name: 'Footsore', type: 'burden', cost: null, tier: 0, school: 'burden', art: 'weariness', up: null,
  text: 'Cannot be played. When you draw this card, you have [1] less Effort this round, and this card is set aside until the fight ends.', fx: [], onDraw: [['effort', -1], ['toss', 'footsore']],
  how: 'A night in camp, a day on a cart, or a leech.', flavour: 'It is not the last mile that does it. It is the one before breakfast.' } };

function foes(api) { const { cards, foes } = api;
  // a signature card and its trophy bear one name
  const pair = (id, of, name, S, T) => {
    cards['s_' + id] = Object.assign({ id: 's_' + id, name, kind: 'signature', school: 'enemy', enemy: true, of }, S);
    cards['t_' + id] = Object.assign({ id: 't_' + id, name, kind: 'trophy', school: 'trophy', of, tier: 2 }, T); };

  pair('nosleep', 'h-harka', 'No Sleep Till Then',
    { type: 'attack', text: 'Deals {a8}, and [2] more for each **Burden** in your deck (up to [8] more). A Burden that is in your deck for this fight only does not count.', fx: [['hit', [8, 'burdens', 2, 8]]], flavour: 'She has walked every night since. She can see who has not.' },
    { type: 'attack', cost: 1, text: 'Deal {a7}, and [3] more for each **Burden** in your deck (up to [12] more).', fx: [['hit', [7, 'burdens', 3, 12]]], up: { text: 'Deal {a9}, and [4] more for each **Burden** in your deck (up to [16] more).', fx: [['hit', [9, 'burdens', 4, 16]]] }, fits: 'Whoever carries a debt, a guilt, and sore feet, and means to go on.', flavour: 'It is easy to stay awake. You only have to mean it.' });
  pair('giventongue', 'h-madoss', 'Giving Tongue',
    { type: 'attack', text: 'Deals {a4} [2] times. If you have **Bleed**, the enemy deals {a4} [4] times instead.', fx: [['if', { theirBleed: 1 }, [['hit', 4, { times: 4 }]], [['hit', 4, { times: 2 }]]]], flavour: 'One of them finds it, and then all of them say so.' },
    { type: 'attack', cost: 1, text: 'Deal {a3} [2] times. If the enemy has **Bleed**, deal {a3} [4] times instead.', fx: [['if', 'foeBleeding', [['hit', 3, { times: 4 }]], [['hit', 3, { times: 2 }]]]], up: { text: 'Deal {a4} [2] times. If the enemy has **Bleed**, deal {a4} [4] times instead.', fx: [['if', 'foeBleeding', [['hit', 4, { times: 4 }]], [['hit', 4, { times: 2 }]]]] }, fits: 'The Opened Vein with many small blows, each of which counts.', flavour: 'You do not need the dogs for it. It helps to think like one.' });
  pair('worthalive', 'h-bastane', 'Worth More Alive',
    { type: 'attack', text: 'Deals {a12}. If you have half your Health or less, the enemy deals {a5} instead, and [2] **Irons** are added to your discard pile for this fight.', fx: [['if', 'youHurt', [['hit', 5], ['burden', 'irons'], ['burden', 'irons']], [['hit', 12]]]], flavour: 'Eighty coin for you dead. A hundred and ten if you still breathe.' },
    { type: 'attack', cost: 1, text: 'Deal {a9}. If the enemy has half its Health or less, the enemy is also **Weakened** this round.', fx: [['hit', 9], ['if', 'foeHalf', [['weak', 1]], []]], up: { text: 'Deal {a12}. If the enemy has half its Health or less, the enemy is also **Weakened** this round.', fx: [['hit', 12], ['if', 'foeHalf', [['weak', 1]], []]] }, fits: 'Any deck that has to live through the second half of a long fight.', flavour: 'He never broke a thing he could sell.' });
  pair('secondpass', 'h-raedwulf', 'The Second Pass',
    { type: 'attack', text: '**Reads you**. Deals {a8}. If you gain no Guard from your cards this round, the enemy deals {a8} once more.', fx: [['if', 'youGuard', [['hit', 8]], [['hit', 8, { times: 2 }]]]], flavour: 'The first is to see how you stand. Then he turns the horse.' },
    { type: 'attack', cost: 1, text: 'Deal {a7}. If the enemy has no Guard, deal {a7} once more.', fx: [['if', 'foeNoGuard', [['hit', 7, { times: 2 }]], [['hit', 7]]]], up: { text: 'Deal {a9}. If the enemy has no Guard, deal {a9} once more.', fx: [['if', 'foeNoGuard', [['hit', 9, { times: 2 }]], [['hit', 9]]]] }, fits: 'Every deck that strikes before the enemy has set its feet, or breaks Guard first.', flavour: 'It needs no horse. It needs somebody who is still looking the other way.' });
  pair('nameknown', 'h-tervesse', 'I Asked About You',
    { type: 'curse', text: 'If you have [1] **Nerve** or more, you lose [1] **Nerve** and the enemy gains {g6} Guard. If you have none, the enemy deals {a13}.', fx: [['if', { nerve: 1 }, [['nerve', -1], ['guard', 6]], [['hit', 13]]]], flavour: 'Your mother’s name, the scar, the thing with the horse. All of it.' },
    { type: 'curse', cost: 1, text: 'The enemy gains {f3} **Fear**. If you have **Read** this round, the enemy’s attacks also deal [5] less damage this round.', fx: [['fear', 3], ['if', 'read', [['cut', 5]], []]], up: { text: 'The enemy gains {f5} **Fear**. If you have **Read** this round, the enemy’s attacks also deal [7] less damage this round.', fx: [['fear', 5], ['if', 'read', [['cut', 7]], []]] }, fits: 'The Cold Hand, and every deck that knows what comes next.', flavour: 'You say their name first. It takes something out of the arm.' });
  pair('ateathistable', 'h-household', 'At His Table',
    { type: 'trick', text: 'The enemy gains [2] Guard for each member of the band still standing. For the rest of the fight, each of the enemy’s attacks deals [1] more damage.', fx: [['guard', [0, 'men', 2]], ['bonus', 1]], flavour: 'They ate his bread for eleven years. You broke the table.' },
    { type: 'guard', cost: 1, text: 'Gain {g6} Guard, and [2] more for each follower with you (up to [6] more). Your attacks deal [1] more damage this round.', fx: [['guard', [6, 'followers', 2, 6]], ['edge', 1]], up: { text: 'Gain {g8} Guard, and [3] more for each follower with you (up to [9] more). Your attacks deal [2] more damage this round.', fx: [['guard', [8, 'followers', 3, 9]], ['edge', 2]] }, fits: 'The Company, on the round before it goes forward.', flavour: 'There is bread enough. That is the whole of the oath.' });
  pair('keptback', 'h-ulden', 'What You Kept Back',
    { type: 'attack', text: 'Deals {a5}, and [3] more for each card left in your hand (up to [12] more).', fx: [['hit', [5, 'inHand', 3, 12]]], flavour: 'He reads out what you did not declare.' },
    { type: 'guard', cost: 1, text: 'Gain {g4} Guard, and [2] more for each other card in your hand (up to [8] more).', fx: [['guard', [4, 'inHand', 2, 8]]], up: { text: 'Gain {g5} Guard, and [3] more for each other card in your hand (up to [12] more).', fx: [['guard', [5, 'inHand', 3, 12]]] }, fits: 'The Cold Hand, played first, while the hand is still full.', flavour: 'Keep it back, then. But keep it in good order.' });
  pair('leftitopen', 'h-uthe', 'You Left It Open',
    { type: 'curse', text: 'A **Grave-Rot** is added to your discard pile for this fight. If a **Burden** is in your hand at the end of the round, the enemy deals {a11} and heals [5] Health.', fx: [['burden', 'rot'], ['if', { burdensHand: 1 }, [['hit', 11], ['heal', 5]], []]], flavour: 'The draught comes from where the stone was.' },
    { type: 'curse', cost: 1, text: 'Deal {a7}. If a **Burden** is in your hand, heal [5] Health.', fx: [['hit', 7], ['if', { burdensHand: 1 }, [['heal', 5]], []]], up: { text: 'Deal {a9}. If a **Burden** is in your hand, heal [7] Health.', fx: [['hit', 9], ['if', { burdensHand: 1 }, [['heal', 7]], []]] }, fits: 'A deck that has long stopped counting what it drags along.', flavour: 'You left it open. Something had to come out, or go in.' });
  pair('bothcheeks', 'h-cynewulf', 'The Other Cheek',
    { type: 'attack', text: '**Reads you**. If you attack this round, the enemy deals {a9}. Guard does not block this attack. If you do not attack, the enemy deals nothing and loses [6] Health.', fx: [['if', 'attacked', [['hit', 9, { through: true }]], [['pay', 6]]]], flavour: 'He holds it out to you. That is the whole of the trick.' },
    { type: 'guard', cost: 1, text: 'Gain {g8} Guard. If you have made no attack this round, heal [2] Health.', fx: [['guard', 8], ['if', 'noAttack', [['heal', 2]], []]], up: { text: 'Gain {g10} Guard. If you have made no attack this round, heal [4] Health.', fx: [['guard', 10], ['if', 'noAttack', [['heal', 4]], []]] }, fits: 'The Wall and The Rosary, in the rounds in which they only wait.', flavour: 'It hurts them more. You had thought that was only a saying.' });

  const hunter = (id, sig, o) => { foes[id] = Object.assign({ name: '', stage: 2, role: 'gatekeeper', breakAt: 0, natures: [], pace: 2, hand: ['s_' + sig, o.plain], mind: 'cycle', grow: 1, deck: [], adds: [], signature: 's_' + sig, trophy: 't_' + sig, signatures: [['s_' + sig, 't_' + sig]], from: 0,
    knownAfter: KNOWN, offer: { chance: .5, risk: 'None. It is the first card of the fight.' }, origin: 'the living map, step 5', hunter: true }, o); };

  hunter('h-harka', 'nosleep', { name: 'Harka Dry-Eye', fig: 'wildman', plain: 'hew',
    line: 'She shut her brother’s eyes, and has not shut her own since.',
    habit: 'The enemy strikes one heavy blow a round. A Rested Arm deals 14 damage instead of 8 if you made no attack in the round before. No Sleep Till Then deals 2 more damage for each Burden in your deck. Footsore from forced marches counts as well.',
    twist: 'Come rested. Every Burden you get rid of before the fight takes 2 damage off each No Sleep Till Then.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. The enemy does not break.',
    body: [44, 7], breakAt: 0, schools: { draws: ['heavy'], punishes: ['blood'] }, teaches: 'That a forced march is paid for twice.',
    scaling: 'Health 44, and 7 more a level. Every blow 1 heavier a level.', spoils: { slain: 'Nothing. She sold it all on the way.', broken: 'She does not break.' },
    end: { slain: 'Harka Dry-Eye is dead. You close her eyes. It takes two tries.' } });
  hunter('h-madoss', 'giventongue', { name: 'Madoss and His Hounds', plural: true, fig: 'hired-blade', plain: 'e_latch', band: 4,
    line: 'Three dogs and a man on one rope. The dogs decide where it goes.',
    habit: 'A band of 4 with a shared Health bar. The bites give you Bleed, and Giving Tongue strikes twice as often if you have any.',
    twist: 'Bleed that you got in one round is gone after a few if nothing adds to it. Keep Guard up in the round before Giving Tongue.',
    plays: 'The enemies play 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemies go over to a harder order. The enemies break at 9 Health or less.',
    body: [46, 8], breakAt: 20, yields: YIELD, schools: { draws: ['bleed'], punishes: ['quick'] }, teaches: 'What Bleed is for, from the wrong end of it.',
    scaling: 'Health 42, and 7 more a level. Every bite 1 stronger a level.', spoils: { slain: 'His pay, half of it already spent on meat.', broken: 'He calls the dogs off, and pays to keep them.' },
    end: { slain: 'Madoss is dead. The dogs lie down beside him and will not be moved.', broke: 'Madoss whistles. The dogs go with him, and look back once.' } });
  hunter('h-bastane', 'worthalive', { name: 'Bastane the Reasonable', fig: 'duelist', plain: 'lunge',
    line: 'He has brought in forty, and quarrelled with none of them.',
    habit: 'The enemy fights with a long blade and a net. While you have more than half your Health, Worth More Alive is his heaviest attack. Below that, it adds 2 Irons to your deck in its place.',
    twist: 'Below half your Health the blows grow lighter, and your own attacks grow weaker with every Irons. Win the fight before you get there, or play the Irons away.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy plays weak cards, seldom gets away, and gives you more if you let it go.',
    body: [44, 7], breakAt: 19, yields: YIELD, schools: { draws: ['counter'], punishes: ['heavy'] }, teaches: 'That somebody may want you alive, and that it is no comfort.',
    scaling: 'Health 40, and 6 more a level. Every blow 1 heavier a level.', spoils: { slain: 'What he was paid in advance.', broken: 'He pays you what you would have been worth, less costs.' },
    end: { slain: 'Bastane is dead. The warrant in his coat has your nose right and nothing else.', broke: 'Bastane puts up his blade. There are easier people, he says.' } });
  hunter('h-raedwulf', 'secondpass', { name: 'Marshal Raedwulf', stage: 3, fig: 'castellan', plain: 'strike',
    line: 'Marshal to a lord who is dead. Nobody has told him to stop.',
    habit: 'The enemy fights from the saddle. The Second Pass strikes twice if none of your cards gave you Guard in that round.',
    twist: 'In a round with The Second Pass, play at least 1 card that gives Guard. The smallest one is enough.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy makes a last stand and never gets away.',
    body: [44, 7], breakAt: 7, yields: YIELD, schools: { draws: ['heavy'], punishes: ['quick'] }, teaches: 'To set your feet before you swing.',
    scaling: 'Health 44, and 7 more a level. Every blow 1 heavier a level.', spoils: { slain: 'His lord’s last pay, never counted.', broken: 'He gives you the purse his lord gave him.' },
    end: { slain: 'Marshal Raedwulf is dead. The horse stands where he fell off it.', broke: 'Raedwulf salutes the empty air beside you, and rides home.' } });
  hunter('h-tervesse', 'nameknown', { name: 'Tervesse of the Questions', fig: 'assassin', plain: 'e_shiv',
    line: 'She buys a cup at every inn, and lets people talk. They always do.',
    habit: 'The enemy takes your Nerve with I Asked About You. Once you have none left, the same card deals a heavy blow.',
    twist: 'Your Nerve is your shield here. Do not spend the last of it, or spend it all at once and end the fight.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy plays weak cards, seldom gets away, and gives you more if you let it go.',
    body: [44, 7], breakAt: 19, yields: YIELD, schools: { draws: ['foul'], punishes: ['nerve'] }, teaches: 'What it costs to have been seen.',
    scaling: 'Health 40, and 6 more a level. Every blow 1 heavier a level.', spoils: { slain: 'A purse of small coin, all of it meant for barkeepers.', broken: 'She pays you to forget her face. You had not seen it.' },
    end: { slain: 'Tervesse is dead. The notebook has eleven pages on you. They are fair.', broke: 'Tervesse shuts the notebook and is gone among the people.' } });
  hunter('h-household', 'ateathistable', { name: 'The Dead Lord’s Household', plural: true, stage: 3, fig: 'man-at-arms', plain: 'e_allatonce', band: 5,
    line: 'A steward, two grooms, a cook, and the boy. All of them sworn.',
    habit: 'A band of 5 with a shared Health bar. Most of their cards count the members still standing. At His Table makes every later attack 1 stronger.',
    twist: 'Every fifth of their Health that you take puts 1 of them down, and all their numbers with him. Strike hard in the first rounds.',
    plays: 'The enemies play 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemies go over to a harder order. The enemies do not break.',
    body: [50, 8], breakAt: 0, natures: ['fearless'], schools: { draws: ['company'], punishes: ['fear'] }, teaches: 'That a lord is also what he fed.',
    scaling: 'Health 50, and 8 more a level. Every attack 1 stronger a level.', spoils: { slain: 'What they had saved between them.', broken: 'They do not break.' },
    end: { slain: 'The household is dead. The boy ran. Somebody has to tell it.' } });
  hunter('h-ulden', 'keptback', { name: 'Ulden the Exact', fig: 'magistrate', plain: 'e_fine',
    line: 'He has your word here, in writing, with the date.',
    habit: 'The enemy counts what you hold back. What You Kept Back deals 3 more damage for each card left in your hand when the round ends. He also takes coin, and adds Debts to your deck for this fight.',
    twist: 'In a round with What You Kept Back, play your hand empty, cheap cards first. Hold cards in another round.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy plays weak cards, seldom gets away, and gives you more if you let it go.',
    body: [46, 8], breakAt: 20, yields: YIELD, schools: { draws: ['tempo'], punishes: ['nerve'] }, teaches: 'To empty your hand.',
    scaling: 'Health 42, and 7 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The strongbox. It holds other people’s promises, and a little coin.', broken: 'He writes the debt off, and initials it.' },
    end: { slain: 'Ulden is dead. The page with your name on it is blotted now.', broke: 'Ulden strikes a line through your name, very straight, and goes.' } });
  hunter('h-uthe', 'leftitopen', { name: 'Uthe Cold-Hand', stage: 3, fig: 'barrow-wight', plain: 'e_chill', natures: ['dead'],
    line: 'He was at rest. He wants the thing back, or the peace. Either would do.',
    habit: 'The enemy fills your deck with Grave-Rot and Dread for this fight. You Left It Open deals a heavy blow and heals him if a Burden is still in your hand at the end of the round.',
    twist: 'You can see in your hand whether You Left It Open will strike. If it will, keep Guard. If it will not, it is a free round for you.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. The enemy does not break.',
    body: [52, 9], breakAt: 0, schools: { draws: ['faith'], punishes: ['curse'] }, teaches: 'To put the stone back.',
    scaling: 'Health 52, and 9 more a level. Every blow 1 heavier a level.', spoils: { slain: 'What was put into the grave with him.', broken: 'He does not break.' },
    end: { slain: 'Uthe lies down again. This time you put the stone back.' } });
  hunter('h-cynewulf', 'bothcheeks', { name: 'Cynewulf the Barefoot', fig: 'hedge-priest', plain: 'e_pilgrimstaff', natures: ['fearless'],
    line: 'He has walked after eleven sinners. Nine came back with him.',
    habit: 'The enemy heals himself with Prayer, and holds out The Other Cheek. If you attack in that round, he strikes through your Guard. If you do not, he loses 6 Health.',
    twist: 'In a round with The Other Cheek, do not attack. Gain Guard, draw cards, or lay a curse, and he pays for it himself.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy makes a last stand and never gets away.',
    body: [48, 8], breakAt: 8, yields: YIELD, schools: { draws: ['faith'], punishes: ['quick'] }, teaches: 'To do nothing, once, on purpose.',
    scaling: 'Health 48, and 8 more a level. Every blow 1 heavier a level.', spoils: { slain: 'A begging bowl with four coins in it. And a hard look from the next priest.', broken: 'He empties the alms bowl into your hands, and blesses you for it.' },
    end: { slain: 'Cynewulf the Barefoot is dead. His feet are the cleanest thing about him.', broke: 'Cynewulf kneels, gets up, and walks back the way he came.' } });
}

// ------------------------------------------------------------------------------------------------------------------- their plans (how a plan is written: foe-scripts.js)
function scripts(api) { const { s, cards } = api;
  s('h-harka', { turn: ['strike brace', 's_nosleep guard', 'j4_rested e_jostle', 's_nosleep brace +e_closein'], hurt: ['s_nosleep brace', 'e_harder guard', 's_nosleep e_jostle', 'j4_rested brace'], late: { from: 7, rows: ['s_nosleep shieldarm', 'hew brace', 's_nosleep strike e_outlast'] }, more: 'strike brace e_jostle' });   /* DECKS */ // she never sits down, and you had better not either: a round without an attack of yours is paid for in the next
  s('h-madoss', { turn: ['e_latch e_hackles', 's_giventongue brace', 'e_net wf_rundown', 's_giventongue e_closeranks +e_latch'], hurt: ['e_latch e_worry', 's_giventongue brace', 'e_net e_bite', 's_giventongue e_hackles'], more: 'e_latch brace e_net' }); /* WOLFSKIN B: wf_rundown */   // a bite, and then all of them where it bleeds
  s('h-bastane', { turn: ['lunge parry', 's_worthalive e_fade', 'e_net strike', 's_worthalive brace +e_clapirons'], hurt: ['s_worthalive parry', 'e_net lunge', 'e_stophit brace', 's_worthalive e_clapirons'], late: { from: 7, rows: ['s_worthalive e_hemmed', 'e_stophit parry', 'lunge e_clapirons brace'] }, more: 'strike brace e_net' });
  s('h-raedwulf', { turn: ['lunge e_shieldwait', 's_secondpass brace', 'x_byorder strike', 's_secondpass e_jostle +parry'], hurt: ['s_secondpass e_jostle', 'hew brace', 's_secondpass strike', 'e_hooves guard'], more: 'strike brace e_jostle' });             // rides past, and turns
  s('h-tervesse', { turn: ['e_shiv s_nameknown', 'e_hardquestion x_cutpurse', 's_nameknown e_fade', 'twist brace +e_coated'], hurt: ['s_nameknown twist', 'e_hardquestion e_shiv', 's_nameknown e_wishill brace', 'e_finish e_fade'], more: 'e_shiv brace e_hardquestion' });   // takes the Nerve first, and the rest after it
  s('h-household', { turn: ['e_setspears e_cudgel', 's_ateathistable e_allatonce', 'j4_doors strike', 'e_allatonce e_jostle'], hurt: ['e_allatonce e_closeranks', 's_ateathistable e_finish', 'e_allatonce e_setspears', 'e_cudgel e_cudgel guard'], late: { from: 7, rows: ['e_allatonce e_closeranks y_stand', 's_ateathistable e_finish guard', 'e_allatonce e_setspears e_jostle'] }, more: 'e_cudgel e_closeranks e_jostle' });   /* DECKS */
  s('h-ulden', { turn: ['e_fine strike', 's_keptback guard', 'e_lien e_hardquestion', 's_keptback brace +e_fine'], hurt: ['s_keptback e_hardquestion', 'e_lien brace', 's_keptback e_fine', 'e_punish guard'], more: 'strike brace e_hardquestion' });                      // fills the hand with paper, and then asks what is in it
  s('h-uthe', { turn: ['e_chill e_wishill', 's_leftitopen brace', 'e_grip e_dragdown e_knit', 's_leftitopen e_wishill +e_dirge'], hurt: ['s_leftitopen e_wishill', 'e_dragdown e_gravedust e_knit', 's_leftitopen brace', 'e_dirge guard'], late: { from: 7, rows: ['s_leftitopen e_wishill e_knit', 'e_dragdown e_outlast brace', 's_leftitopen e_dirge guard'] }, more: 'e_chill brace e_wishill' });
  s('h-cynewulf', { turn: ['e_pilgrimstaff e_prayer', 's_bothcheeks brace', 'e_sermon guard', 's_bothcheeks e_hardquestion +e_chant'], hurt: ['s_bothcheeks e_prayer', 'e_rod brace', 's_bothcheeks e_sermon', 'e_sermon e_prayer'], more: 'e_pilgrimstaff brace e_hardquestion' });
}

// ------------------------------------------------------------------------------------------------------------------- what they say in a fight
function voices(api) { const { FOES } = api, L = (id, o) => { FOES[id] = Object.assign({ nature: 'living' }, o); };
  L('h-harka', { start: ['There you are. Stand up. I will not do it sitting.', 'I counted the nights. You can count the blows.'],
    hurt: ['He hit harder than that when we were children.', 'Go on. I am awake.'], blow: ['That one is from my mother.', 'You are tired. I am past tired.'],
    low: ['Now you know how he lay.', 'Do not shut your eyes. Look at me.'],
    dies: ['Good. Now I can lie down.', 'Is it dark yet? Tell me it is dark.'], wins: ['It is done. Why am I still awake.', 'Lie there. He lay there a day and a night.'] });
  L('h-madoss', { start: ['There. Hold still for the dogs, it is kinder.', 'Good girl. That is the one. That is the one.'],
    hurt: ['Mind the bitch! She is worth more than you.', 'Back! Back, and round.'], blow: ['They have the taste of it now.', 'See? She never lets go. I never taught her that.'],
    low: ['Leave them the face. They want the face.', 'Easy, now. Easy. Nearly down.'], breaks: ['Off! Off! Heel, all of you. We are going home.'],
    dies: ['Somebody feed them.', 'Not the dogs. They only follow.'], wins: ['Leave it. Leave it! Good dogs.', 'A long way, for that.'] });
  L('h-bastane', { start: ['Nothing personal. I shall need you to walk, though.', 'We can both be home by the feast. Think about it.'],
    hurt: ['That was a good coat.', 'You will only make it cost more.'], blow: ['I do hate it when they make me.', 'Mind the ribs. They pay by weight.'],
    low: ['There, now. Wrists together, please.', 'Sit. I have broth. You will want to look well.'], breaks: ['Enough. They are not paying me for this.'],
    dies: ['It was a good price, too. Round.', 'I was going to stop after you. One always says that.'], wins: ['Gently with that one. That one is money.', 'Put a blanket on it. It is a long road.'] });
  L('h-raedwulf', { start: ['You killed my lord. I have the honour to return it.', 'Set your feet. I shall only say it once.'],
    hurt: ['Steady. Steady, girl.', 'He taught me that parry. He was slow with it too.'], blow: ['And round again.', 'That is for the hall.'],
    low: ['Ask for a priest. There is time for that.', 'Get up. I do not ride down the kneeling.'], breaks: ['My lord is dead. Then there is nowhere to ride to.'],
    dies: ['Open the gate. I bring word.', 'See that the horse is walked.'], wins: ['Reported and done, my lord.', 'Nobody will hear of it. There is nobody left to tell.'] });
  L('h-tervesse', { start: ['You drink with your left hand. Everybody remembered that.', 'Do sit down. No? They said you would not.'],
    hurt: ['Nobody mentioned that you could do that.', 'I shall have to write that in.'], blow: ['You always step back. The girl at the inn told me.', 'Under the scar. It never did close well.'],
    low: ['You are thinking of the door. There is no door.', 'Tell me the rest. It will pass the time.'], breaks: ['You were never here. Neither was I.'],
    dies: ['One more question.', 'So that is how. I had wondered.'], wins: ['Aged as stated. Hair as stated.', 'They will be sorry at the inn. You tipped.'] });
  L('h-household', { start: ['That is the one. Lay the table, somebody.', 'We have come about the lord.'],
    hurt: ['Close in. Close in, there are fewer of us.', 'The cook is down. God, the cook.'], blow: ['He had us at his own fire.', 'That one was for the bread. All of it.'],
    low: ['All together now. As at the harvest.', 'Let the boy do it. He is owed.'],
    dies: ['Who will see to the hall.', 'Tell him we laid it. All the places.'], wins: ['Now home. Whatever that is now.', 'Somebody say the grace.'] });
  L('h-ulden', { start: ['The date has passed. I have come about the rest.', 'You gave your word. I have it with me.'],
    hurt: ['That will be entered.', 'Blood on the page. It is still legible.'], blow: ['That is the first part of the sum.', 'With costs.'],
    low: ['We are nearly in balance.', 'And what is that in your hand? Everything, please.'], breaks: ['Written off. It happens. Sign nothing.'],
    dies: ['It does not add up. Let me see that again.', 'Put down the hour, somebody. It should be entered.'], wins: ['Settled in full.', 'I shall need no signature.'] });
  L('h-uthe', { nature: 'dead', start: ['*He holds out one hand, open, and waits.*', 'Cold. You left it open. It is cold.'],
    hurt: ['*Earth runs out of him, dry and fine.*', '*He looks at the place as if it were somebody else’s.*'], blow: ['Give.', '*His hand goes in without any hurry.*'],
    low: ['Lie down. There is room now.', '*He moves over, as if to make space.*'],
    dies: ['Close it.', '*He folds his hands himself.*'], wins: ['*He takes you by the ankle, and walks back.*', 'Warm. For a while.'] });
  L('h-cynewulf', { start: ['Peace. I have walked a long way to say that.', 'Put it back, or put it down. I am in no hurry.'],
    hurt: ['Yes. I had that coming, and so had you.', 'Again, if it helps you.'], blow: ['That was not anger. I gave that up.', 'It weighs more than it looks, a sin.'],
    low: ['Kneel now. You are halfway there.', 'I will walk slowly. We have the whole way back.'], breaks: ['I have walked far enough. Here, then.'],
    dies: ['Mind the thorns, going home.', 'Oh. It is not far at all.'], wins: ['Up. Lean on me. There is a door they will open.', 'Buried where it happened. Barefoot, as is fitting.'] });
}

const api = { IDS, CARDS, foes, scripts, voices };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Hunters = api;
})(typeof self !== 'undefined' ? self : this);
