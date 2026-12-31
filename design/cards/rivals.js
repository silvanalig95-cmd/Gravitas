// Gravitas — the rivals: nine wanderers who live as you do (design/world/living/WANDERERS.md). They take errands, empty camps, buy what you wanted, get hurt, and die.
// This file is what they are in a fight: nine enemies with a deck like a player's, their cards and trophies, their plans, and what they say.
// How they live on the map is play/game/data/wanderers.js and play/game/wanderers.js. It is one file so that it can be read whole. The catalogues take their part of it with one marked line each:
//   design/cards/foes.js          require('./rivals.js').foes(...)      the signature cards, the trophies, the nine enemies
//   design/cards/foe-scripts.js   require('./rivals.js').scripts(...)   their plans, and what a card of your schools says when a rival holds it
//   design/cards/voices.js        require('./rivals.js').voices(...)    what they say in a fight
// Each rival fights in one of your own schools, and plays its cards: 2 or 3 a round. Each has one signature card that asks a question of its own:
//   Ingeld     heavy    are you above half your Health?            Faucane   counter   how often do you hit, and dare you wait?
//   Yrsa       bleed    do you carry coin?                         Gwinoss   curse     how many cards do you play?
//   Basilene   faith    she stops when you are hurt                Torga     quick     were you hurt in the round before?
//   Pravel     company  he pays with his own men                   Hask      blood     which half of his Health is left?
//   Lamidor    foul     he gives you something. What does it cost?
(function (root) { 'use strict';

const KNOWN = 'The cards it has shown. After one fight, the whole deck.';
const YIELD = 'You lose half your coin, rounded up. Coin the enemy took from you during the fight is not returned.';
const IDS = ['r-ingeld', 'r-yrsa', 'r-faucane', 'r-gwinoss', 'r-basilene', 'r-torga', 'r-pravel', 'r-hask', 'r-lamidor'];

function foes(api) { const { cards, foes } = api;
  // a signature card and its trophy bear one name
  const pair = (id, of, name, S, T) => {
    cards['s_' + id] = Object.assign({ id: 's_' + id, name, kind: 'signature', school: 'enemy', enemy: true, of }, S);
    cards['t_' + id] = Object.assign({ id: 't_' + id, name, kind: 'trophy', school: 'trophy', of, tier: 2 }, T); };

  pair('bythehead', 'r-ingeld', 'Paid by the Head',
    { type: 'attack', text: 'Deals {a8}. If you have half your Health or less, the enemy deals {a17} instead.', fx: [['if', 'youHurt', [['hit', 17]], [['hit', 8]]]], flavour: 'The reeve pays for the head. The rest he may leave where it is.' },
    { type: 'attack', cost: 1, text: 'Deal {a8}. If the enemy has half its Health or less, deal {a16} instead.', fx: [['if', 'foeHalf', [['hit', 16]], [['hit', 8]]]], up: { text: 'Deal {a10}. If the enemy has half its Health or less, deal {a20} instead.', fx: [['if', 'foeHalf', [['hit', 20]], [['hit', 10]]]] }, fits: 'Any deck that has the enemy down to half and wants it over. It does nothing for the first half of the work.', flavour: 'It was his trade. Now you know the price.' });
  pair('purseorskin', 'r-yrsa', 'Purse or Skin',
    { type: 'attack', text: 'If you carry 8 coin or more, you lose [8] coin and the enemy gains {g8} Guard. If you carry less, the enemy deals {a7} and you gain [4] **Bleed**.', fx: [['if', { coin: 8 }, [['coin', -8], ['guard', 8]], [['hit', 7], ['bleed', 4]]]], flavour: 'She asks once. It saves on whetting.' },
    { type: 'attack', cost: 1, text: 'Deal {a5}. If the enemy has **Bleed**, gain [2] coin. If it has none, the enemy gains [5] **Bleed**.', fx: [['hit', 5], ['if', 'foeBleeding', [['coin', 2]], [['bleed', 5]]]], up: { text: 'Deal {a7}. If the enemy has **Bleed**, gain [3] coin. If it has none, the enemy gains [7] **Bleed**.', fx: [['hit', 7], ['if', 'foeBleeding', [['coin', 3]], [['bleed', 7]]]] }, fits: 'The Opened Vein, which has it bleed first and pay after.', flavour: 'Hers now by right of inheritance. Yours, that is.' });
  pair('afteryou', 'r-faucane', 'After You',
    { type: 'guard', text: '**Reads you**. The enemy gains {g7} Guard. If you do not attack this round, your first attack next round deals [6] more damage. If you attack [2] or more times this round, the enemy deals {a13}.', fx: [['guard', 7], ['if', 'noAttack', [['onceNext', 6]], [['if', { attacks: 2 }, [['hit', 13]], []]]]], flavour: 'He holds the door with one hand.' },
    { type: 'guard', cost: 1, text: 'Gain {g7} Guard. Your first attack next round deals [6] more damage.', fx: [['guard', 7], ['onceNext', 6]], up: { text: 'Gain {g9} Guard. Your first attack next round deals [9] more damage.', fx: [['guard', 9], ['onceNext', 9]] }, fits: 'The Wall, and any deck with one large attack to save it for.', flavour: 'Manners are a guard like any other.' });
  pair('everyknot', 'r-gwinoss', 'Every Knot',
    { type: 'curse', text: '**Reads you**. You gain {h1} **Hex**, and [1] more for each 2 cards you play this round (up to [4] more).', fx: [['hex', [1, 'played', .5, 4]]], flavour: 'She ties while you are busy. Be less busy.' },
    { type: 'curse', cost: 1, text: 'The enemy gains {h3} **Hex**, and [1] more for each 2 cards you have played this round (up to [4] more).', fx: [['hex', [3, 'played', .5, 4]]], up: { text: 'The enemy gains {h4} **Hex**, and [1] more for each 2 cards you have played this round (up to [5] more).', fx: [['hex', [4, 'played', .5, 5]]] }, fits: 'The Withering, in a deck of many cheap cards. Play it last.', flavour: 'The college burned the thread. She had learned it by heart.' });
  pair('putitdown', 'r-basilene', 'Put It Down',
    { type: 'attack', text: 'Deals {a14}. If you have half your Health or less, the enemy deals nothing with this card. You lose [1] Nerve instead, and the enemy heals [5] Health.', fx: [['if', 'youHurt', [['nerve', -1], ['heal', 5]], [['hit', 14]]]], flavour: 'She would rather you put the sword down. She has carried enough dead men.' },
    { type: 'guard', cost: 1, text: 'Gain {g7} Guard. The enemy gains {f2} **Fear**. If the enemy has half its Health or less, it gains {f5} **Fear** instead.', fx: [['guard', 7], ['if', 'foeHalf', [['fear', 5]], [['fear', 2]]]], up: { text: 'Gain {g9} Guard. The enemy gains {f3} **Fear**. If the enemy has half its Health or less, it gains {f7} **Fear** instead.', fx: [['guard', 9], ['if', 'foeHalf', [['fear', 7]], [['fear', 3]]]] }, fits: 'The Black Name, and whoever would rather see the enemy walk away.', flavour: 'Said quietly, to somebody bleeding. It works more often than you think.' });
  pair('atease', 'r-torga', 'When You Are at Ease',
    { type: 'attack', text: 'Deals {a6}. If you lost no Health last round, the enemy deals {a14} instead.', fx: [['if', 'lostLast', [['hit', 6]], [['hit', 14]]]], flavour: 'She lets a quiet hour pass first. Then a second one.' },
    { type: 'attack', cost: 1, text: 'Deal {a8}. If you lost no Health last round, draw [2] cards.', fx: [['hit', 8], ['if', '!lostLast', [['draw', 2]]]], up: { text: 'Deal {a11}. If you lost no Health last round, draw [2] cards.', fx: [['hit', 11], ['if', '!lostLast', [['draw', 2]]]] }, fits: 'The Wall and the Cold Hand: whoever ends a round whole has the next one richer.', flavour: 'Quiet is when the work is done.' });
  pair('eventrade', 'r-pravel', 'An Even Trade',
    { type: 'attack', text: 'The enemy loses [5] Health. Deals {a4}, and [3] more for each member of the band still standing.', fx: [['pay', 5], ['hit', [4, 'men', 3]]], flavour: 'He knows what each man cost him. He has it written down.' },
    { type: 'attack', cost: 1, text: 'Deal {a9}, and [4] more for each follower with you (up to [8] more). You lose [2] Health.', fx: [['pay', 2], ['hit', [9, 'followers', 4, 8]]], up: { text: 'Deal {a12}, and [4] more for each follower with you (up to [8] more). You lose [2] Health.', fx: [['pay', 2], ['hit', [12, 'followers', 4, 8]]] }, fits: 'The Company, with somebody beside you to pay for.', flavour: 'Three of his men for one of yours. He offered it as a kindness.' });
  pair('owedground', 'r-hask', 'Owed to the Ground',
    { type: 'attack', text: 'If the enemy has more than half its Health, the enemy loses [5] Health and deals {a9}. If it has half its Health or less, the enemy deals {a16}.', fx: [['if', 'foeHurt', [['hit', 16]], [['pay', 5], ['hit', 9]]]], flavour: 'They dug him a grave, and he climbed out of it. He pays it back by the hour.' },
    { type: 'attack', cost: 1, text: 'If you have more than half your Health, you lose [4] Health and deal {a14}. If you have half your Health or less, deal {a16} and lose none.', fx: [['if', 'youHurt', [['hit', 16]], [['pay', 4], ['hit', 14]]]], up: { text: 'If you have more than half your Health, you lose [4] Health and deal {a18}. If you have half your Health or less, deal {a21} and lose none.', fx: [['if', 'youHurt', [['hit', 21]], [['pay', 4], ['hit', 18]]]] }, fits: 'The Red Price, and any night that has already gone badly.', flavour: 'The grave is still open. It is only waiting for somebody of the right size.' });
  pair('letmehelp', 'r-lamidor', 'Let Me Help',
    { type: 'trick', text: 'Next round you have [1] more Effort. At the end of next round, you lose [9] Health. Guard does not block this loss.', fx: [['effortNext', 1], ['doom', 1, 9]], flavour: 'He uncorks it for you. He is always so quick with the cork.' },
    { type: 'trick', cost: 1, text: 'Next round you have [1] more Effort. At the end of next round, the enemy loses [7] Health. Guard does not block this loss.', fx: [['effortNext', 1], ['doom', 1, 7]], up: { text: 'Next round you have [1] more Effort. At the end of next round, the enemy loses [11] Health. Guard does not block this loss.', fx: [['effortNext', 1], ['doom', 1, 11]] }, fits: 'The Foul Hand, and every deck with a dear card to play next round.', flavour: 'He was right about one thing. People do say thank you.' });

  const rival = (id, sig, o) => { foes[id] = Object.assign({ name: '', stage: 2, role: 'gatekeeper', breakAt: 0, natures: [], pace: 2, hand: ['s_' + sig, o.plain], mind: 'cycle', grow: 1, deck: [], adds: [], signature: 's_' + sig, trophy: 't_' + sig, signatures: [['s_' + sig, 't_' + sig]], from: 0, yields: YIELD,
    knownAfter: KNOWN, offer: { chance: .5, risk: 'None. It is the first card of the fight.' }, origin: 'the living map, step 4', rival: true }, o); };

  rival('r-ingeld', 'bythehead', { name: 'Ingeld Landless', fig: 'hedge-knight', plain: 'strike',
    line: 'He had four farms and a mill in Aldricmark. He has the sword still.',
    habit: 'The enemy fights with heavy attacks: at most 1 large one each round, with Guard beside it. Paid by the Head deals about twice its damage once you have half your Health or less.',
    twist: 'Stay above half your Health, and this enemy is an ordinary swordsman. Heal or keep Guard before you come near half, and not after.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy falls back behind Guard, and gets away more easily with every round.',
    body: [43, 8], breakAt: 18, schools: { draws: ['heavy'], punishes: ['blood'] }, teaches: 'That half your Health is a line somebody else can see.',
    scaling: 'Health 39, and 7 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The coin that he carried.', broken: 'He pays for his life, as he would have made you pay.' },
    end: { slain: 'Ingeld Landless is dead. Nobody will ask for the farms now.', broke: 'Ingeld lowers the point, bows, and goes.' } });
  rival('r-yrsa', 'purseorskin', { name: 'Yrsa Eel-Knife', fig: 'cutpurse', plain: 'gash',
    line: 'Gutted eels at nine on the Reaver Coast. Found that the wrist is the same.',
    habit: 'The enemy makes you bleed, and her other cards count the Bleed. Purse or Skin takes 8 coin from you. If you carry less than 8, it deals damage and makes you bleed.',
    twist: 'Coin is a shield here: as long as you carry 8, her best card costs you money and no blood. A Cut for Every Step and Blood on the Floor grow with the Bleed on you, and Open It Again counts your attacks. So attack with few, large cards.',
    plays: 'The enemy plays 2 cards each round. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy plays weak cards, seldom gets away, and gives you more if you let it go.',
    body: [45, 7], breakAt: 19, schools: { draws: ['bleed'], punishes: ['blood'] }, teaches: 'What a full purse is good for.',
    scaling: 'Health 41, and 6 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The coin that she carried. Some of it may have been yours.', broken: 'She throws a thing one way and runs the other.' },
    end: { slain: 'Yrsa Eel-Knife is dead. The knife is cleaner than she was.', broke: 'Yrsa throws you what she was holding and is over the wall.' } });
  rival('r-faucane', 'afteryou', { name: 'Faucane the Courteous', fig: 'duelist', plain: 'lunge',
    line: 'Struck from the fencing guild at Valosse for being right.',
    habit: 'Every second round asks how often you attack. After You answers 2 or more attacks with a heavy one. If you do not attack in that round, your next first attack is 6 stronger.',
    twist: 'In a round with After You, attack once or not at all. Save a large attack for the round after it.',
    plays: 'The enemy plays 2 cards each round. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy falls back behind Guard, and gets away more easily with every round.',
    body: [36, 7], breakAt: 16, schools: { draws: ['counter', 'heavy'], punishes: ['quick'] }, teaches: 'That a round without an attack can be worth 6 damage.',
    scaling: 'Health 33, and 6 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The coin that he carried, sorted by size.', broken: 'He concedes the bout, pays, and thanks you for it.' },
    end: { slain: 'Faucane the Courteous is dead. He said “after you”, and was wrong.', broke: 'Faucane salutes with the blade, and concedes.' } });
  rival('r-gwinoss', 'everyknot', { name: 'Gwinoss Black-Thread', fig: 'bog-witch', plain: 'vein',
    line: 'Read at the college in Hendreth until they found out what.',
    habit: 'The enemy lays Hex on you, and other cards count it. Every Knot lays 1 Hex, and 1 more for each 2 cards you play in that round.',
    twist: 'In a round with Every Knot, play 1 or 2 dear cards and leave the cheap ones. She has little Guard, so a short fight is the best cure. In the round of At Both Ends you lose 1 Health for each Hex on you.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy plays weak cards, seldom gets away, and gives you more if you let it go.',
    body: [46, 7], breakAt: 19, schools: { draws: ['curse'], punishes: ['quick', 'nerve'] }, teaches: 'That a card played is not always a card gained.',
    scaling: 'Health 42, and 6 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The coin that she carried, in a knotted cloth.', broken: 'She cuts one knot, drops the purse, and is gone.' },
    end: { slain: 'Gwinoss Black-Thread is dead. One of the knots comes undone by itself.', broke: 'Gwinoss cuts the thread and backs away.' } });
  rival('r-basilene', 'putitdown', { name: 'Sister Basilene', fig: 'abbess', plain: 'e_rod',
    line: 'Her house at Thessane burned. She did not wait for it to be built again.',
    habit: 'The enemy gains Guard, heals, and attacks with a staff. Put It Down is her hardest attack. If you have half your Health or less, it deals no damage: you lose 1 Nerve and she heals.',
    twist: 'She is dangerous while you are well, and holds back when you are hurt. Bring her down in few large rounds, because small damage is healed again.',
    plays: 'The enemy plays 2 cards each round. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy falls back behind Guard, and gets away more easily with every round.',
    body: [42, 8], breakAt: 19, schools: { draws: ['faith'], punishes: ['fear', 'nerve'] }, teaches: 'That mercy is also a way to win a fight.',
    scaling: 'Health 38, and 7 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The alms that she carried. They were meant for somebody.', broken: 'She gives you the alms bag without a word.' },
    end: { slain: 'Sister Basilene is dead. Somebody on the road will wait for her.', broke: 'Sister Basilene puts her own staff down. “Enough, then.”' } });
  rival('r-torga', 'atease', { name: 'Torga Snow-Foot', fig: 'hound-keeper', plain: 'leftright',
    line: 'Walked out of Varsk in midwinter. The four sent after her did not walk back.',
    habit: 'The enemy attacks with several small attacks and keeps out of reach. When You Are at Ease deals more than twice its damage if you lost no Health in the round before.',
    twist: 'A round without a scratch is what she waits for. Before a round with When You Are at Ease, let 1 or 2 small points of damage through, or keep Guard for 14.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy gains no Guard and tries to get away at once.',
    body: [42, 7], breakAt: 18, schools: { draws: ['quick', 'counter'], punishes: ['counter'] }, teaches: 'That perfect defence can be a mistake.',
    scaling: 'Health 38, and 6 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The coin that she carried, and hardly any.', broken: 'She leaves a mark on a stone and is gone in the trees.' },
    end: { slain: 'Torga Snow-Foot is dead. Snow would have covered her.', broke: 'Torga is gone between the trees. She has left you a mark on a stone, and it points somewhere.' } });
  rival('r-pravel', 'eventrade', { name: 'Pravel and His Three', fig: 'sergeant', band: 4, plain: 'hiredspear',
    line: 'A sergeant of Sevar with three men left of sixty. He has not disbanded them.',
    habit: 'A band of 4 with a shared Health bar. An Even Trade costs the band 5 Health and deals 3 damage for each member still standing. Their Guard counts the members as well.',
    twist: 'Every member you put down makes all their cards weaker, so the first quarter of their Health is worth more than the last. An Even Trade does part of your work.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy falls back behind Guard, and gets away more easily with every round.',
    body: [48, 8], breakAt: 21, schools: { draws: ['company'], punishes: ['curse'] }, teaches: 'Bands: damage dealt early is damage saved later.',
    scaling: 'Health 44, and 7 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The pay chest. It was three weeks behind.', broken: 'He counts the men he has left, and gives you the pay chest.' },
    end: { slain: 'Pravel is dead, and his three with him. The company is dissolved.', broke: 'Pravel calls them off. “That is enough. Fall in.”' } });
  rival('r-hask', 'owedground', { name: 'Hask the Unburied', fig: 'flagellant', plain: 'headbutt',
    line: 'The Old Folk put him in a barrow. He came out on the third day, and not better.',
    habit: 'The enemy spends his own Health to attack. Owed to the Ground costs him 5 Health above half. At half Health or less it costs him nothing and deals much more.',
    twist: 'He is worst at half Health. Stop above it, gather a large round, and carry him through the lower half quickly. He does not break.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. The enemy does not break.',
    body: [47, 8], breakAt: 0, schools: { draws: ['blood', 'heavy'], punishes: ['quick'] }, teaches: 'That an enemy at half can be worse than a whole one.',
    scaling: 'Health 47, and 8 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The coin that he carried. There is earth on it.' },
    end: { slain: 'Hask is dead, for the second time. This one should hold.' } });
  rival('r-lamidor', 'letmehelp', { name: 'Lamidor the Helpful', fig: 'hired-blade', plain: 'knee',
    line: 'Knows a shorter way, a better inn, and what you owe him for it.',
    habit: 'The enemy gives you things. Let Me Help gives you 1 more Effort in the next round, and takes 9 Health at the end of it. The other cards crowd you, poison you, and lay caltrops in your deck.',
    twist: 'His poison comes after a fixed time and no Guard stops it. The extra Effort is real, so use it. The faster he is down, the fewer debts fall due.',
    plays: 'The enemy plays 2 cards each round, and 3 in some. The rounds come in a fixed order. At half Health or less the enemy goes over to a harder order. Once broken, the enemy plays weak cards, seldom gets away, and gives you more if you let it go.',
    body: [44, 7], breakAt: 19, schools: { draws: ['foul', 'curse'], punishes: ['faith'] }, teaches: 'To read what a gift costs.',
    scaling: 'Health 40, and 6 more a level. Every blow 1 heavier a level.', spoils: { slain: 'The coin that he carried, from many purses.', broken: 'He turns out his pockets, and is so very sorry.' },
    end: { slain: 'Lamidor is dead. Several people will be glad, and a few will look for their money.', broke: 'Lamidor turns out his pockets, talking, and runs.' } });
}

