// Gravitas: the numbers and the words of the people on the road and of the rivals (step 4 of the living map). The rules are in ../wanderers.js, the rivals as enemies in
// design/cards/rivals.js, and the design with the reasons in design/world/living/WANDERERS.md. This file is written by hand; build.js puts it into game.js.
(function (root) { 'use strict';

// ======================================================================================================== the numbers
const TUNE = {
  // where people live. A seat is dealt once, when a run begins, among the places so many days of road from where the road begins, the near ones more often. After that nobody asks where you stand
  seat: [1, 15], nearer: 3,
  legs: 22,             // nobody goes further than so many days for one errand of theirs
  before: 12,           // everybody has been on the road for up to so many days when a run begins
  tells: { village: 2, town: 3, city: 4, inn: 3 },   // so many people a place speaks of when you come in
  fades: 18,            // a mark on the map is gone after so many days
  wait: { most: 6, coin: 3 },   // you can wait for somebody who is expected: so many days at most, and what a night costs
  taken: 1 / 3,         // an errand somebody else has done: this share of the coin is left for you at the place itself
  // the rivals
  rivals: [4, 5], start: [1, 8],   // how many live in a run, and how many days from where the road begins
  hurt: 50,             // at this share of their Health or less a rival rests, and can be helped
  heals: 9,             // of a hundred, for each day of rest
  camp: 7, board: 8, war: 18, fair: 12, ware: 14,   // how far a rival goes for each, in days
  gap: [2, 5],          // days between two pieces of work
  hits: 3, fights: 4,   // a rival who goes with you: damage at the end of each round, and for how many fights
  weak: 55,             // a hurt rival begins a fight with this share of their Health at least
  purse: [30, 2.5],     // the most coin a rival carries: this, and 1 more for so many days
  log: 6,               // so many deeds of each rival are remembered
};

// ======================================================================================================== the people on the road
// id, name, what (the role, as the ledger says it), icon, hue, sex, stand (the figure shown until their own picture is painted), go (the rule of their round: ../wanderers.js, GO),
// stay (days in a place), pace (days of road in a day), line (one line on their sheet), way (what the map says they do), voice (one of them is said), asks: what can be done, in this order (past: what the ledger says that you did)
const PEOPLE = [
  { id: 'toll', name: 'Pertel', what: 'tax-farmer on his circuit', kind: 'Tax-farmer', icon: 'w-toll', hue: 'acc', sex: 'm', stand: 'magistrate', look: 'enemy/taxfarmer', go: 'circuit', stay: [3, 5],
    line: 'He bought the taxes of this country for one year. It is a dry year.', way: 'He goes from town to town of his circuit, and longest to the towns with money.',
    voice: ['I do not make the tax. I only make it larger.', 'Everybody weeps. I bring my own cloth.'],
    dear: 15,   // per cent on every service of the town he sits in, until you have settled with him
    asks: { pay: { past: 'paid {by} your share', icon: 'favour', name: 'Pay your share', verb: 'Pay', line: 'He writes the sum down before you have said it.', share: .1, most: 14, least: 6, favour: 1, did: 'He signs, and sands it, and calls the next one.' },
      ride: { past: 'rode guard on {by}’s chest', icon: 'road', name: 'Ride guard on the chest', verb: 'Ride with him', line: 'A mule, a chest, two clerks, and nobody who likes them.', wage: 3, did: 'Nobody touches the chest. They only look at who walks beside it.' },
      rob: { past: 'took {by}’s chest', icon: 'fight', name: 'Take the chest', verb: 'Fight', line: 'His men are paid from it. They will want to keep it.', foe: 'taxfarmer', renown: -1, favour: -1, foul: true, did: 'The chest is yours. The country will hear of it, and part of it will be glad.' } },
    purse: [14, 9, 6] },
  { id: 'relic', name: 'Quirene', what: 'keeper of a relic on its way', kind: 'Relic', icon: 'w-relic', hue: 'gold', sex: 'f', stand: 'abbess', look: 'follower/abbess-of-saint-hilds', go: 'relic', stay: [4, 6],
    line: 'The jaw of Saint Velian, on two poles. He lies whole in two graves already.', way: 'She carries the relic from shrine to shrine, and to a town with fever before any other.',
    voice: ['It has healed some. I count the others too.', 'Kneel or do not. But get off the road.'],
    asks: { kneel: { past: 'knelt to the jaw of Saint Velian', icon: 'mend', name: 'Kneel, and give alms', verb: 'Kneel', line: 'The box is held over you a little longer than is decent.', price: 8, did: 'You get up lighter. It may only be the coin.' },
      carry: { past: 'carried the jaw of Saint Velian with {by}', icon: 'road', name: 'Take a pole', verb: 'Carry', line: 'They need a fourth shoulder. The third has a cough.', heal: 3, favour: 1, did: 'They sing the whole way, badly. Nobody bars the road to a box like that.' },
      steal: { past: 'stole the jaw of Saint Velian', icon: 'find', name: 'Take the jaw', verb: 'Steal it', line: 'The lock is for show. The show has worked for sixty years.', gate: { finesse: 3 }, coin: 46, renown: -2, guilt: 1, foul: true, did: 'You sell it before noon. The man bites it, for some reason.' } } },
  { id: 'company', name: 'Roquesse', what: 'captain of a free company', kind: 'Free company', icon: 'w-company', hue: 'war', sex: 'm', stand: 'castellan', look: 'enemy/captain', go: 'war', stay: [5, 8],
    line: 'Ninety lances out of the League, paid to the end of the month.', way: 'The company goes where a war is. Without one it lies in quarters, and the town hopes for a war.',
    voice: ['We are for whoever paid last. It keeps things clear.', 'War is dear. Peace is worse, nobody pays for it.'],
    asks: { hire: { past: 'hired two of {by}’s men', icon: 'companion', name: 'Hire two of his men', verb: 'Hire', line: 'He sends the two he can spare. You can see why.', price: 24, fights: 4, hits: 4, did: 'They fall in behind you. They have already divided your boots.' },
      buy: { past: 'bought the free company of {by} for a month', icon: 't-war', name: 'Buy their next month', verb: 'Pay him', line: 'It is only a sum. He says it without shame.', price: 38, fall: -25, cut: 5, favour: 1, renown: 1, did: 'He counts it, shouts once, and ninety men turn round.' },
      drill: { past: 'stood a day in {by}’s line', icon: 'upgrade', name: 'Stand a day in their line', verb: 'Stand', line: 'The sergeant hits you with a stick wherever you are open.', days: 1, body: -6, did: 'You are blue from the neck down. You will not be open there again.' },
      ride: { past: 'marched with {by}’s company', icon: 'road', name: 'March with them', verb: 'March', line: 'Nobody bars the road to ninety lances.', wage: 2, did: 'You eat dust at the tail of the column. It is safe dust.' } } },
  { id: 'physic', name: 'Idumene', what: 'physician who follows the fever', kind: 'Physician', icon: 'w-physic', hue: 'fever', sex: 'f', stand: 'plague-doctor', look: 'figure/herbwife', go: 'fever', stay: [3, 6],
    line: 'She walks toward what others run from. She takes notes.', way: 'She goes where a fever is. Without one she goes from healer to healer, and tells them what they do wrong.',
    voice: ['Show me the tongue. No, I have seen worse. He died.', 'I am not brave. I have had it already.'],
    asks: { treat: { past: 'were bandaged by {by}', icon: 'body', name: 'Let her look at you', verb: 'Sit down', line: 'Cold hands, a clean knife, and no comfort at all.', price: 11, heal: 16, wounds: 1, did: 'It hurts more than the wound did. By evening it hurts less than anything has for a week.' },
      draught: { past: 'drank {by}’s bitter draught', icon: 'body', name: 'Drink the bitter one', verb: 'Drink', line: 'It has cured some, and it has made the others sure.', body: -7, max: 5, once: true, did: 'You are on the floor until noon. Then you are hungry, and stronger than you were.' },
      house: { past: 'paid for a fever house of {by}’s', icon: 't-fever', name: 'Pay for her next house', verb: 'Pay', line: 'Straw, vinegar, and men who will carry. None of it is free.', price: 16, cut: -4, favour: 1, renown: 1, did: 'She writes your name on a list of three. The other two are dead.' },
      ride: { past: 'carried {by}’s bag', icon: 'road', name: 'Carry her bag', verb: 'Go with her', line: 'It is heavier than it looks, and it clinks.', heal: 4, did: 'She talks of boils the whole way. She also changes your bandages.' } } },
  { id: 'judge', name: 'Aldace', what: 'judge on circuit', kind: 'Judge', icon: 'w-judge', hue: 'acc', sex: 'm', stand: 'magistrate', go: 'court', stay: [4, 5],
    line: 'A doctor of both laws out of Valosse. The towns hire him because he is nobody’s cousin.', way: 'He sits some days in a town of his circuit, and goes on. The hangman comes after him.',
    voice: ['I have heard both sides. I preferred the quiet one.', 'The law is slow. The rope is not. Speak up.'],
    asks: { charge: { past: 'laid a charge before {by}', icon: 'w-judge', name: 'Lay a charge', verb: 'Lay it', line: 'A name, a coin for the clerk, and your hand on a book.', price: 10, did: 'The clerk reads the name out in the square, twice.' },
      clear: { past: 'had your name read clean by {by}', icon: 'favour', name: 'Have your name read clean', verb: 'Pay the court', line: 'It takes an hour. Most of it is Latin of a kind.', price: 18, favour: 2, renown: 1, did: 'He strikes a line through something. You are not shown what it was.' },
      warrant: { past: 'took a warrant from {by}', icon: 'e-hunt', name: 'Take a warrant', verb: 'Take it', line: 'Sealed, dated, and with somebody else’s name on it.', more: 1.6, did: 'The seal is still soft. It has your thumb in it now.' },
      ride: { past: 'rode with {by}’s court', icon: 'road', name: 'Go with the court', verb: 'Go with him', line: 'Six riders, two clerks, and a box of law.', wage: 2, did: 'He reads the whole way and never once looks at the country.' } } },
  { id: 'hangman', name: 'Drusk', what: 'hangman, a town behind the judge', kind: 'Hangman', icon: 'w-hang', hue: 'dim', sex: 'm', stand: 'executioner', look: 'enemy/headsman', go: 'after', stay: [3, 3],
    line: 'He comes when the judge has gone. He eats alone, at a table that is his for the evening.', way: 'He goes where the judge has sat, a few days after him.',
    voice: ['It is all in the knot. The rest they do themselves.', 'You are heavier than you look. It is only a habit.'],
    asks: { rope: { past: 'bought a hand of the rope from {by}', icon: 'fear', name: 'Buy a hand of the rope', verb: 'Buy', line: 'Used once. That is what makes it worth something.', price: 11, fights: 3, fear: 5, did: 'It is only rope. You find that people look at it, and not at your hands.' },
      stand: { past: 'did {by}’s work for a day', icon: 'coin', name: 'Do his work for a day', verb: 'Take the rope', line: 'He has a bad shoulder and three on the list.', days: 1, nerve: -2, coin: 24, renown: -1, did: 'The third one asks your name. You do not give it.' },
      cut: { past: 'bought somebody off {by}’s cart', icon: 'mend', name: 'Pay for the one on the cart', verb: 'Pay', line: 'The cart stands behind the inn. Somebody in it is singing.', price: 20, did: 'He cuts the cord himself, and does not look up from it.' } } },
  { id: 'pedlar', name: 'Minvel', what: 'pedlar with one rare thing', kind: 'Pedlar', icon: 'w-pedlar', hue: 'good', sex: 'm', stand: 'relic-thief', look: 'follower/pedlar', go: 'market', stay: [3, 4],
    line: 'Needles, ribbons, and one thing under the ribbons that he does not call out.', way: 'He goes to a fair if one is cried, and from market to market if none is. Others want what he has.',
    voice: ['It came to me honestly. I asked no questions, and got no lies.', 'Look all you like. Looking has made many men poor.'],
    price: [64, 2, 24],   // the price of the rare thing: at the start of a run, less for each day, and never under
    asks: { ware: { past: 'bought the rare thing off {by}', icon: 'find', name: 'Buy the rare thing', verb: 'Buy', line: 'He looks behind you before he unwraps it.', did: 'He is glad to be rid of it. That should worry you more than it does.' },
      hold: { past: 'paid {by} to keep the rare thing for you', icon: 'hourglass', name: 'Have him keep it for you', verb: 'Pay him', line: 'He ties a thread round it. Your colour.', price: 6, days: 15, did: 'He spits in his hand. You had hoped he would not.' },
      card: { past: 'bought off {by}’s pack', icon: 'card', name: 'Buy off the pack', verb: 'Look', line: 'Tricks, prayers and holds, sold by the piece.', price: 20, did: 'He shows it once, slowly. After that it is yours or it is not.' },
      leave: { past: 'left something with {by}', icon: 'remove', name: 'Leave something with him', verb: 'Leave it', line: 'He takes what people no longer want to know.', price: 9, did: 'He puts it away without looking at it. You feel oddly tidy.' } } },
  { id: 'players', name: 'Navesse', what: 'mistress of a band of players', kind: 'Players', icon: 'w-players', hue: 'good', sex: 'f', stand: 'camp-follower', look: 'follower/camp-follower', go: 'fair', stay: [4, 5],
    line: 'One cart, five players, and eleven kings’ deaths by heart.', way: 'The band goes to the next fair, and plays the larger towns between two fairs.',
    voice: ['We do the hanging last. People go home warm.', 'You would play yourself badly. Everybody does.'],
    asks: { play: { past: 'watched {by}’s players', icon: 'nerve', name: 'Stay for the play', verb: 'Stay', line: 'The king dies in the third act. He dies well, and at length.', price: 4, days: 1, nerve: 9, did: 'For an hour nobody in the yard is afraid of anything real.' },
      story: { past: 'gave {by} your story', icon: 'renown', name: 'Give them your story', verb: 'Tell it', line: 'They will need a horse in it, and a better ending.', price: 12, renown: 2, won: 3, once: true, did: 'In the first town you are tall. By the third you have a sister.' },
      ride: { past: 'rode in {by}’s cart', icon: 'road', name: 'Ride in the cart', verb: 'Climb in', line: 'You sit between the crown and the gallows.', nerve: 1, did: 'Every toll-keeper on the road wants a joke, and gets one.' } } },
  { id: 'widow', name: 'Hereswith', what: 'widow, looking for a name on a grave', kind: 'Widow', icon: 'w-widow', hue: 'dim', sex: 'f', stand: 'pilgrim', look: 'follower/runaway-novice', go: 'graves', stay: [3, 4],
    line: 'Her man marched to Hoar Field and was not among the stones there. She has read every one.', way: 'She goes from town to town and asks for one name. Nobody there has it.',
    voice: ['Dudda. A big man, and he limped. You would know him.', 'I do not hope. I only want to know where to put the flowers.'],
    husband: 'Dudda',
    asks: { ask: { past: 'asked {by} which way her man went', icon: 'sight', name: 'Ask which way he went', verb: 'Ask', line: 'She has the last letter with her. Somebody else wrote it for him.', did: 'She shows you the place in the letter. It is worn through at the fold.' },
      truth: { past: 'told {by} where her man lies', icon: 'mend', name: 'Tell her where he lies', verb: 'Tell her', line: 'You found the place. It has his belt on it, and no name.', coin: 22, max: 4, renown: 2, did: 'She nods for a long time. Then she asks how deep.' },
      lie: { past: 'told {by} that her man lives', icon: 's-foul', name: 'Tell her that he lives', verb: 'Lie', line: 'She has saved a purse for whoever brings that news.', coin: 26, guilt: 1, foul: true, did: 'She laughs, and then she runs. You had not thought that she could still run.' },
      ride: { past: 'walked with {by}', icon: 'road', name: 'Walk with her', verb: 'Walk', line: 'She walks fast, and does not mind silence.', renown: 1, did: 'People make room for her on the road, and so for you.' } } },
  { id: 'rider', name: 'Jorda', what: 'rider with letters', kind: 'Rider', icon: 'w-rider', hue: 'acc', sex: 'f', stand: 'hired-blade', look: 'follower/squire', go: 'news', stay: [2, 3], pace: 2,
    line: 'A Varsk woman on her third horse this week. She rides for whoever seals the letter.', way: 'She rides between the cities and whatever has happened last. She goes 2 days of road in a day.',
    voice: ['Read it? I cannot read. That is why they trust me.', 'Say it quickly. The horse is getting cold.'],
    asks: { news: { past: 'bought {by} a meal, and the news', icon: 't-word', name: 'Buy her a meal', verb: 'Listen', line: 'She eats with one hand and points with the other.', price: 6, within: 45, did: 'She draws it in the gravy: who marches, who burns, who shut the gate.' },
      letter: { past: 'took a letter off {by}', icon: 'e-word', name: 'Take a letter off her', verb: 'Take it', line: 'Two letters, one horse, and they are not for the same place.', more: 1.7, did: 'It is sealed with a ring you half know. It weighs nothing, and you feel it all day.' },
      bag: { past: 'went through {by}’s bag', icon: 's-foul', name: 'Go through the bag', verb: 'Open it', line: 'She sleeps like the dead. The bag is under her head.', gate: { finesse: 4 }, coin: 18, favour: -1, foul: true, did: 'Two bills, one love letter, and a list of names. You sell all of it but the love letter.' } } },
  { id: 'drover', name: 'Borlock', what: 'drover with a herd', kind: 'Drover', icon: 'w-drover', hue: 'dearth', sex: 'm', stand: 'levy-spearman', go: 'bread', stay: [3, 5],
    line: 'Sixty head of red cattle out of the hills, and a dog that does the work.', way: 'He drives his herd to where bread is dear, and to the markets when it is not.',
    voice: ['They know where they are going. They do not hold it against me.', 'Hungry people pay well. I do not enjoy it.'],
    asks: { ox: { past: 'roasted an ox of {by}’s', icon: 'body', name: 'Buy an ox and roast it', verb: 'Buy', line: 'Half the street turns up. Nobody was asked.', price: 13, heal: 12, nerve: 2, did: 'You eat until it hurts, and so does everybody within a mile.' },
      mule: { past: 'bought {by}’s old mule', icon: 'companion', name: 'Buy the old mule', verb: 'Buy', line: 'She has carried better than you, and says so.', price: 28, follower: 'pack-mule', did: 'He pats her twice and walks off quickly, before he thinks again.' },
      ride: { past: 'drove the herd with {by}', icon: 'road', name: 'Drive the herd with him', verb: 'Drive', line: 'It is slow, it is loud, and nothing on the road wants to be in its way.', wage: 3, cut: -4, did: 'By the second day you smell like them, and they follow you.' } } },
  { id: 'crow', name: 'Oska', what: 'crow-wife', kind: 'Crow-wife', icon: 'w-crow', hue: 'war', sex: 'f', stand: 'grave-bride', look: 'follower/quiet-woman', go: 'dead', stay: [4, 5],
    line: 'She comes when the shouting is over, with a sack and a small knife.', way: 'She goes where a town has been besieged or sacked, and else where men are likely to die soon.',
    voice: ['They do not need boots. You do. Look at you.', 'I shut their eyes first. It is only manners.'],
    asks: { pile: { past: 'took your pick of {by}’s pile', icon: 'find', name: 'Take your pick of the pile', verb: 'Pick', line: 'It has been washed. Mostly.', price: 24, did: 'She tells you whose it was. You had rather she did not.' },
      seen: { past: 'asked {by} what she had seen', icon: 'sight', name: 'Ask what she has seen', verb: 'Ask', line: 'She walks behind armies. She knows who is still out there.', price: 5, n: 3, within: 5, did: 'She names them like a woman going through her larder.' },
      drive: { past: 'drove {by} off the field', icon: 's-foul', name: 'Drive her off the field', verb: 'Drive her off', line: 'She is old, and the sack is full.', coin: 17, renown: -2, foul: true, did: 'She leaves the sack. She looks at your boots as she goes, as if to remember them.' } } },
  { id: 'crown', name: 'Wihtred', what: 'says that he is a king', kind: 'Pretender', icon: 'w-crown', hue: 'gold', sex: 'm', stand: 'hired-blade', look: 'follower/poor-knight', go: 'lords', stay: [5, 7],
    line: 'A dead king’s son, he says. The nose is right.', way: 'He goes from lord to lord and asks each for men. He has more of them every week, or nobody sees him again.',
    voice: ['Do not kneel. Not until there is somebody to see it.', 'I shall remember this. It is most of what a king does.'],
    odds: [.5, .04, .78], pays: 72, due: [14, 20],
    asks: { lend: { past: 'lent {by} coin for a crown', icon: 'coin', name: 'Lend him coin', verb: 'Lend', line: 'He writes you a note with a crown on it. He drew the crown himself.', price: 25, once: true, did: 'He counts it out to his captains before you have shut the door.' },
      table: { past: 'sat at {by}’s table', icon: 'body', name: 'Sit at his table', verb: 'Sit down', line: 'It is a good table. None of it is paid for.', days: 1, heal: 12, nerve: 2, favour: -1, did: 'You drink to a crown that is in a pawnshop. The realm hears who sat where.' },
      sell: { past: 'sold {by} to the crown', icon: 's-foul', name: 'Sell him to the crown', verb: 'Name the inn', line: 'There is a price on that nose.', coin: 32, renown: -2, foul: true, did: 'They come at night, politely. He asks if he may bring the crown.' } } },
  { id: 'harper', name: 'Colern', what: 'harper', kind: 'Harper', icon: 'w-harp', hue: 'good', sex: 'm', stand: 'charcoal-burner', look: 'follower/gleeman', go: 'inns', stay: [3, 5],
    line: 'He has sung at the table of every lord in this country, and been thrown out of half.', way: 'He goes from inn to inn, and stays as long as somebody pays the wine.',
    voice: ['I know how each of them fights. They made me sing it.', 'Sad or bawdy? I have no others.'],
    asks: { song: { past: 'heard {by}’s song of a lord', icon: 'flag2', name: 'Ask for the song of a lord', verb: 'Listen', line: 'Forty verses. Somewhere in them is how he holds his shield.', price: 9, did: 'You remember the tune afterwards. More to the point, you remember the left foot.' },
      verse: { past: 'learned a low verse from {by}', icon: 'card', name: 'Learn the low verse', verb: 'Learn it', line: 'Not for the hall. He looks round before he starts.', price: 18, did: 'You will not sing it in company. You will find another use for it.' },
      fire: { past: 'sat up with {by}', icon: 'nerve', name: 'Sit up with him', verb: 'Stay', line: 'He plays for nobody after midnight, and better.', days: 1, nerve: 4, heal: 6, did: 'You sleep until the sun is on the wall. He has gone, and so has your bread.' } } },
  { id: 'fled', name: 'Godgifu', what: 'leads the people of a lost town', kind: 'Refugees', icon: 'w-refuge', hue: 'dearth', sex: 'f', stand: 'herbwife', look: 'follower/cunning-woman', go: 'flight', stay: [4, 6],
    line: 'Forty people, nine carts, and a church bell that nobody would leave.', way: 'They are on the way to the nearest town that will open to them.',
    voice: ['We had a street each. Now we have a side of the road each.', 'We are not beggars. We are asking.'],
    asks: { bread: { past: 'gave bread to {by}’s people', icon: 'favour', name: 'Give them bread', verb: 'Give', line: 'It goes to the children first, and it does not go further.', price: 9, renown: 1, favour: 1, did: 'Nobody pushes. That is the worst of it.' },
      ride: { past: 'saw {by}’s people to a gate', icon: 'road', name: 'See them to the gate', verb: 'Go with them', line: 'They go at the pace of the oldest.', renown: 2, did: 'At the gate you do the talking. The bell goes in first.' },
      child: { past: 'took in an orphan from {by}’s people', icon: 'companion', name: 'Take in the orphan', verb: 'Take her in', line: 'She has nobody left among the forty. She has been looking at your knife.', follower: 'hungry-child', did: 'She walks behind you and says nothing for a day. Then she does not stop.' },
      take: { past: 'robbed {by}’s people', icon: 's-foul', name: 'Take what they saved', verb: 'Rob them', line: 'It is all in the third cart.', coin: 24, renown: -3, guilt: 1, foul: true, did: 'They stand and watch you do it. The bell stays. It was too heavy.' } } },
  { id: 'hunt', name: 'Trenoss', what: 'huntmaster', kind: 'Hunt', icon: 'w-hunt', hue: 'good', sex: 'm', stand: 'wildman', look: 'follower/hound-keeper', go: 'wild', stay: [3, 4],
    line: 'Eleven hounds, two boys, and a slot in the mud as long as a hand.', way: 'He follows one beast through wild country, and comes to an inn only for bread.',
    voice: ['It was here before the lords. It will not be here after me.', 'Quiet. No, quieter than that.'],
    asks: { hunt: { past: 'hunted with {by}', icon: 'e-hunt', name: 'Join the hunt', verb: 'Ride', line: 'He gives you the side where it breaks out.', foe: ['hart', 'boar'], hits: 4, did: 'He takes the first cut, and gives you the second. That is a great deal, from him.' },
      hound: { past: 'bought a hound from {by}', icon: 'hound', name: 'Buy a hound', verb: 'Buy', line: 'Not the best one. She only looks at you as if she were.', price: 20, follower: 'hound', did: 'He whistles, she does not look back. That is the last you hear of it.' },
      track: { past: 'learned to read the ground from {by}', icon: 'sight', name: 'Learn to read the ground', verb: 'Go with him', line: 'He lies down in the mud and tells you to do the same.', days: 1, n: 6, within: 4, holds: 2, did: 'After that the country has writing on it.' } } },
  { id: 'clerk', name: 'Calixene', what: 'clerk to a witchfinder', kind: 'Witchfinder’s clerk', icon: 'w-clerk', hue: 'fever', sex: 'f', stand: 'witchfinder', look: 'enemy/finder', go: 'blame', stay: [4, 5],
    line: 'She writes the names down. Her master is paid for each. She is paid by the page.', way: 'She goes where people sicken or starve, because there they want to know whose fault it is.',
    voice: ['Nobody is accused. I only ask who was last at the well.', 'Spell it for me. It matters, later.'],
    asks: { name: { past: 'gave {by} a name', icon: 'w-judge', name: 'Give her a name', verb: 'Name them', line: 'She has a clean page, and she has turned it toward you.', coin: 14, did: 'She writes it in a very fair hand.' },
      answer: { past: 'answered {by}’s questions', icon: 'tick', name: 'Answer her questions', verb: 'Answer', line: 'There are thirty, and nine of them are the same one.', nerve: -2, will: 4, favour: 1, did: 'She closes the book. You cannot tell if you were in it.' },
      burn: { past: 'burned {by}’s book', icon: 'fight', name: 'Burn the book', verb: 'Fight', line: 'Her guard sits between you and the stove.', foe: 'canonsman', renown: 1, did: 'It burns badly, being mostly skin. A number of people will never know what they owe you.' } } },
  { id: 'bridge', name: 'Vaul', what: 'builder of bridges, under a vow', kind: 'Bridge-builder', icon: 'w-bridge', hue: 'acc', sex: 'm', stand: 'smith', go: 'bridges', stay: [4, 6],
    line: 'He let a ferry go down once, with people in it. He has built nine bridges since.', way: 'He goes from crossing to crossing and mends them, and begs for stone in the towns between.',
    voice: ['Water does not hate you. It only does not stop.', 'Hold this. No, with both hands.'],
    asks: { stone: { past: 'carried stone for {by}', icon: 'w-bridge', name: 'Carry stone for a day', verb: 'Carry', line: 'Up from the river, and down for more.', days: 1, body: -4, did: 'He scratches your mark beside his. The men at the next crossing can read it.' },
      give: { past: 'gave to {by}’s bridge', icon: 'renown', name: 'Give to the bridge', verb: 'Give', line: 'There is a box. It has a hole in it, and it still fills.', price: 14, renown: 1, favour: 1, did: 'It buys an arch. He tells you which one it will be.' },
      way: { past: 'asked {by} for the dry way', icon: 'sight', name: 'Ask for the dry way', verb: 'Ask', line: 'He knows every ford by what it has taken.', price: 4, n: 5, within: 6, did: 'He draws it in lime on a plank, and makes you say it back.' } } },
];

// ======================================================================================================== the rivals: how they live. What they are in a fight is in design/cards/rivals.js
// foe (their enemy), what, line (on their sheet), style: how much each looks for a kind of work (camp, board, war, fair, ware, robs), tough (what a fight costs them, 1 is usual), bold (goes for the seat of a lord),
// heads (hunts who is outlawed), school (the cards they sell), mild (does not rob), voice: said when you meet them, by how they stand to you and how they are
const RIVALS = [
  { id: 'ingeld', foe: 'r-ingeld', name: 'Ingeld Landless', by: 'Ingeld', sex: 'm', stand: 'hedge-knight', look: 'enemy/hedgeknight', what: 'knight without land', school: 'heavy', style: { camp: 3, board: 3, war: 1, fair: 1, ware: 0 }, tough: .85, bold: true, heads: true,
    line: 'Heads and hunts, paid by the piece. He keeps a list of what the farms would cost.', voice: { well: ['There is work enough here for one of us.', 'You have the look of somebody I will be paid for one day.'], hurt: ['It is nothing. Sit further off.'], warm: ['You. Good. I had thought it was somebody.'], cold: ['Draw, or cross the road.'] } },
  { id: 'yrsa', foe: 'r-yrsa', name: 'Yrsa Eel-Knife', by: 'Yrsa', sex: 'f', stand: 'cutpurse', what: 'robber off the Reaver Coast', school: 'bleed', style: { camp: 2, board: 1, war: 0, fair: 3, ware: 1 }, tough: 1, robs: true,
    line: 'Goes where purses are full. Fairs, mostly, and the road home from them.', voice: { well: ['Nice purse. Heavy, is it?', 'I am not working today. Ask me again tonight.'], hurt: ['Look somewhere else or lose the eye.'], warm: ['Sit. I will not take anything. Much.'], cold: ['I know that face. I meant to cut it.'] } },
  { id: 'faucane', foe: 'r-faucane', name: 'Faucane the Courteous', by: 'Faucane', sex: 'm', stand: 'duelist', what: 'fencing-master without a school', school: 'counter', style: { camp: 2, board: 2, war: 0, fair: 2, ware: 4 }, tough: .9,
    line: 'Buys what is rare, and pays what is asked. He says that haggling ruins the wrist.', voice: { well: ['We seem to want the same things. How awkward.', 'I admired your work at the last place. The left was low.'], hurt: ['Forgive me if I do not rise.'], warm: ['My dear colleague. Do sit.'], cold: ['I believe we have an appointment.'] } },
  { id: 'gwinoss', foe: 'r-gwinoss', name: 'Gwinoss Black-Thread', by: 'Gwinoss', sex: 'f', stand: 'bog-witch', what: 'scholar, put out of the college', school: 'curse', style: { camp: 2, board: 2, war: 0, fair: 0, ware: 2 }, tough: 1.05,
    line: 'Empties old places for what is written in them. She leaves the gold, and sometimes comes back for it.', voice: { well: ['Do not touch the thread. It is attached to somebody.', 'You were in the barrow before me. You left the door open.'], hurt: ['I am counting. If I stop, it starts again.'], warm: ['Give me your sleeve. There, that will hold off the worst.'], cold: ['I have a knot with your name in it.'] } },
  { id: 'basilene', foe: 'r-basilene', name: 'Sister Basilene', by: 'Basilene', sex: 'f', stand: 'abbess', what: 'sister without a house', school: 'faith', style: { camp: 1, board: 5, war: 0, fair: 0, ware: 0 }, tough: .9, mild: true, cheap: true,
    line: 'Takes the errands nobody is paid for, and keeps every one.', voice: { well: ['You are thin. Have you eaten?', 'There are three letters in my bag. All of them are bad news.'], hurt: ['It looks worse than it is. No. It is what it looks like.'], warm: ['God is not here, but I am glad that you are.'], cold: ['I forgive you. Stay over there while I do it.'] } },
  { id: 'torga', foe: 'r-torga', name: 'Torga Snow-Foot', by: 'Torga', sex: 'f', stand: 'levy-spearman', look: 'enemy/wulfrun', what: 'hunter out of Varsk', school: 'quick', style: { camp: 5, board: 1, war: 0, fair: 0, ware: 0 }, tough: .8,
    line: 'Empties camps in wild country, sleeps there one night, and leaves the fire laid.', voice: { well: ['You passed me yesterday. Twice.', 'Wind is wrong. They will smell you.'], hurt: ['A trap. My own.'], warm: ['There is meat. Do not talk.'], cold: ['Run. I like it better.'] } },
  { id: 'pravel', foe: 'r-pravel', name: 'Pravel and His Three', by: 'Pravel', sex: 'm', stand: 'sergeant', what: 'sergeant with three men left', school: 'company', style: { camp: 2, board: 2, war: 5, fair: 0, ware: 0 }, tough: .85, many: true,
    line: 'Goes where there is pay, in step. He still reads the roll out in the morning, all sixty names.', voice: { well: ['Halt. Good. You may pass, or you may talk business.', 'We are between wars. It is bad for the men.'], hurt: ['Two of mine cannot stand. The third should not.'], warm: ['Make room. This one is with us.'], cold: ['That is the one. Spread out.'] } },
  { id: 'hask', foe: 'r-hask', name: 'Hask the Unburied', by: 'Hask', sex: 'm', stand: 'deserter', what: 'came back out of his own barrow', school: 'blood', style: { camp: 5, board: 0, war: 2, fair: 0, ware: 0 }, tough: 1.35, bold: true,
    line: 'Goes alone into the worst places, and is always a little surprised to come out.', voice: { well: ['Is this where they fight? I was told that they fight.', 'You are warm. I had forgotten that people are.'], hurt: ['Do not bandage it. It is looking for the way out.'], warm: ['You gave me water. I put it on the list.'], cold: ['You. Yes. You might manage it.'] } },
  { id: 'lamidor', foe: 'r-lamidor', name: 'Lamidor the Helpful', by: 'Lamidor', sex: 'm', stand: 'hired-blade', what: 'everybody’s friend', school: 'foul', style: { camp: 1, board: 4, war: 0, fair: 2, ware: 1 }, tough: 1, robs: true,
    line: 'Takes your errand off the board for you, and the pay as well. He means it kindly.', voice: { well: ['There you are! I have told everybody about you.', 'I took care of that for you. No, no thanks. The coin was enough.'], hurt: ['A misunderstanding, with a staircase.'], warm: ['My best friend. My only friend, in this town.'], cold: ['Oh. You heard about that.'] } },
];
// what can be done with a rival. A meeting lays out at most 4 of them, in this order
const DEALS = {
  bury: { past: 'buried {by}', icon: 'mend', name: 'Bury {by}', verb: 'Dig', line: 'The ground is hard. That is not a reason.', days: 1, nerve: 3, renown: 1, did: 'You put the stones on yourself. Nobody else was going to.' },
  loot: { past: 'went through {by}’s pockets', icon: 'find', name: 'Go through the pockets', verb: 'Take it', line: 'They would have done the same. They did do the same.', did: 'It is more than you would have thought, and less than it cost.' },
  peace: { past: 'made peace with {by}', icon: 'coin', name: 'Pay for what you did', verb: 'Pay', line: 'It is not forgiven. It is settled.', price: 14, did: 'The coin is counted twice. Then a hand is held out, not for long.' },
  help: { past: 'bound {by}’s wound', icon: 'body', name: 'Bind the wound', verb: 'Help', line: 'Clean cloth, and something to bite on.', price: 7, heal: 40, regard: 2, did: 'No thanks. But you see the face go into a memory somewhere, on the right side of it.' },
  race: { past: 'made a wager with {by}', icon: 'hourglass', name: 'Wager on who is first', verb: 'Shake on it', line: 'The same place, two ways to it, and one purse.', stake: 15, did: 'You shake hands on it, and neither of you waits for the other to turn.' },
  hire: { past: 'went on together with {by}', icon: 'companion', name: 'Go on together', verb: 'Agree', line: 'Two fires are safer than one, and dearer.', price: [12, 3], did: 'Nobody says much. After a mile you are walking in step.' },
  card: { past: 'learned a trick from {by}', icon: 'card', name: 'Learn a trick', verb: 'Pay', line: 'Shown once, at half speed.', price: [14, 9], did: 'You get it on the fourth try. The fourth try is allowed to hurt.' },
  fight: { past: 'fought {by}', icon: 'fight', name: 'Fight', verb: 'Draw', line: 'One purse goes on from here, and it is the fuller one.', renown: -1, foul: true, did: '' },
};
// what the towns say a rival has done. {p} is the place, {o} another name
const DID = {
  camp: 'emptied {p}', kept: 'kept an errand at {p}', beaten: 'was beaten at {p}, and got away', dead: 'went in at {p}, and did not come out', lord: 'went in to the lord at {p}, and did not come out', fled: 'went in to the lord at {p}, and ran', felled: 'killed the lord at {p}',
  ware: 'bought the rare thing off Minvel at {p}', war: 'took war pay before {p}', fair: 'was at the fair of {p}', out: 'was outlawed at {p}', hanged: 'was hanged at {p}', slew: 'killed {o} at {p}', slain: 'was killed by {o} at {p}', you: 'fell to you at {p}', late: 'came to {p}, and you had been there first' };

const api = { TUNE, PEOPLE, RIVALS, DEALS, DID };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WandererData = api;
})(typeof self !== 'undefined' ? self : this);