// ------------------------------------------------------------------------------------------------------------------- their plans (how a plan is written: foe-scripts.js)
function scripts(api) { const { s, cards } = api;
  s('r-ingeld', { turn: ['overhand brace', 's_bythehead guard>shieldarm', 'sunder strike +y_lowsun', 'hew brace'], hurt: ['hew parry', 's_bythehead brace y_lowsun', 'cleave brace', 'sunder s_bythehead', 'parry strike'], more: 'brace y_lowsun strike' });   /* DECKS */ // one large blow at a time, and the axe for whoever is half down
  s('r-yrsa', { turn: ['s_purseorskin nick', 'j4_again e_fade', 'followblood brace +nick', 'j4_step bloodfloor'], hurt: ['gash e_slip', 'j4_step bloodfloor', 's_purseorskin twist', 'e_cornered nick'], more: 'nick brace e_fade' });   /* DECKS */ // opens you, and counts: first the attacks you make, and then what runs out. One large attack, and she has little to count
  s('r-faucane', { turn: ['s_afteryou brace', 'lunge parry', 'e_getinside inandout', 's_afteryou lunge>cutcover', 'e_stophit guard'], hurt: ['s_afteryou lunge', 'e_getinside parry', 'e_stophit s_afteryou', 'cleanstroke brace'], more: 'inandout brace y_lowsun' });   /* DECKS */ // every second round he waits for you
  s('r-gwinoss', { turn: ['s_everyknot vein', 'wardsign tally', 'j4_names brace', 'j4_ends vein +wardsign'], hurt: ['layiton wardsign', 'tally vein', 's_everyknot blight brace', 'tally wardsign', 'vein s_everyknot'], more: 'vein wardsign brace' });   /* DECKS */ // Hex first, and more of it the busier you are; then she pays a little blood and calls all of it in at once. That is the round to have little of it on you
  s('r-basilene', { turn: ['e_prayer strike', 's_putitdown brace', 'e_rod shieldarm', 'e_sermon guard +e_chant'], hurt: ['e_prayer e_rod', 's_putitdown shieldarm', 'cutcover e_prayer', 'e_sermon parry'], more: 'strike brace e_prayer' });   /* DECKS */
  s('r-torga', { turn: ['leftright e_strew', 's_atease brace', 'e_snapshot inandout', 'leftright>flurry parry'], hurt: ['flurry brace', 's_atease e_strew', 'e_snapshot e_fade', 's_atease y_lowsun', 'needlework e_slip brace'], more: 'inandout brace e_strew' });   /* DECKS */
  s('r-pravel', { turn: ['hiredspear e_setspears', 's_eventrade e_jostle', 'e_allatonce e_order>e_dressranks', 'levy e_closeranks +e_jostle', 'crossbowman brace'], hurt: ['levy e_closeranks', 'e_allatonce hiredspear', 's_eventrade guard', 'crossbowman e_setspears brace'], more: 'strike e_closeranks e_jostle' });
  s('r-hask', { turn: ['s_owedground brace', 'headbutt e_dirt', 'redhand guard', 'bleedfor>drain brace +e_dirt'], hurt: ['s_owedground brace', 'drain e_dirt', 's_owedground headbutt', 'redhand drain brace'], more: 'brace e_dirt headbutt' });
  s('r-lamidor', { turn: ['s_letmehelp e_shiv', 'e_coated somebodyelse', 'knee e_slowpoison', 'inandout e_strew +e_shiv'], hurt: ['s_letmehelp e_coated', 'e_slowpoison somebodyelse', 'e_cornered e_dirt', 's_letmehelp knee', 'e_shiv e_slip'], more: 'e_shiv brace e_strew' });
  Object.assign(cards, {   // what a card of your schools says when a rival holds it
    overhand: 'Deals {a17}.', sunder: 'You lose all your Guard. The enemy deals {a6}.', hew: 'Deals {a20}.',
    nick: 'Deals {a2}. You gain [2] **Bleed**.', followblood: 'Deals {a6}, and [1] more for each **Bleed** on you (up to [10] more).', bloodfloor: 'The enemy gains {g5} Guard, and [1] more for each **Bleed** on you (up to [10] more).',
    vein: 'Deals {a6}. You gain {h1} **Hex**.', wardsign: 'The enemy gains {g6} Guard. You gain {h1} **Hex**.', tally: 'Deals {a4}, and [1] more for each **Hex** on you (up to [10] more).', layiton: 'You gain {h7} **Hex**.',
    leftright: 'Deals {a4} [2] times.', needlework: 'Deals {a2} [4] times.', flurry: 'Deals {a5} [3] times.',
    hiredspear: 'Deals {a9}.', levy: 'Deals {a10}. The enemy gains {g10} Guard.', crossbowman: 'Deals {a11}.',
    headbutt: 'The enemy loses [2] Health. Deals {a9}.', redhand: 'Deals {a8}. If you lost Health last round, the enemy deals {a12} instead.', bleedfor: 'The enemy loses [3] Health. Deals {a17}.', drain: 'Deals {a13}. The enemy heals [2] Health.',
    somebodyelse: 'The enemy gains {g12} Guard.' });
}

// ------------------------------------------------------------------------------------------------------------------- what they say in a fight
function voices(api) { const { FOES } = api, L = (id, o) => { FOES[id] = Object.assign({ nature: 'living' }, o); };
  L('r-ingeld', { start: ['I have no quarrel with you. I have a price for you.', 'Draw. I will not have it said I came from behind.'],
    hurt: ['My father’s mail. It was good, once.', 'You were taught. By somebody cheap.'], blow: ['That was the mill.', 'And that was the lower farm.'],
    low: ['Kneel, and I will make it one stroke.', 'You are worth more to me now than an hour ago.'], breaks: ['Enough. I will not die for a reeve’s purse.'],
    dies: ['Put the sword in with me. It is all there is.', 'So. Landless, and now without need of any.'], wins: ['Nothing against you. I count by the head.', 'Another. It will not buy back the orchard.'] });
  L('r-yrsa', { start: ['Purse or skin. I have to ask.', 'Stand still. It is quicker, and I am paid the same.'],
    hurt: ['Ha. You have cut fish before.', 'That is my good arm, you sow’s get.'], blow: ['Between the bones. It is always between the bones.', 'See how it runs. It knows the way.'],
    low: ['You are nearly empty. I can hear it.', 'Give me the purse and keep the rest of the blood.'], breaks: ['Take it! Take it and choke.'],
    dies: ['Eels. They never made this noise.', 'Not in the water. Do not put me in the water.'], wins: ['Told you to stand still.', 'Skin, then. You should have said purse.'] });
  L('r-faucane', { start: ['After you. I insist.', 'We might have shared a bottle. Instead, this.'],
    hurt: ['Handsomely done. I had not seen that one.', 'Well struck. Pray do not make a habit of it.'], blow: ['You came twice. One should never come twice.', 'I did say after you.'],
    low: ['Do sit down. Nobody would think less of you.', 'You are bleeding on your cuffs.'], breaks: ['The bout is yours. My compliments.'],
    dies: ['How rude of me. To go first.', 'My gloves are in the bag. They would fit you.'], wins: ['A pleasure. Truly.', 'I shall write to your people, if you had any.'] });
  L('r-gwinoss', { start: ['They burned my book. I had finished it.', 'Go on, be busy. I count better when you are busy.'],
    hurt: ['That will cost you a knot.', 'Fool. You have cut the wrong thread.'], blow: ['There. Now it draws.', 'Do you feel it take up the slack?'],
    low: ['It was tied when you woke. You only walked into it.', 'One more, and it holds without me.'], breaks: ['Keep the purse. The thread stays with me.'],
    dies: ['Do not untie them all at once.', 'I had a page left. One.'], wins: ['Quod erat. Never mind. You had no letters.', 'They will call it a fever.'] });
  L('r-basilene', { start: ['Put it down. I am asking you once, kindly.', 'I have buried enough this month. Do not add to it.'],
    hurt: ['God forgive you. I may need a while.', 'That is my burying arm. Use the other.'], blow: ['I told you to put it down.', 'That one I shall confess.'],
    low: ['Look at you. Sit. Let me see it.', 'It need not go on. You are the one who holds the knife.'], breaks: ['Enough. There is work, and I am tired.'],
    dies: ['There is a child at the mill. Bring bread.', 'So this is where mine is dug.'], wins: ['I will say the words. I know them well by now.', 'You could have put it down.'] });
  L('r-torga', { start: ['You sleep on your left side. I have watched you.', 'You walk loud. Everything has heard you.'],
    hurt: ['Hm.', 'Good. You are awake now.'], blow: ['You had started to breathe easy.', 'That is what quiet is for.'],
    low: ['Lie down in the snow. It gets warm, they say.', 'I can wait. You cannot.'], breaks: ['Not worth the skin.'],
    dies: ['Turn me north.', 'Listen. Nothing. That is good.'], wins: ['Loud to the end.', 'The foxes will have a good week.'] });
  L('r-pravel', { start: ['Company! What is left of it. Form up.', 'We held a ford against better than you.'],
    hurt: ['Close up! Close up. There is room enough.', 'Mark him down. He had a wife at home.'], blow: ['In turn, and together. That is all it is.', 'Good. As in the yard.'],
    low: ['They are done. Do not hurry, and do not talk.', 'Finish it properly. I will have no mess.'], breaks: ['Hold! Fall back. I will not lose another.'],
    dies: ['Dismissed. You are all dismissed.', 'Write that they stood. Write it.'], wins: ['See to the purse. Equal shares, and one for the dead.', 'Fall in. We have a long road yet.'] });
  L('r-hask', { start: ['It was dark, and then it was not. I want it dark.', 'Do you hear them dig? I hear them dig.'],
    hurt: ['Yes. More of that.', '*He laughs, and there is earth in it.*'], blow: ['Now you owe as well.', 'It asks for somebody. It is not particular.'],
    low: ['Go down. It is dry, and nobody talks.', 'Your turn. I kept it open.'],
    dies: ['Oh. There it is.', 'Leave the stone off. Let it rain in.'], wins: ['Not me, then. Again not me.', 'I envy you. Truly.'] });
  L('r-lamidor', { start: ['You look tired. Have a drink of mine.', 'Let me help you with that. No? I shall help anyway.'],
    hurt: ['Now that was unkind, after all I have done.', 'Careful! I bruise.'], blow: ['There. Better out than in.', 'It is the second cup that does it.'],
    low: ['Is it the stomach? It is always the stomach.', 'Sit. I will hold your purse.'], breaks: ['A misunderstanding! Here, take it, take it all.'],
    dies: ['I never touched that well. You must tell them.', 'And I had so many friends.'], wins: ['Rest now. I will see to your things.', 'Did you want this? No? Then I shall.'] });
}

const api = { IDS, foes, scripts, voices };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rivals = api;
})(typeof self !== 'undefined' ? self : this);
