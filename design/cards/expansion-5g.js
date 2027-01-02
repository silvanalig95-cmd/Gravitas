// Gravitas — expansion 5, part G: 71 cards of two schools. Two for each of 33 pairs of schools that had none, one for each of the four pairs of The Wolfskin that had one, and one more for The Red Ledger and The Penitent.
// (Part F, design/cards/expansion-5f.js, does the same for the other pairs.)
//   design/cards/cards.js     require('./expansion-5g.js').cards(...), after The Wolfskin, whose school must stand
//   play/game/data/build.js   the lines under the cards that come from real works (QUOTES)
//   PIC   for each card one line on what its picture shows (the whole prompts: art/studio/data/prompts/x5g.json)
//   WHY   for each card one sentence: what you do differently because you own it. The list for reading, with these sentences: node design/cards/expansion-5g.js
// Each pair has two cards with two jobs: a common or uncommon one that makes the two halves of a deck work together from the first fights, and a rare or legendary one that a deck is built around.
// The new effects stand in play/game/x5g.js (play/game/EFFECTS.md, "Expansion 5, part G"). The tests: play/game/x5g.test.js.
// New fields: aches (the card counts the Health you lose while you hold it) · heavy (on a Rite: fx each time you play a Heavy card; on a Lasting card lasts.heavy) · lasts.stance (fx each time a Stance effect happens)
// · twoStances (a Rite: your Stance effects happen 2 times) · costLeast (with lessPer: the least the card costs).
(function (root) {
'use strict';
const FIELDS = ['aches', 'heavy', 'twoStances', 'costLeast', 'lessPer'], PIC = {}, WHY = {}, CARDS = [];
// Lines out of old works: { text, original, source }. Each is close to its original
/*QUOTES>*/
const SRC = {
  '10': 'The King James Bible (Project Gutenberg 10)',
  '11417': 'French Mediaeval Romances from the Lays of Marie de France, tr. Eugene Mason (Project Gutenberg 11417)',
  '12882': 'Walter Scott, Minstrelsy of the Scottish Border, vol. 2 (Project Gutenberg 12882)',
  '12915': 'John Webster, The White Devil (Project Gutenberg 12915)',
  '13060': 'Sadi, in The Persian Literature, vol. 2, tr. James Ross (Project Gutenberg 13060)',
  '26150': 'Alexander Hislop, The Proverbs of Scotland (Project Gutenberg 26150)',
  '2760': 'Alexandre Dumas, Celebrated Crimes (Project Gutenberg 2760)',
  '33858': 'Grimmelshausen, The Adventurous Simplicissimus, tr. A. T. S. Goodrick (Project Gutenberg 33858)',
  '34110': 'A. R. Harding, Deadfalls and Snares (Project Gutenberg 34110)',
  '347': 'The Saga of Grettir the Strong, tr. G. H. Hight (Project Gutenberg 347)',
  '34704': 'Wirt Sikes, British Goblins (Project Gutenberg 34704)',
  '36540': 'Jeremiah Curtin, Myths and Folk Tales of Ireland (Project Gutenberg 36540)',
  '41006': 'Thomas Keightley, The Fairy Mythology (Project Gutenberg 41006)',
  '4200': 'The Diary of Samuel Pepys (Project Gutenberg 4200)',
  '43974': 'Lady Gregory, Visions and Beliefs in the West of Ireland, second series (Project Gutenberg 43974)',
  '44125': 'The Histories of Polybius, vol. 1, tr. Evelyn S. Shuckburgh (Project Gutenberg 44125)',
  '44608': 'The Bābur-nāma in English, tr. Annette Susannah Beveridge (Project Gutenberg 44608)',
  '45778': 'Walter Scott, Minstrelsy of the Scottish Border, vol. 3 (Project Gutenberg 45778)',
  '46585': 'The Chronicles of Crime, or The New Newgate Calendar (Project Gutenberg 46585)',
  '5160': 'The Mabinogion, tr. Lady Charlotte Guest (Project Gutenberg 5160)',
  '52834': 'Edgar MacCulloch, Guernsey Folk Lore (Project Gutenberg 52834)',
  '5314': 'Brothers Grimm, Household Tales, tr. Margaret Hunt (Project Gutenberg 5314)',
  '5324': 'Sabine Baring-Gould, The Book of Were-Wolves (Project Gutenberg 5324)',
  '53277': 'William Hone, The Every-Day Book and Table Book, vol. 3 (Project Gutenberg 53277)',
  '57723': 'The Orkneyinga Saga, tr. Jón A. Hjaltalín and Gilbert Goudie (Project Gutenberg 57723)',
  '59033': 'Robert Hunt, Popular Romances of the West of England, Second Series (Project Gutenberg 59033)',
  '59489': 'Memoirs of Sergeant Bourgogne (Project Gutenberg 59489)',
  '597': 'The Story of Burnt Njal, tr. George Webbe Dasent (Project Gutenberg 597)',
  '598': 'Snorri Sturluson, Heimskringla (Project Gutenberg 598)',
  '610': 'Alfred Tennyson, Idylls of the King (Project Gutenberg 610)',
  '67090': 'E. R. Eddison, The Worm Ouroboros (Project Gutenberg 67090)',
  '674': 'Plutarch, Lives of the Noble Grecians and Romans, tr. John Dryden and others (Project Gutenberg 674)',
  '8933': 'Popular Tales from the Norse, tr. George Webbe Dasent (Project Gutenberg 8933)',
  'ancient-books-of-wales': 'The Four Ancient Books of Wales',
  'carmina-gadelica-2': 'Carmina Gadelica, vol. II, tr. Alexander Carmichael',
  'coroners-london': 'Calendar of Coroners Rolls of the City of London, tr. Reginald R. Sharpe',
  'landnamabok': 'The Book of the Settlement of Iceland, tr. T. Ellwood',
  'leechdoms': 'Leechdoms, Wortcunning and Starcraft of Early England, tr. T. O. Cockayne',
  'norwich-leet': 'Leet Jurisdiction in the City of Norwich, tr. William Hudson',
  'origines-islandicae': 'Origines Islandicae, tr. Gudbrand Vigfusson and F. York Powell',
  'saga-faroe': 'The Tale of Thrond of Gate',
  'saga-hrafnkel': 'The Story of Hrafnkell, tr. John Coles',
  'thorpe-mythology-2': 'Benjamin Thorpe, Northern Mythology 2',
  'thorpe-mythology-3': 'Benjamin Thorpe, Northern Mythology 3',
  'wendover-2': 'Roger of Wendover\'s Flowers of History, tr. J. A. Giles',
};
const QUOTES = {
  w5_closer: { text: 'I can stand you. Nearer, nearer yet.', original: 'I can stand thee: nearer, nearer yet.', source: SRC['12915'] },
  w5_straw: { text: 'The blood was caught upon the straw, and both carefully burnt.', original: 'the blood caught upon the straw, and both carefully burnt.', source: SRC['59033'] },
  w5_slack: { text: 'And now the rope was loosened from him.', original: 'And now the rope was loosened from him.', source: SRC['598'] },
  w5_anhour: { text: 'I have been hanged, and am alive.', original: 'I have been hanged, and am alive,', source: SRC['53277'] },
  w5_room: { text: 'When he was awake, the man would not venture to approach him.', original: 'when he was awake the man would not venture to approach him.', source: SRC['347'] },
  w5_alight: { text: 'But they sat there and did not stir, and the fire caught their clothes.', original: 'But they sat there and did not stir, and the fire caught their clothes.', source: SRC['5314'] },
  w5_show: { text: 'They did not strike you on the mouth who taught you that.', original: 'They did not strike thee on the mouth who taught thee that.', source: SRC['thorpe-mythology-2'] },
  w5_third: { text: 'At the third stroke several drops of blood appeared.', original: 'At the third stroke several drops of blood appeared;', source: SRC['2760'] },
  w5_sleeve: { text: 'He wiped it away with the sleeve of his gown.', original: 'he wiped it away with the sleeve of his gown.', source: SRC['2760'] },
  w5_feed: { text: 'There is still to be seen the blood-stain on the stone.', original: 'there is still to be seen the blood-stain on the stone.', source: SRC['origines-islandicae'] },
  w5_thirsty: { text: 'You may have drink, if you will buy it with your blood.', original: 'you may have drink, if you will buy it with your blood.', source: SRC['674'] },
  w5_bowl: { text: 'The monks desired often to be bled, so that they could eat meat.', original: 'The monks desired often to be bled, on account of eating meat.', source: SRC['53277'] },
  w5_goesbad: { text: 'They fetched a light, unbound the wound, and found it swollen and blue as coal.', original: 'They fetched a light, unbound the wound and found it swollen and blue as coal.', source: SRC['347'] },
  w5_vein: { text: 'The most courageous cannot repress a shudder when the surgeon opens a vein.', original: 'the most courageous cannot repress a shudder when the surgeon opens a vein.', source: SRC['2760'] },
  w5_letting: { text: 'It is a good moon, all day, for bloodletting.', original: 'It is a good moon, all day, for bloodletting or withdrawing.', source: SRC['leechdoms'] },
  w5_cheek: { text: 'He brought home a wound in his cheek, and great renown.', original: 'he brought from Fitjar a wound in his cheek and great renown', source: SRC['landnamabok'] },
  w5_called: { text: 'He had two servants, and each of them drew blood of the other.', original: 'had two servants, and each of them drew blood of the other.', source: SRC['norwich-leet'] },
  w5_flints: { text: 'It is a good plan to throw leaves or grass on the stakes.', original: 'It is a good plan to throw leaves or grass on the stakes.', source: SRC['34110'] },
  w5_liver: { text: 'In the first victim he was shown the liver without a head.', original: 'In the first victim the aruspex showed him the liver without a head;', source: SRC['674'] },
  w5_unlifted: { text: 'No, he couldn’t brandish it. He couldn’t even lift it up.', original: 'no, he couldn’t brandish it, he couldn’t even lift it up.', source: SRC['8933'] },
  w5_morning: { text: 'Without any difficulty he set himself to the stone and lifted it up.', original: 'He without any difficulty set himself to the stone and lifted it up;', source: SRC['674'] },
  w5_lap: { text: 'In the middle sat the girl, silent.', original: 'In the middle sat the girl--silent.', source: SRC['52834'] },
  w5_meldar: { text: 'She had never spoken before that time.', original: 'He had never spoken before that time.', source: SRC['43974'] },
  w5_askedin: { text: 'Open, and let me in.', original: 'O open, and let me in!', source: SRC['12882'] },
  w5_secondwatch: { text: 'They did not all stay the whole time, but relieved one another’s watch.', original: 'but they stayed not all the time altogether, but relieved one another\'s watch;', source: SRC['33858'] },
  w5_fivemen: { text: 'After my supper, I got up to take my turn at the watch.', original: 'After my supper, I got up to take my turn at the watch;', source: SRC['59489'] },
  w5_mound: { text: '“I will go therefore and sit upon the mound.”', original: 'I will go therefore and sit upon the mound.', source: SRC['5160'] },
  w5_ninth: { text: 'If there is wind on the ninth night, sheep will die.', original: 'If there be wind on the ninth night sheep shall die.', source: SRC['leechdoms'] },
  w5_onemore: { text: '“You’ve had time enough to hammer the head of that nail, I should think.”', original: 'you’ve had time enough to hammer the head of that nail, I should think.', source: SRC['8933'] },
  w5_driven: { text: 'Red-hot nails were driven into some, to their bones.', original: 'red hot nails were driven into some to their bones', source: SRC['wendover-2'] },
  w5_instep: { text: 'The men marched with speed, together they bounded onward.', original: 'The men marched with speed, together they bounded onward ;', source: SRC['ancient-books-of-wales'] },
  w5_halvard: { text: 'They broke the door open with a beam and rushed in.', original: 'They broke the door open by a beam and rushed in.', source: SRC['saga-hrafnkel'] },
  w5_point: { text: 'Then they rested awhile, and bound up their wounds.', original: 'Then they rested awhile and bound up their wounds.', source: SRC['saga-faroe'] },
  w5_overback: { text: 'This is the second time I ever struck him.', original: 'This is the second time I ever struck him.', source: SRC['4200'] },
  w5_thesk: { text: '“I could not lift it, nor twenty men more like me.”', original: 'for I could not lift it, nor twenty men more like me."', source: SRC['36540'] },
  'w5_axe-wolf': { text: 'Do your hands and feet become the paws of a wolf?', original: 'Do your hands and feet become paws of a wolf?', source: SRC['5324'] },
  w5_barred: { text: 'Then he bolted the door upon them, and went away.', original: 'Then he bolted the door upon them, and went away.', source: SRC['5314'] },
  'w5_barred-wolf': { text: 'Then the door broke in pieces.', original: 'Then the door broke in pieces.', source: SRC['347'] },
  w5_before: { text: 'Where drums beat, laws are dumb.', original: 'Where drums beat laws are dumb.', source: SRC['26150'] },
  w5_deadmarch: { text: 'The hand of death beats the drum of departure.', original: 'The hand of death beats the drum of departure.', source: SRC['13060'] },
  w5_shields: { text: 'The shields were hung over the side rails of the ships.', original: 'The shields were hung over the side-rails of the ships.', source: SRC['598'] },
  w5_maskoff: { text: 'Presently she uncovered her face, and made answer.', original: 'Presently she uncovered her face, and made answer.', source: SRC['11417'] },
  w5_shutters: { text: 'They shut every door and window, and blocked up every crevice and keyhole.', original: 'They shut every door and window, and blocked up every crevice, key-hole, etc.', source: SRC['52834'] },
  'w5_shutters-wolf': { text: 'After that he walks round the house, north about.', original: 'After that he walks round the house, north about.', source: SRC['597'] },
  w5_answer: { text: 'The women cursed him, and could be heard howling like wolves.', original: 'The women execrated him and could be heard howling like wolves.', source: SRC['347'] },
  'w5_answer-wolf': { text: 'Then was heard the dismal howling of the grey wolf over the corpses.', original: 'Then was heard the dismal howling Of the gray wolf o’er the corpses.', source: SRC['57723'] },
  w5_brynka: { text: 'Between three and thirteen, bend the wood when it is green.', original: 'Between three and thirteen, thraw the woodie when it\'s green.', source: SRC['26150'] },
  w5_otherhand: { text: 'I thrust you from me with my left hand.', original: 'I thrust thee from me with my left hand.', source: SRC['thorpe-mythology-3'] },
  w5_tied: { text: 'In the meantime his hands were tied behind him.', original: 'In the mean time Campbell\'s hands were tied behind him;', source: SRC['46585'] },
  w5_rider: { text: 'After this they saw a troop coming towards the ford.', original: 'After this they saw a troop coming towards the ford.', source: SRC['5160'] },
  w5_poles: { text: 'Having effected this, they began to drill the men.', original: 'Having effected this they began to drill the men;', source: SRC['44125'] },
  w5_weeks: { text: 'Indeed we made them draw it again and again.', original: 'indeed we made them draw it again and again.', source: SRC['44608'] },
  w5_whistle: { text: 'The princess blew the whistle again.', original: 'The princess blew the whistle again.', source: SRC['36540'] },
  'w5_whistle-wolf': { text: 'He came after, close at their heels like a dog.', original: 'He came after, close at their heels like a dog.', source: SRC['67090'] },
  w5_name: { text: 'To hear himself called by name.', original: 'to hear himself called by name.', source: SRC['52834'] },
  'w5_name-wolf': { text: 'There he watches yet, like a dog before his master’s door.', original: 'There he watches yet, There like a dog before his master’s door!', source: SRC['610'] },
  w5_ring: { text: 'Take care that you do not step inside the ring.', original: 'take care that you do not step inside the fairy ring.', source: SRC['34704'] },
  w5_grove: { text: 'A sacred grove, men call it, and with iron it is never cut.', original: 'the Deathless\' sacred grove Men call them, and with iron never cut.', source: SRC['41006'] },
  w5_lambs: { text: 'Every man according to his eating shall make your count for the lamb.', original: 'every man according to his eating shall make your count for the lamb.', source: SRC['10'] },
  'w5_lambs-wolf': { text: 'Will you now confess that you have eaten the lamb’s heart?', original: 'Then wilt thou confess that thou hast eaten the lamb’s heart?', source: SRC['5314'] },
  w5_promised: { text: 'Formerly this lamb was sacrificed. Now it is eaten.', original: 'Formerly this lamb was sacrificed, now it is eaten.', source: SRC['carmina-gadelica-2'] },
  w5_glove: { text: '“She struck the prince with a glove of wolf skin.”', original: 'she exclaimed, striking the prince with a glove of wolf-skin;', source: SRC['45778'] },
  w5_lesson: { text: 'Time, young man, has taught us both a lesson.', original: 'Time, young man, has taught us both a lesson.', source: SRC['674'] },
  'w5_lesson-wolf': { text: 'He then saluted the king, and went his way.', original: 'He then saluted the king, and went his way;', source: SRC['598'] },
  w5_onepull: { text: 'You’re not to mind if your tail smarts a little. That’s when the fish bite.', original: 'You’re not to mind if your tail smarts a little; that’s when the fish bite.', source: SRC['8933'] },
  'w5_onepull-wolf': { text: 'The ice broke under him, and he sank.', original: 'when the ice broke under him, and he sank;', source: SRC['46585'] },
  'w5_when-wolf': { text: 'The rear guard was not far off. If it passed me I was lost.', original: 'The rear-guard was not far off--if it passed me I was lost;', source: SRC['59489'] },
  w5_vespers: { text: 'He lingered until the following Monday, when he died at the hour of Vespers.', original: 'that he lingered until the following Monday when he died at the hour of Vespers.', source: SRC['coroners-london'] },
};
/*<QUOTES*/
// The others are ours: short, plain, and about the thing on the picture
const LINES = {
  w5_oneleft: 'They counted again at the gate. It came out the same.',
  w5_tenyears: 'She asked what could be left out. He said nothing could. She paid him, and they began.',
  w5_doorstep: 'It was a very small bundle. The dog would not go past it.',
  w5_hood: 'Take it off too early, and she flies at the first thing that moves.',
  w5_heron: 'It can stand like that all morning. So can she.',
  w5_wedge: 'Two fingers’ breadth, and a wedge. Two more, and the next one.',
  w5_axe: 'His wife has asked him to keep it in the shed.',
  w5_prow: 'It cannot see anything. They turn it landward all the same.',
  w5_eleven: 'There is nothing wrong with it. They looked for that, too.',
  w5_table: 'She moved one of them by a finger’s breadth. Outside, three hundred men got up.',
  w5_shadow: 'Yesterday it stopped just below the edge, and so did everybody.',
  w5_notch: 'In a wet year it does not come at all.',
  'w5_promised-wolf': 'In the morning three of them lay on their backs.',
  'w5_glove-wolf': 'He has been pulling at it since noon.',
  w5_when: 'The patrol turns round at the burnt oak. It has always turned round there.',
};

// Each card: n(school, id, name, type, rarity 0-3, cost, text, fx, up, { why, pic, ... })
function cards(api) { const { c, ENGINE } = api; for (const k of FIELDS) if (!ENGINE.includes(k)) ENGINE.push(k);
  const mark = t => t && t.replace(/(^| )Released:/, '$1**Released**:').replace(/ Ripe after/, ' **Ripe** after');
  const ready = (id, type, o) => { if (!o || !o.pic || !o.why) throw new Error(id + ' has no picture, or no reason'); o = Object.assign({}, o); if (o.needs != null && o.lights == null) o.lights = o.needs; o.f = QUOTES[id] ? QUOTES[id].text : LINES[id]; if (!o.f) throw new Error(id + ' has no flavour'); PIC[id] = o.pic; WHY[id] = o.why; CARDS.push(id); return o; };
  const n = (where, id, name, type, tier, cost, text, fx, up, o) => { if (type === 'rite') { text = mark(text); if (up) up = [mark(up[0])].concat(up.slice(1)); } o = ready(id, type, o); if (!o.stands && /\["power"/.test(JSON.stringify(fx))) o.stands = 'fight'; c(where, id, name, type, tier, cost, text, fx, up, o); };
  const pair = (a, b) => (id, name, type, tier, cost, text, fx, up, o) => n(a, id, name, type, tier, cost, text, fx, up, Object.assign({ schools: [a, b] }, o));
  // a card with two sides: a side is [name, type, cost, text, fx, upgraded, fields]; why stands for both
  const two = b => (id, tier, why, H, W) => { const both = { schools: ['wolf', b] }, lay = (cid, K, more) => { const o = ready(cid, K[1], Object.assign({ why }, both, K[6], more)); c('wolf', cid, K[0], K[1], tier, K[2], K[3], K[4], K[5], o); };
    lay(id, H, { other: id + '-wolf' }); lay(id + '-wolf', W, { other: id, side: 'wolf', token: true }); };
  const ONCE = 'Once in a fight. ', FIGHT = ONCE + 'For the rest of the fight, ', LAST = 'Lasting. At the start of each round, ', BACK = 'Health you lost this round or last round', CHANGE = '**Change**', CLAIM = '**Claim**';
  const RITE = { needs: '!rite', needsText: 'A Rite of yours already stands.' }, STANDS = { needs: 'rite', needsText: 'No Rite of yours stands.' };
  let p;

  // ==== Bleeder and The Red Ledger: The Pit-Fighter ====
  p = pair('bleed', 'blood');
  p('w5_closer', 'Come In Closer', 'attack', 0, 0, 'Deal {a4}. The enemy gains [4] Bleed. The enemy deals [4] more damage this round.', [['hit', 4], ['bleed', 4], ['more', 4]], ['Deal {a5}. The enemy gains [7] Bleed. The enemy deals [4] more damage this round.', [['hit', 5], ['bleed', 7], ['more', 4]]],
    { why: 'You let the enemy hit harder on purpose: its attack is what makes it bleed, and the Health you lose makes you Raw.', pic: 'A pit fighter in the straw has dropped her guard and beckons with two fingers of a bleeding hand.' });
  p('w5_straw', 'Red Straw', 'trick', 2, 1, 'Lasting. The enemy gains [4] Bleed. At the start of each round, for each [2] Health the enemy lost to Bleed last round, win back [1] Health you lost last round (up to [5]).', [['bleed', 4]],
    ['Lasting. The enemy gains [7] Bleed. At the start of each round, for each [2] Health the enemy lost to Bleed last round, win back [1] Health you lost last round (up to [8]).', [['bleed', 7]], { lasts: { each: [['winBack', [0, 'bledLast', .5, 8]]] } }],
    { lasts: { each: [['winBack', [0, 'bledLast', .5, 5]]] }, why: 'You pay with Health freely, as long as the enemy bleeds more than you do.', pic: 'The floor of a fighting pit after the fight, trampled straw dark with blood, and a boy with a fork who turns it over.' });

  // ==== The Red Ledger and Cold Nerve: The Half-Hanged Man ====
  p = pair('blood', 'nerve');
  p('w5_slack', 'Slack in the Rope', 'guard', 0, 1, 'Gain {g7} Guard. Unplayed: win back up to [4] ' + BACK + '.', [['guard', 7]], ['Gain {g9} Guard. Unplayed: win back up to [7] ' + BACK + '.', [['guard', 9]], { unplayed: [['winBack', 7]] }],
    { unplayed: [['winBack', 4]], why: 'After a round that cost you Health you leave your Guard in your hand, and breathe.', pic: 'A man with a rope burn round his neck sits under a gallows tree and works the knot loose with both hands.' });
  p('w5_anhour', 'An Hour on the Rope', 'attack', 2, 1, 'Held. Deal {a8}, and [2] more for each Health you have lost while you held this card (up to [20] more).', [['hit', [8, 'gathered', 2, 20]]], ['Held. Deal {a10}, and [3] more for each Health you have lost while you held this card (up to [27] more).', [['hit', [10, 'gathered', 3, 27]]]],
    { traits: ['held'], aches: true, cond: true, lights: { gathered: 1 }, why: 'You draw it early, and hold it through the worst of the fight.', pic: 'A hanged man on a gallows hill at dusk whose eyes are open. One of his hands has come free of the cord.' });

  // ==== The Red Ledger and Terror: The Burning Man ====
  p = pair('blood', 'fear');
  p('w5_room', 'Give Him Room', 'trick', 0, 0, 'If the enemy has [5] Fear or more, win back up to [5] ' + BACK + '. If not, the enemy gains {f3} Fear.', [['if', { theirFear: 5 }, [['winBack', 5]], [['fear', 3]]]], ['If the enemy has [4] Fear or more, win back up to [8] ' + BACK + '. If not, the enemy gains {f5} Fear.', [['if', { theirFear: 4 }, [['winBack', 8]], [['fear', 5]]]], { lights: { theirFear: 4 } }],
    { lights: { theirFear: 5 }, cond: true, why: 'It frightens until there is Fear enough, and from then on it is the pause in which you bind your wounds.', pic: 'A man with smoking hair and glowing cracks in his skin walks down a village street. Everybody stands flat against the walls.' });
  p('w5_alight', 'Still Alight', 'trick', 2, 1, ONCE + 'The enemy gains {f3} Fear. For the rest of the fight, each time you lose Health, the enemy gains as much Fear (up to [8] a round).', [['fear', 3], ['power', 'alight', 8]], [ONCE + 'The enemy gains {f6} Fear. For the rest of the fight, each time you lose Health, the enemy gains as much Fear (up to [12] a round).', [['fear', 6], ['power', 'alight', 12]]],
    { traits: ['once'], why: 'Every Blood card and every blow you take is also a Fear card.', pic: 'A burning man walks towards us out of a house fire at night, in no hurry. Two soldiers have let go of their spears.' });

  // ==== The Red Ledger and Second Sight: The Prize-Fighter ====
  p = pair('blood', 'tempo');
  p('w5_show', 'Let Him Show You', 'guard', 1, 1, 'Gain {g6} Guard. If you lose Health this round, next round you draw [1] more card, and you have Read.', [['guard', 6], ['dusk', 'someLost', [['drawNext', 1], ['readNext']]]], ['Gain {g9} Guard. If you lose Health this round, next round you draw [1] more card, and you have Read.', [['guard', 9], ['dusk', 'someLost', [['drawNext', 1], ['readNext']]]]],
    { why: 'You guard a little less than you could: the blow that gets through tells you the next one.', pic: 'A prize fighter with a split brow takes a fist on the cheekbone and keeps both eyes open.' });
  p('w5_third', 'In the Third Round', 'attack', 2, 1, 'Deal {a6}. Raw: deal {a6} again. Read: deal {a6} again.', [['hit', 6], ['if', 'lostLast', [['hit', 6]]], ['if', 'read', [['hit', 6]]]], ['Deal {a8}. Raw: deal {a8} again. Read: deal {a8} again.', [['hit', 8], ['if', 'lostLast', [['hit', 8]]], ['if', 'read', [['hit', 8]]]]],
    { cond: true, lights: 'lostLast', why: 'You spend two rounds on being hit and on watching, and win in the third.', pic: 'Two fighters in a ring of rope and torches. The bloodier one has stepped inside the other’s swing, and his fist is already past the guard.' });

  // ==== The Red Ledger and Fencing Loft: The Student ====
  p = pair('blood', 'loft');
  p('w5_sleeve', 'Wipe It on the Sleeve', 'attack', 0, 1, 'Blood [1]. Deal {a9}. Stance: win back up to [4] ' + BACK + '.', [['pay', 1], ['hit', 9]], ['Blood [1]. Deal {a11}. Stance: win back up to [6] ' + BACK + '.', [['pay', 1], ['hit', 11]], { stance: [['winBack', 6]] }],
    { stance: [['winBack', 4]], why: 'You pay for everything first, and end the round on the card that takes the bill back.', pic: 'A young fencer stands very upright in a loft, blade low, and wipes her bleeding mouth with the back of her sleeve.' });
  p('w5_tenyears', 'Ten Years in Four', 'trick', 2, 1, FIGHT + 'a Stance effect happens when you play the card, and not when you end the round. You lose [1] Health each time.', [['power', 'tenYears', 1]], [null, null, { cost: 0 }],
    { traits: ['once'], most: 1, why: 'Every guard of a round counts, and not only the last one. Each costs you Health.', pic: 'A loft at night, one candle. A young woman with glowing eyes repeats a thrust at a post that she has nearly cut through.' });

  // ==== The Red Ledger and The Stone Rite: The Spared ====
  p = pair('blood', 'rite');
  p('w5_feed', 'Feed the Stone', 'trick', 0, 0, 'Blood [2]. Your Rite does at once what it does each round. Raw: draw [1] card.', [['if', 'lostLast', [['draw', 1]]], ['pay', 2], ['riteNow']], ['Blood [1]. Your Rite does at once what it does each round. Raw: draw [1] card.', [['if', 'lostLast', [['draw', 1]]], ['pay', 1], ['riteNow']]],
    Object.assign({ cond: true, lights: 'rite', why: 'You buy rounds of your Rite with Health, and if no Rite stands you can still buy a card.' }, { pic: 'A woman presses her cut palm against a standing stone in the rain. The red runs down in the old grooves.' }));
  p('w5_thirsty', 'The Thirsty Stone', 'rite', 2, 1, 'Each round: lose [2] Health, and the enemy loses [7] Health. Released: win back up to [6] ' + BACK + '. Ripe after [3] rounds: the enemy loses [10] Health instead, and [2] more for each Health your own cards have cost you in this fight (up to [24] more).', [['rite']],
    ['Each round: lose [2] Health, and the enemy loses [9] Health. Released: win back up to [6] ' + BACK + '. Ripe after [2] rounds: the enemy loses [12] Health instead, and [2] more for each Health your own cards have cost you in this fight (up to [28] more).', null,
      { each: [['pay', 2], ['lose', 9]], ripe: [['lose', [12, 'ownBlood', 2, 28]]], ripeAt: 2, says: { each: 'lose [2] Health, and the enemy loses [9] Health', released: 'win back up to [6] ' + BACK, ripe: 'the enemy loses [12] Health, and [2] more for each Health your own cards have cost you in this fight (up to [28] more)' } }],
    Object.assign({ each: [['pay', 2], ['lose', 7]], released: [['winBack', 6]], ripe: [['lose', [10, 'ownBlood', 2, 24]]], ripeAt: 3, says: { each: 'lose [2] Health, and the enemy loses [7] Health', released: 'win back up to [6] ' + BACK, ripe: 'the enemy loses [10] Health, and [2] more for each Health your own cards have cost you in this fight (up to [24] more)' },
      why: 'The stone keeps you Raw in every round, and pays at the end for all the blood you have spent in the fight.', pic: 'A squat standing stone with a hollow worn in its top, full to the brim and dark. Nothing grows for a yard around it.' }, RITE));

  // ==== Bleeder and Evil Eye: The Bloodletter ====
  p = pair('bleed', 'curse');
  p('w5_bowl', 'The Brass Bowl', 'trick', 1, 0, 'If the enemy has Bleed, draw [1] card. If the enemy has Hex, draw [1] card.', [['if', 'foeBleeding', [['draw', 1]]], ['if', { theirHex: 1 }, [['draw', 1]]]], ['The enemy gains [2] Bleed. Draw [1] card. If the enemy has Hex, draw [1] more card.', [['bleed', 2], ['draw', 1], ['if', { theirHex: 1 }, [['draw', 1]]]]],
    { most: 2, cond: true, why: 'You put one of each on the enemy first, and then the whole hand comes round quicker.', pic: 'A barber’s brass bowl on a stool, half full. The face that looks up out of it is not the one that bends over it.' });
  p('w5_goesbad', 'The Cut Goes Bad', 'curse', 2, 1, ONCE + 'The enemy gains [4] Bleed. For the rest of the fight, each time the enemy loses Health to Bleed, the enemy gains [2] Hex.', [['bleed', 4], ['power', 'goesBad', 2]], [ONCE + 'The enemy gains [6] Bleed. For the rest of the fight, each time the enemy loses Health to Bleed, the enemy gains [3] Hex.', [['bleed', 6], ['power', 'goesBad', 3]]],
    { traits: ['once'], why: 'Bleed halves and is gone. Now each time it takes anything it leaves something behind that stays.', pic: 'A soldier by lamplight unwinds a bandage from his shin. The skin round a small cut is black in the shape of a hand.' });

  // ==== Bleeder and Second Sight: The Surgeon in Men's Clothes ====
  p = pair('bleed', 'tempo');
  p('w5_vein', 'Feel for the Vein', 'trick', 0, 0, 'You see the cards the enemy will play next round. Those cards are Known. If one of them is an attack card, the enemy gains [4] Bleed. If not, draw [1] card.', [['look', 1], ['if', 'strikesNext', [['bleed', 4]], [['draw', 1]]]], ['You see the cards the enemy will play next round. Those cards are Known. Draw [1] card. If one of them is an attack card, the enemy gains [5] Bleed.', [['look', 1], ['draw', 1], ['if', 'strikesNext', [['bleed', 5]]]]],
    { most: 2, why: 'You let the enemy bleed in the round before it attacks, and not in the round before it rests.', pic: 'A surgeon in a man’s coat holds a wrist with two fingers and looks at nothing. The lancet waits between her teeth.' });
  p('w5_letting', 'The Letting Days', 'trick', 2, 1, 'Lasting. The enemy gains [3] Bleed. At the start of each round you have Read, the enemy loses [1] Health for each Bleed on the enemy (up to [10]).', [['bleed', 3]], ['Lasting. The enemy gains [6] Bleed. At the start of each round you have Read, the enemy loses [1] Health for each Bleed on the enemy (up to [16]).', [['bleed', 6]], { lasts: { each: [['if', 'read', [['lose', [0, 'theirBleed', 1, 16]]]]] } }],
    { lasts: { each: [['if', 'read', [['lose', [0, 'theirBleed', 1, 10]]]]] }, why: 'Bleed waits for an enemy that attacks. If you know its cards, you do not have to wait.', pic: 'A bloodletting calendar on a surgeon’s wall, the figure of a naked man with a red point on every limb, and a finger on today.' });

  // ==== Bleeder and Fencing Loft: The First-Blood ====
  p = pair('bleed', 'loft');
  p('w5_cheek', 'A Mark on the Cheek', 'attack', 0, 0, 'Deal {a3}. Stance: the enemy gains [5] Bleed.', [['hit', 3]], ['Deal {a5}. Stance: the enemy gains [7] Bleed.', [['hit', 5]], { stance: [['bleed', 7]] }],
    { stance: [['bleed', 5]], why: 'The smallest cut of the round comes last, and is the one that counts.', pic: 'The point of a fine sword has just left a man’s cheek. He has not noticed yet.' });
  p('w5_called', 'Nobody Called It Off', 'trick', 2, 1, 'Lasting. Each time a Stance effect happens, the enemy gains [2] Bleed, and its Bleed is not halved this round.', [], ['Lasting. The enemy gains [3] Bleed. Each time a Stance effect happens, the enemy gains [3] Bleed, and its Bleed is not halved this round.', [['bleed', 3]], { lasts: { stance: [['bleed', 3], ['turn', 'salt', 1]] } }],
    { lasts: { stance: [['bleed', 2], ['turn', 'salt', 1]] }, why: 'As long as you end every round in a guard, what the enemy bleeds never grows less.', pic: 'A duel at dawn that should have ended: both shirts red, the seconds looking at each other, and neither has raised his hand.' });

  // ==== Bleeder and The Stone Rite: The Entrail-Reader ====
  p = pair('bleed', 'rite');
  p('w5_flints', 'Flints in the Turf', 'trick', 1, 1, 'Trap: when the enemy plays an attack card, the enemy gains [5] Bleed, and your Rite cannot be broken this round.', [], ['Trap: when the enemy plays an attack card, the enemy gains [9] Bleed, and your Rite cannot be broken this round.', null, { trap: { on: 'attack', fx: [['bleed', 9], ['turn', 'riteFast']] } }],
    { lasts: {}, trap: { on: 'attack', fx: [['bleed', 5], ['turn', 'riteFast']] }, why: 'Whoever comes for the stones walks over something first.', pic: 'Grass between standing stones in low sun. Here and there the edge of a flint shows, and one of them is wet.' });
  p('w5_liver', 'The Liver on the Stone', 'rite', 2, 1, 'Each round: if the enemy has Bleed, next round you draw [1] more card. Released: the enemy gains [6] Bleed. Ripe after [2] rounds: the enemy loses [2] Health for each Bleed on the enemy (up to [30]) instead. The Bleed stays.', [['rite']],
    ['Each round: the enemy gains [2] Bleed, and next round you draw [1] more card. Released: the enemy gains [6] Bleed. Ripe after [2] rounds: the enemy loses [2] Health for each Bleed on the enemy (up to [36]) instead. The Bleed stays.', null,
      { each: [['bleed', 2], ['drawNext', 1]], ripe: [['lose', [0, 'theirBleed', 2, 36]]], says: { each: 'the enemy gains [2] Bleed, and next round you draw [1] more card', released: 'the enemy gains [6] Bleed', ripe: 'the enemy loses [2] Health for each Bleed on the enemy (up to [36]). The Bleed stays' } }],
    Object.assign({ each: [['if', 'foeBleeding', [['drawNext', 1]]]], released: [['bleed', 6]], ripe: [['lose', [0, 'theirBleed', 2, 30]]], ripeAt: 2, says: { each: 'if the enemy has Bleed, next round you draw [1] more card', released: 'the enemy gains [6] Bleed', ripe: 'the enemy loses [2] Health for each Bleed on the enemy (up to [30]). The Bleed stays' },
      why: 'You read the next cards in the wound, and keep it open for the day on which the reading comes true.', pic: 'A flat stone with a dark liver on it, cut open like a book. Two black birds stand at its edge and look the reader in the face.' }, RITE));

  // ==== Headsman's Trade and Cold Nerve: The Hill-Woman ====
  p = pair('heavy', 'nerve');
  p('w5_unlifted', 'It Will Not Lift Today', 'attack', 1, 2, 'Deal {a17}. Unplayed: next round you have [1] more Effort.', [['hit', 17]], ['Deal {a22}. Unplayed: next round you have [1] more Effort.', [['hit', 22]]],
    { unplayed: [['effortNext', 1]], why: 'A heavy card that you cannot pay for is no dead card any more: it pays for itself next round.', pic: 'A giantess crouches with both arms round a boulder in the grey of morning. It has not moved, and she is not angry.' });
  p('w5_morning', 'Until the Stone Lifts', 'attack', 2, 2, 'Wind-up: at the start of next round, deal {a14}, and [4] more for each card left in your hand when you end this round (up to [20] more). Spoil [12].', [['windup', [['hit', [14, 'leftThen', 4, 20]]]]], ['Wind-up: at the start of next round, deal {a18}, and [5] more for each card left in your hand when you end this round (up to [25] more). Spoil [12].', [['windup', [['hit', [18, 'leftThen', 5, 25]]]]]],
    { spoil: 12, why: 'You begin it, and then do nothing else. The cards you do not play go into the blow.', pic: 'A giantess holds a great stone over her head against a red sky. Below her a line of men with shields has stopped.' });

  // ==== Terror and Cold Nerve: The Silent Woman ====
  p = pair('fear', 'nerve');
  p('w5_lap', 'Her Hands in Her Lap', 'trick', 0, 0, 'When you end this round, the enemy gains {f2} Fear, and [1] more for each card still in your hand (up to [4] more). If there are [3] or more, next round you draw [1] more card.', [['lastly', [], [['fear', [2, 'inHandNow', 1, 4]], ['if', { inHandNow: 3 }, [['drawNext', 1]]]]]], ['When you end this round, the enemy gains {f3} Fear, and [1] more for each card still in your hand (up to [6] more). If there are [3] or more, next round you draw [1] more card.', [['lastly', [], [['fear', [3, 'inHandNow', 1, 6]], ['if', { inHandNow: 3 }, [['drawNext', 1]]]]]]],
    { why: 'What you do not do frightens the enemy as well as anything you could do, and three cards kept back bring a fourth.', pic: 'A woman in grey sits on a bench between two armed men with her hands folded. Both of them have moved a little away.' });
  p('w5_meldar', 'The First Word Since Meldar', 'attack', 3, 1, 'Held. Can only be played if you played no attack card last round. Deal {a10}, and [1] more for each Fear on the enemy (up to [24] more). The enemy is Weakened this round.', [['hit', [10, 'theirFear', 1, 24]], ['weak', 1]], ['Held. Can only be played if you played no attack card last round. Deal {a13}, and [1] more for each Fear on the enemy (up to [30] more). The enemy is Weakened this round and next round.', [['hit', [13, 'theirFear', 1, 30]], ['weak', 2]]],
    { traits: ['held'], needs: 'noAttackLast', needsText: 'You attacked last round, or this is the first round.', cond: true, why: 'One round of silence, one blow. The silent rounds are for Fear.', pic: 'A woman in a burned gateway with her mouth open, and every soldier in front of her has dropped his eyes or his weapon.' });

  // ==== Evil Eye and Cold Nerve: The Alder-Woman ====
  p = pair('curse', 'nerve');
  p('w5_doorstep', 'Left on the Doorstep', 'curse', 1, 1, 'The enemy gains {h3} Hex. Thrown: the enemy gains {h5} Hex.', [['hex', 3]], ['The enemy gains {h4} Hex. Thrown: the enemy gains {h7} Hex.', [['hex', 4]], { thrown: [['hex', 7]] }],
    { thrown: [['hex', 5]], why: 'You throw a hand away for what is in it, and not only for what you might draw.', pic: 'A small bundle of rags tied with hair lies on a farmhouse doorstep in the first snow. No footprints lead to it.' });
  p('w5_askedin', 'Asked In', 'curse', 2, 1, 'Held. The enemy gains {h4} Hex. Unplayed: the enemy loses [1] Health for each Hex on the enemy (up to [8]).', [['hex', 4]], ['Held. The enemy gains {h6} Hex. Unplayed: the enemy loses [1] Health for each Hex on the enemy (up to [12]).', [['hex', 6]], { unplayed: [['lose', [0, 'theirHex', 1, 12]]] }],
    { traits: ['held'], unplayed: [['lose', [0, 'theirHex', 1, 8]]], why: 'Once the Hex is high, you never play this card. You keep it, and it works in every round.', pic: 'A tall pale woman stands in the open door of a cottage at night. Her back, in the mirror behind the family, is hollow like a trough.' });

  // ==== Cold Nerve and Second Sight: The Falconer ====
  p = pair('nerve', 'tempo');
  p('w5_hood', 'Leave the Hood On', 'guard', 1, 1, 'Gain {g7} Guard. Unplayed: you see the cards the enemy will play next round. Those cards are Known. Next round you draw [1] more card.', [['guard', 7]], ['Gain {g10} Guard. Unplayed: you see the cards the enemy will play next round. Those cards are Known. Next round you draw [1] more card.', [['guard', 10]]],
    { unplayed: [['look', 1], ['drawNext', 1]], why: 'In a round in which you need no Guard you keep it, and watch.', pic: 'A hooded falcon on a glove, quite still. Behind it, out of focus, the falconer has seen something in the reeds.' });
  p('w5_heron', 'When the Heron Looks Away', 'attack', 2, 2, 'Held. Deal {a19}. If the enemy shows no attack this round, this card costs [0] Effort.', [['hit', 19]], ['Held. Deal {a25}. If the enemy shows no attack this round, this card costs [0] Effort.', [['hit', 25]]],
    { traits: ['held'], cheaper: ['foeQuiet', 0], why: 'You look ahead for the round in which it rests, and hold the blow until then.', pic: 'A falcon comes down the last yard on a grey heron at the edge of a mere. The heron is looking at a fish.' });

  // ==== The Company and Cold Nerve: The Night-Watchman ====
  p = pair('company', 'nerve');
  p('w5_secondwatch', 'The Second Watch', 'companion', 0, 1, 'Gain {c7} Guard. Unplayed: at the start of next round, a Recruit is added to your hand.', [['guard', 7]], ['Gain {c9} Guard. Unplayed: at the start of next round, [2] Recruits are added to your hand.', [['guard', 9]], { unplayed: [['later', 1, [['muster', 2]]]] }],
    { unplayed: [['later', 1, [['muster', 1]]]], why: 'A man you let sleep this round brings another with him in the next.', pic: 'A moth-eyed watchman with a lantern bends over four sleeping men on the floor of a guardroom and touches one on the shoulder.' });
  p('w5_fivemen', 'Five Men and a Lantern', 'trick', 2, 1, 'Lasting. When you end a round, gain [3] Guard for each Companion card in your hand (up to [12]), and those cards stay in your hand.', [['lastly', [], [['fieldGuard', [0, 'companionsHand', 3, 12]], ['holdType', 'companion']]]],
    ['Lasting. A Recruit is added to your hand. When you end a round, gain [4] Guard for each Companion card in your hand (up to [16]), and those cards stay in your hand.', [['muster', 1], ['lastly', [], [['fieldGuard', [0, 'companionsHand', 4, 16]], ['holdType', 'companion']]]], { lasts: { each: [['lastly', [], [['fieldGuard', [0, 'companionsHand', 4, 16]], ['holdType', 'companion']]]] } }],
    { lasts: { each: [['lastly', [], [['fieldGuard', [0, 'companionsHand', 3, 12]], ['holdType', 'companion']]]] }, why: 'Your people guard you without being played, until the round in which you need all of them at once.', pic: 'Five men stand in a ring with their backs to each other in thick fog. One lantern on the ground between them lights their boots.' });

  // ==== Cold Nerve and The Stone Rite: The Mound-Sitter ====
  p = pair('nerve', 'rite');
  p('w5_mound', 'Sit on the Mound', 'guard', 0, 1, 'Gain {g7} Guard. Unplayed: your Rite counts [1] more round, and next round you draw [1] more card.', [['guard', 7]], ['Gain {g10} Guard. Unplayed: your Rite counts [1] more round, and next round you draw [1] more card.', [['guard', 10]]],
    { unplayed: [['ripen', 1], ['drawNext', 1]], lights: 'rite', why: 'A card that you leave lying ripens the Rite, and still guards you in the round in which you need it.', pic: 'A woman wrapped in a blanket sits on top of a burial mound under the stars, her back to us. Frost lies on her shoulders.' });
  p('w5_ninth', 'The Last of Nine Nights', 'rite', 2, 1, 'Each round: gain [2] Guard for each card still in your hand (up to [8]). Released: deal [2] damage for each card in your hand (up to [12]). Ripe after [3] rounds: deal [5] damage for each card in your hand (up to [40]) instead.', [['rite']],
    ['Each round: gain [3] Guard for each card still in your hand (up to [12]). Released: deal [2] damage for each card in your hand (up to [12]). Ripe after [3] rounds: deal [6] damage for each card in your hand (up to [42]) instead.', null,
      { each: [['fieldGuard', [0, 'inHandNow', 3, 12]]], ripe: [['fieldHit', [0, 'inHandNow', 6, 42]]], says: { each: 'gain [3] Guard for each card still in your hand (up to [12])', released: 'deal [2] damage for each card in your hand (up to [12])', ripe: 'deal [6] damage for each card in your hand (up to [42])' } }],
    Object.assign({ each: [['fieldGuard', [0, 'inHandNow', 2, 8]]], released: [['fieldHit', [0, 'inHandNow', 2, 12]]], ripe: [['fieldHit', [0, 'inHandNow', 5, 40]]], ripeAt: 3, says: { each: 'gain [2] Guard for each card still in your hand (up to [8])', released: 'deal [2] damage for each card in your hand (up to [12])', ripe: 'deal [5] damage for each card in your hand (up to [40])' },
      why: 'You play little while it stands, and release it at the start of a round, before you touch a card.', pic: 'Nine short cuts in a mound’s turf, the ninth fresh. The low stone door behind them stands a hand’s breadth open.' }, RITE));

  // ==== Evil Eye and Headsman's Trade: The Nail-Smith ====
  p = pair('curse', 'heavy');
  p('w5_onemore', 'One More Nail', 'curse', 0, 1, 'The enemy gains {h3} Hex. If you have played a Heavy card this round, the enemy gains {h6} Hex instead.', [['if', 'heavyPlayed', [['hex', 6]], [['hex', 3]]]], ['The enemy gains {h4} Hex. If you have played a Heavy card this round, the enemy gains {h8} Hex instead.', [['if', 'heavyPlayed', [['hex', 8]], [['hex', 4]]]]],
    { cond: true, why: 'A heavy round leaves 1 Effort over. This is what it is for.', pic: 'A small smith with stone-grey skin holds a long nail against a name carved in a door and lifts his hammer.' });
  p('w5_driven', 'Driven to the Head', 'curse', 2, 1, 'Lasting. The enemy gains {h2} Hex. Each time you play a Heavy card, the enemy loses [1] Health for each Hex on the enemy (up to [10]).', [['hex', 2]], ['Lasting. The enemy gains {h4} Hex. Each time you play a Heavy card, the enemy loses [1] Health for each Hex on the enemy (up to [14]).', [['hex', 4]], { lasts: { heavy: [['lose', [0, 'theirHex', 1, 14]]] } }],
    { lasts: { heavy: [['lose', [0, 'theirHex', 1, 10]]] }, why: 'Each heavy blow drives in everything you have said about the enemy before.', pic: 'A plank door studded with hundreds of nails, a name under each. A hammer blow has just sunk one to its head, and the wood round it is wet.' });

  // ==== The Company and Headsman's Trade: The Ram-Captain ====
  p = pair('company', 'heavy');
  p('w5_instep', 'In Step', 'companion', 0, 1, 'Gain {c7} Guard. If you have played a Heavy card this round, this card costs [0] Effort.', [['guard', 7]], ['Gain {c10} Guard. If you have played a Heavy card this round, this card costs [0] Effort.', [['guard', 10]]],
    { cheaper: ['heavyPlayed', 0], why: 'After a heavy blow your people still get their shields up in time.', pic: 'Boots of a dozen people hit wet ground at the same moment under a ram slung on ropes. Shields are held over it like a roof.' });
  p('w5_halvard', 'The Ram Called Halvard', 'attack', 3, 3, 'Deal {a34}. This attack ignores Guard. This card costs [1] Effort less for each Companion card you have played this round (at least [1]).', [['hit', 34, { through: true }]], ['Deal {a41}. This attack ignores Guard. This card costs [1] Effort less for each Companion card you have played this round (at least [1]).', [['hit', 41, { through: true }]]],
    { lessPer: ['companionsNow', 1], costLeast: 1, why: 'One heavy blow in a round, and everybody you have must carry it.', pic: 'A battering ram with a scarred iron man’s face for a head, in the hands of an orc woman and twenty others, a yard before a gate.' });

  // ==== Headsman's Trade and Fencing Loft: The Double-Pay Man ====
  p = pair('heavy', 'loft');
  p('w5_point', 'Point in the Ground', 'guard', 0, 1, 'Gain {g8} Guard. Stance: if you have played a Heavy card this round, next round you have [1] more Effort.', [['guard', 8]], ['Gain {g11} Guard. Stance: if you have played a Heavy card this round, next round you have [1] more Effort.', [['guard', 11]]],
    { stance: [['if', 'heavyPlayed', [['effortNext', 1]]]], lights: 'heavyPlayed', why: 'The blow first, the guard last, and the next round begins with more.', pic: 'A man in slashed sleeves leans on a sword as long as he is tall, its point in the mud, and breathes through his mouth.' });
  p('w5_overback', 'Over and Back', 'attack', 2, 2, 'Deal {a15}. Stance: Wind-up: at the start of next round, deal {a18}. Spoil [10].', [['hit', 15]], ['Deal {a18}. Stance: Wind-up: at the start of next round, deal {a23}. Spoil [10].', [['hit', 18]], { stance: [['windup', [['hit', 23]]]] }],
    { stance: [['windup', [['hit', 18]]]], spoil: 10, why: 'You end on your heaviest card, and have to come through one round to get the second half of it.', pic: 'A two-handed sword at the end of its arc, a broken pike still in the air, and the man already turning his hips for the way back.' });

  // ==== Headsman's Trade and The Stone Rite: The Stone-Raiser ====
  p = pair('heavy', 'rite');
  p('w5_wedge', 'A Wedge Under It', 'attack', 1, 2, 'Deal {a15}. Your Rite counts [1] more round and cannot be broken this round.', [['hit', 15], ['ripen', 1], ['turn', 'riteFast']], ['Deal {a19}. Your Rite counts [1] more round and cannot be broken this round.', [['hit', 19], ['ripen', 1], ['turn', 'riteFast']]],
    { lights: 'rite', why: 'The round in which you swing and have no Guard is no longer the round that costs you the Rite.', pic: 'A woman drives a wooden wedge under a tilting stone with a sledgehammer. The rope round the stone has just gone slack.' });
  p('w5_thesk', 'The Stone at Thesk', 'rite', 3, 1, 'Each round: gain [4] Guard. Each Heavy card you play makes this Rite count [1] more round. Released: deal [10] damage. Ripe after [4] rounds: deal [42] damage instead.', [['rite']],
    ['Each round: gain [6] Guard. Each Heavy card you play makes this Rite count [1] more round. Released: deal [10] damage. Ripe after [3] rounds: deal [42] damage instead.', null, { each: [['fieldGuard', 6]], ripeAt: 3, says: { each: 'gain [6] Guard', also: 'Each Heavy card you play makes it count [1] more round', released: 'deal [10] damage', ripe: 'deal [42] damage' } }],
    Object.assign({ heavy: [['ripen', 1]], each: [['fieldGuard', 4]], released: [['fieldHit', 10]], ripe: [['fieldHit', 42]], ripeAt: 4, says: { each: 'gain [4] Guard', also: 'Each Heavy card you play makes it count [1] more round', released: 'deal [10] damage', ripe: 'deal [42] damage' },
      why: 'Each heavy blow also raises the stone. Three rounds of them, and it comes down.', pic: 'One huge stone half raised on a bare hill, held by a single rope that runs over a woman’s shoulder. Nobody else is there.' }, RITE));

  // ==== Headsman's Trade and The Wolfskin: The Woodcutter ====
  p = two('heavy');
  p('w5_axe', 0, 'The long blow as a human pays for the change, and after a heavy round the wolf is quiet.',
    ['The Axe by the Door', 'attack', 2, 'Deal {a18}. When you next become a wolf, gain [1] Effort.', [['hit', 18], ['when', 'wolf', [['effort', 1]]]], ['Deal {a23}. When you next become a wolf, gain [1] Effort.', [['hit', 23], ['when', 'wolf', [['effort', 1]]]]], { pic: 'A woodcutter stands in the door of his hut at dusk, one hand on the axe that leans there, and listens.' }],
    ['Nothing to Hold It With', 'attack', 1, `Deal {a10}. If you have played a Heavy card this round, the ${CLAIM} does not rise at the end of this round.`, [['hit', 10], ['if', 'heavyPlayed', [['restClaim']]]], [`Deal {a13}. If you have played a Heavy card this round, the ${CLAIM} does not rise at the end of this round.`, [['hit', 13], ['if', 'heavyPlayed', [['restClaim']]]]], { cond: true, pic: 'The same door, the axe fallen across the threshold, and a grey wolf with its forepaw on the handle.' }]);
  p('w5_barred', 2, 'The change costs you nothing, if you can wait for it for a round, and the blow falls as it comes.',
    ['Barred From Outside', 'attack', 2, `Wind-up: at the start of next round, you become a wolf, and deal {a16}. Spoil [10].`, [['windup', [['if', 'human', [['change']]], ['hit', 16]]]], [`Wind-up: at the start of next round, you become a wolf, and deal {a21}. Spoil [12].`, [['windup', [['if', 'human', [['change']]], ['hit', 21]]]], { spoil: 12 }], { spoil: 10, pic: 'A hut door with a heavy bar across it, on the outside. An old woman is just lowering it, and the man inside is helping her with his voice.' }],
    ['Through the Door', 'attack', 2, `Deal {a15}. If the enemy lost [12] Health or more to this attack, the ${CLAIM} falls by [4].`, [['hit', 15, { then: [['claim', -4]], min: 12 }]], [`Deal {a20}. If the enemy lost [12] Health or more to this attack, the ${CLAIM} falls by [5].`, [['hit', 20, { then: [['claim', -5]], min: 12 }]]], { pic: 'The same door bursting outwards in splinters, the bar in two pieces, and the head and shoulders of a grey wolf coming through.' }]);

  // ==== Terror and Second Sight: The Kettle-Drummer ====
  p = pair('fear', 'tempo');
  p('w5_before', 'The Beat Before', 'trick', 0, 0, 'The enemy gains [2] Fear for each Known card the enemy shows (up to [6]). If it shows none, draw [1] card.', [['if', { knownShown: 1 }, [['fearFlat', [0, 'knownShown', 2, 6]]], [['draw', 1]]]], ['The enemy gains [3] Fear for each Known card the enemy shows (up to [9]). If it shows none, draw [1] card.', [['if', { knownShown: 1 }, [['fearFlat', [0, 'knownShown', 3, 9]]], [['draw', 1]]]]],
    { lights: { knownShown: 1 }, why: 'To know what comes is one thing. To let the enemy hear that you know is another.', pic: 'A drummer on a grey horse, both sticks raised. In the front rank opposite, men have already begun to flinch.' });
  p('w5_deadmarch', 'The Dead March', 'trick', 2, 1, 'Lasting. The enemy gains {f4} Fear. At the start of each round you have Read, if the enemy has [6] Fear or more and shows an attack, it loses [6] Fear, and its attack with the highest damage is not played.', [['fear', 4]],
    ['Lasting. The enemy gains {f6} Fear. At the start of each round you have Read, if the enemy has [5] Fear or more and shows an attack, it loses [5] Fear, and its attack with the highest damage is not played.', [['fear', 6]], { lasts: { each: [['if', 'read', [['if', { theirFear: 5 }, [['if', 'foeAttacks', [['calm', 5], ['delay', true]]]]]]]] } }],
    { lasts: { each: [['if', 'read', [['if', { theirFear: 6 }, [['if', 'foeAttacks', [['calm', 6], ['delay', true]]]]]]]] }, why: 'Fear stops being a way to win and becomes a way to live: each round you know, one blow less.', pic: 'Muffled kettledrums hung with black cloth on a slow horse, and an army that walks to their beat with its weapons reversed.' });

  // ==== The Company and Terror: The Ship-Mistress ====
  p = pair('company', 'fear');
  p('w5_shields', 'Shields Along the Rail', 'companion', 0, 0, 'The enemy gains [2] Fear for each Companion card you have played this round, this one included (up to [6]).', [['fearFlat', [2, 'companionsNow', 2, 4]]], ['The enemy gains [3] Fear for each Companion card you have played this round, this one included (up to [9]).', [['fearFlat', [3, 'companionsNow', 3, 6]]]],
    { cond: true, lights: 'companionPlayed', why: 'You play it last, when everybody already stands there.', pic: 'The side of a longship in grey water. One shield after another is hung over the rail, and the last of the row is still in a hand.' });
  p('w5_prow', 'The Head on the Prow', 'ally', 2, 1, 'Ally with {c9} Health. Each round: the enemy gains [2] Fear, and [1] more for each Companion card you have played this round (up to [4] more).', [['ally', 9]], ['Ally with {c12} Health. Each round: the enemy gains [3] Fear, and [1] more for each Companion card you have played this round (up to [5] more).', [['ally', 12]], { deed: [['fearFlat', [3, 'companionsNow', 1, 5]]], says: { each: 'the enemy gains [3] Fear, and [1] more for each Companion card you have played this round (up to [5] more)' } }],
    { deed: [['fearFlat', [2, 'companionsNow', 1, 4]]], says: { each: 'the enemy gains [2] Fear, and [1] more for each Companion card you have played this round (up to [4] more)' }, why: 'It does nothing but look, and it looks worse the more people stand behind it.', pic: 'The carved head of a beast on the prow of a ship comes out of the fog over a beach, mouth open, higher than the houses.' });

  // ==== Terror and Fencing Loft: The Black Mask ====
  p = pair('fear', 'loft');
  p('w5_eleven', 'Eleven Have Seen It', 'guard', 0, 1, 'Gain {g7} Guard. Stance: the enemy gains [1] Fear for each [2] Guard you have (up to [6]).', [['guard', 7]], ['Gain {g10} Guard. Stance: the enemy gains [1] Fear for each [2] Guard you have (up to [9]).', [['guard', 10]], { stance: [['fearFlat', [0, 'guard', .5, 9]]] }],
    { stance: [['fearFlat', [0, 'guard', .5, 6]]], why: 'Guard that stands at the end of the round is Fear as well, before a blow has touched it.', pic: 'A duellist in a black mask with her blade held across her body, waiting. Eleven notches are cut into the crossguard.' });
  p('w5_maskoff', 'The Mask Comes Off', 'attack', 2, 1, 'Deal {a8}. Stance: the enemy deals [1] less damage this round for each Fear on the enemy (up to [14]).', [['hit', 8]], ['Deal {a11}. Stance: the enemy deals [1] less damage this round for each Fear on the enemy (up to [20]).', [['hit', 11]], { stance: [['cut', [0, 'theirFear', 1, 20]]] }],
    { stance: [['cut', [0, 'theirFear', 1, 14]]], lights: { theirFear: 4 }, why: 'An attack that is your Guard as well, for as long as the enemy is afraid of you.', pic: 'A black mask hangs from a woman’s hand. We see only the man in front of her, who has seen her face.' });

  // ==== Terror and The Wolfskin: The Howler ====
  p = two('fear');
  p('w5_shutters', 1, 'The Fear that the change brings is what keeps the Claim down.',
    ['Bolt the Shutters', 'guard', 1, 'Gain {g7} Guard. When you next become a wolf, the enemy gains [5] Fear.', [['guard', 7], ['when', 'wolf', [['fearFlat', 5]]]], ['Gain {g9} Guard. When you next become a wolf, the enemy gains [8] Fear.', [['guard', 9], ['when', 'wolf', [['fearFlat', 8]]]]], { pic: 'A woman pushes the bolt across a wooden shutter at dusk. Her own shadow on the boards has ears.' }],
    ['It Goes Round the House', 'attack', 1, `Deal {a7}. If the enemy has [6] Fear or more, the ${CLAIM} falls by [3].`, [['hit', 7], ['if', { theirFear: 6 }, [['claim', -3]]]], [`Deal {a9}. If the enemy has [5] Fear or more, the ${CLAIM} falls by [4].`, [['hit', 9], ['if', { theirFear: 5 }, [['claim', -4]]]]], { cond: true, pic: 'The same shutter from outside by moonlight, and a grey wolf with its nose at the crack.' }]);
  p('w5_answer', 2, 'You go back and forth as often as you can. Each howl frightens the enemy and brings you a card.',
    ['Answer It From the Wall', 'trick', 1, 'Lasting. The enemy gains {f3} Fear. Each time you become a wolf, the enemy gains [5] Fear, and you draw [1] card.', [['fear', 3]], ['Lasting. The enemy gains {f5} Fear. Each time you become a wolf, the enemy gains [7] Fear, and you draw [1] card.', [['fear', 5]], { lasts: { changed: [['fearFlat', 7], ['draw', 1]] } }], { lasts: { changed: [['fearFlat', 5], ['draw', 1]] }, pic: 'A woman on a palisade throws her head back and howls at the dark fields. The sentry next to her has taken a step away.' }],
    ['All Night in the Valley', 'trick', 1, `Lasting. At the start of each round, the enemy gains [1] Fear for each ${CLAIM} (up to [5]).`, [], [`Lasting. The enemy gains {f3} Fear. At the start of each round, the enemy gains [1] Fear for each ${CLAIM} (up to [8]).`, [['fear', 3]], { lasts: { each: [['fearFlat', [0, 'claim', 1, 8]]] } }], { lasts: { each: [['fearFlat', [0, 'claim', 1, 5]]] }, pic: 'The same palisade seen from the hill, all its fires lit, and the black outline of a howling wolf in front.' }]);

  // ==== The Company and Evil Eye: The Mother of Thirteen ====
  p = pair('company', 'curse');
  p('w5_oneleft', 'One Is Always Missing', 'trick', 1, 0, 'Can only be played if you have a Companion card in your hand. Set one aside until the fight ends. The enemy gains {h3} Hex. A Recruit is added to your hand.', [['spend', 'companion', [['hex', 3], ['muster', 1]]]], ['Can only be played if you have a Companion card in your hand. Set one aside until the fight ends. The enemy gains {h3} Hex. [2] Recruits are added to your hand.', [['spend', 'companion', [['hex', 3], ['muster', 2]]]]],
    { most: 2, needs: 'companionHand', needsText: 'There is no Companion card in your hand.', why: 'The weakest of your people is never wasted, and there is always another one.', pic: 'A mother at a long table counts children with a spoon. One bowl stands full, with nobody behind it.' });
  p('w5_brynka', 'Brynka’s Thirteenth', 'ally', 3, 2, 'Ally with {c6} Health. Each round: the enemy gains [1] Hex. When this Ally falls: the enemy gains [2] Hex, and at the start of next round this Ally stands again.', [['ally', 6]], ['Ally with {c9} Health. Each round: the enemy gains [1] Hex. When this Ally falls: the enemy gains [3] Hex, and at the start of next round this Ally stands again.', [['ally', 9]], { falls: [['hexFlat', 3], ['later', 1, [['standAgain', 9]]]], says: { each: 'the enemy gains [1] Hex', also: 'When it falls: the enemy gains [3] Hex, and next round it stands again' } }],
    { deed: [['hexFlat', 1]], falls: [['hexFlat', 2], ['later', 1, [['standAgain', 6]]]], says: { each: 'the enemy gains [1] Hex', also: 'When it falls: the enemy gains [2] Hex, and next round it stands again' }, why: 'Somebody stands beside you in every round of the fight. The enemy pays for each one it takes.', pic: 'Thirteen children in a row by height before a turf house, all with the same face. The smallest wears a shirt that is still wet with earth.' });

  // ==== Evil Eye and Fencing Loft: The Left-Handed ====
  p = pair('curse', 'loft');
  p('w5_otherhand', 'With the Other Hand', 'curse', 0, 0, 'The enemy gains {h1} Hex. Stance: the enemy gains {h2} Hex.', [['hex', 1]], ['The enemy gains {h2} Hex. Stance: the enemy gains {h3} Hex.', [['hex', 2]], { stance: [['hex', 3]] }],
    { stance: [['hex', 2]], why: 'The last thing you do in a round is small, costs nothing, and stays on the enemy.', pic: 'A swordsman salutes with the right hand. Behind his back the fingers of the left one are crossed in a sign.' });
  p('w5_tied', 'The Hand They Tied', 'curse', 2, 1, LAST + 'if your last card of the round before was an attack card, the enemy gains [3] Hex. If it was a Curse card, your first attack this round deals [1] more damage for each Hex on the enemy (up to [14] more).', [],
    [LAST + 'if your last card of the round before was an attack card, the enemy gains [4] Hex. If it was a Curse card, your first attack this round deals [1] more damage for each Hex on the enemy (up to [20] more).', null, { lasts: { each: [['if', 'endedAttack', [['hexFlat', 4]]], ['if', 'endedCurse', [['once', [0, 'theirHex', 1, 20]]]]] } }],
    { lasts: { each: [['if', 'endedAttack', [['hexFlat', 3]]], ['if', 'endedCurse', [['once', [0, 'theirHex', 1, 14]]]]] }, why: 'You end one round with the blade and the next with a curse, and each hand prepares the other.', pic: 'Cut cords on a loft floor. A woman takes the sword over into her left hand, and for the first time she smiles.' });

  // ==== The Company and Second Sight: The General's Daughter ====
  p = pair('company', 'tempo');
  p('w5_rider', 'A Rider Back From the Ford', 'companion', 0, 0, 'Gain {c3} Guard. You see the cards the enemy will play next round. Those cards are Known. Order: draw [1] card.', [['guard', 3], ['look', 1], ['if', 'companionPlayed', [['draw', 1]]]], ['Gain {c4} Guard. You see the cards the enemy will play next round. Those cards are Known. Draw [1] card.', [['guard', 4], ['look', 1], ['draw', 1]]],
    { cond: true, lights: 'companionPlayed', why: 'One of your people tells you what comes, so that you know which of the others to send.', pic: 'A mud-spattered rider bends from the saddle to a girl at a field table and points behind him with the whole arm.' });
  p('w5_table', 'Lead Men on a Table', 'trick', 2, 1, 'Lasting. At the start of each round you have Read, take a Companion card from your draw pile into your hand. It costs [1] Effort less.', [], [null, null, { cost: 0 }],
    { lasts: { each: [['if', 'read', [['fetchLess', 'companion', 1]]]] }, why: 'In each round that you saw coming, the right people already stand there, and come cheaper.', pic: 'Lead soldiers on a map table by candlelight. A girl’s hand has just set one of them on a bridge.' });

  // ==== The Stone Rite and Second Sight: The Sun-Stone ====
  p = pair('rite', 'tempo');
  p('w5_shadow', 'The Shadow on the Third Step', 'trick', 1, 0, 'Can only be played if a Rite of yours stands. If the enemy shows no attack this round, your Rite counts [2] more rounds. If it shows one, your Rite cannot be broken this round. Read: draw [1] card.', [['if', 'foeQuiet', [['ripen', 2]], [['turn', 'riteFast']]], ['if', 'read', [['draw', 1]]]], ['Can only be played if a Rite of yours stands. Your Rite cannot be broken this round. If the enemy shows no attack this round, your Rite counts [3] more rounds. Read: draw [1] card.', [['turn', 'riteFast'], ['if', 'foeQuiet', [['ripen', 3]]], ['if', 'read', [['draw', 1]]]]],
    Object.assign({ cond: true, why: 'It helps the Rite in both kinds of round. You decide which one you want it for.' }, STANDS, { pic: 'The shadow of a standing stone lies over the first two steps of an old stair and touches the edge of the third. Somebody kneels beside it.' }));
  p('w5_notch', 'The Light in the Notch', 'rite', 2, 1, 'Each round: gain [3] Guard, and you see the cards the enemy will play next round. Those cards are Known. Released: deal [8] damage. Ripe after [2] rounds: deal [16] damage instead, or [34] if the enemy shows no attack this round.', [['rite']],
    ['Each round: gain [5] Guard, and you see the cards the enemy will play next round. Those cards are Known. Released: deal [8] damage. Ripe after [2] rounds: deal [21] damage instead, or [41] if the enemy shows no attack this round.', null, { each: [['fieldGuard', 5], ['look', 1]], ripe: [['if', 'foeQuiet', [['fieldHit', 41]], [['fieldHit', 21]]]], says: { each: 'gain [5] Guard, and you see the cards the enemy will play next round, and they are Known', released: 'deal [8] damage', ripe: 'deal [21] damage, or [41] if the enemy shows no attack this round' } }],
    Object.assign({ each: [['fieldGuard', 3], ['look', 1]], released: [['fieldHit', 8]], ripe: [['if', 'foeQuiet', [['fieldHit', 34]], [['fieldHit', 16]]]], ripeAt: 2, says: { each: 'gain [3] Guard, and you see the cards the enemy will play next round, and they are Known', released: 'deal [8] damage', ripe: 'deal [16] damage, or [34] if the enemy shows no attack this round' },
      why: 'The Rite shows you its own hour. You let it stand until then.', pic: 'The first ray of the midwinter sun passes through a notch in a tall stone and falls in a line across a dark valley onto one door.' }, RITE));

  // ==== The Company and Fencing Loft: The Drill-Mistress ====
  p = pair('company', 'loft');
  p('w5_poles', 'Thirty Poles', 'companion', 0, 1, 'Gain {c6} Guard. Stance: at the start of next round, [2] Recruits are added to your hand.', [['guard', 6]], ['Gain {c8} Guard. Stance: at the start of next round, [3] Recruits are added to your hand.', [['guard', 8]], { stance: [['later', 1, [['muster', 3]]]] }],
    { stance: [['later', 1, [['muster', 2]]]], why: 'If your people come last this round, there are more of them in the next.', pic: 'Thirty farm boys with poles in three crooked rows on a village green, and a woman with a stick who walks along the first.' });
  p('w5_weeks', 'Three Weeks of It', 'trick', 2, 1, 'Lasting. When you end a round, if the last card you played is a Companion card, it takes effect once more.', [['lastly', [], [['lastOnceMore', 'companion']]]], [null, null, { cost: 0 }],
    { lasts: { each: [['lastly', [], [['lastOnceMore', 'companion']]]] }, why: 'You save your best Companion card for the end of the round.', pic: 'The same village green trodden to mud. Thirty boys lower thirty poles in one movement, and nobody gives the word.' });

  // ==== The Company and The Wolfskin: The Pack-Mother ====
  p = two('company');
  p('w5_whistle', 1, 'You change for the sake of those who come when you do.',
    ['The Swan-Bone Whistle', 'companion', 1, 'Gain {c6} Guard. When you next become a wolf, [2] Recruits are added to your hand.', [['guard', 6], ['when', 'wolf', [['muster', 2]]]], ['Gain {c8} Guard. When you next become a wolf, [3] Recruits are added to your hand.', [['guard', 8], ['when', 'wolf', [['muster', 3]]]]], { pic: 'A woman in a wolf-hide hood blows a whistle made of a bird’s bone. Between the birches, grey shapes have raised their heads.' }],
    ['They Fall In Behind', 'attack', 1, 'Deal {a5}. If you have played a Companion card this round, deal {a5} again.', [['hit', 5], ['if', 'companionPlayed', [['hit', 5]]]], ['Deal {a7}. If you have played a Companion card this round, deal {a7} again.', [['hit', 7], ['if', 'companionPlayed', [['hit', 7]]]]], { cond: true, pic: 'The same birches in snow, a three-legged wolf at a run, and a dozen others in its track.' }]);
  p('w5_name', 2, 'As long as your people speak to you, you can stay a wolf, and it costs you nothing.',
    ['They Know His Name', 'trick', 1, 'Lasting. Each time you play a Companion card, gain [3] Guard.', [], [null, null, { cost: 0 }], { lasts: { played: ['companion', [['fieldGuard', 3]]] }, pic: 'Four men stand round a bound man at a camp fire and talk to him, one after the other. His eyes are still yellow.' }],
    ['They Do Not Run From It', 'trick', 1, `Lasting. Each time you play a Companion card, the enemy loses [3] Health, and the ${CLAIM} falls by [1].`, [], [null, null, { cost: 0 }], { lasts: { played: ['companion', [['lose', 3], ['claim', -1]]] }, pic: 'The same camp fire, and a great wolf lying between the men, who have moved their blankets closer to it.' }]);

  // ==== Fencing Loft and The Stone Rite: The Priest of the Grove ====
  p = pair('loft', 'rite');
  p('w5_ring', 'Back Into the Ring', 'attack', 0, 1, 'Deal {a8}. Stance: your Rite cannot be broken this round.', [['hit', 8]], ['Deal {a11}. Stance: your Rite cannot be broken this round.', [['hit', 11]]],
    { stance: [['turn', 'riteFast']], lights: 'rite', why: 'You can go out and strike, and still stand before the stones when the enemy comes.', pic: 'A swordsman steps backwards between two standing stones, blade still out in front of him, one foot already inside the ring.' });
  p('w5_grove', 'The Grove at Naur', 'rite', 3, 1, 'Each round: gain [4] Guard. While this Rite stands, your Stance effects happen [2] times. Released: deal [10] damage. Ripe after [3] rounds: deal [28] damage instead.', [['rite']],
    ['Each round: gain [6] Guard. While this Rite stands, your Stance effects happen [2] times. Released: deal [10] damage. Ripe after [3] rounds: deal [36] damage instead.', null, { each: [['fieldGuard', 6]], ripe: [['fieldHit', 36]], says: { each: 'gain [6] Guard', also: 'Your Stance effects happen [2] times', released: 'deal [10] damage', ripe: 'deal [36] damage' } }],
    Object.assign({ twoStances: true, each: [['fieldGuard', 4]], released: [['fieldHit', 10]], ripe: [['fieldHit', 28]], ripeAt: 3, says: { each: 'gain [4] Guard', also: 'Your Stance effects happen [2] times', released: 'deal [10] damage', ripe: 'deal [28] damage' },
      why: 'Within the grove every guard counts twice. The hard question is when to let it go.', pic: 'A ring of old oaks at night, and in it a man with a drawn sword who walks round one tree, as he has for years.' }, RITE));

  // ==== The Stone Rite and The Wolfskin: The Lamb-Taker ====
  p = two('rite');
  p('w5_lambs', 0, 'The human ripens the Rite, and the Rite quiets the wolf.',
    ['Count the Lambs', 'guard', 1, 'Gain {g7} Guard. If you end this round as a human, your Rite counts [1] more round.', [['guard', 7], ['atEnd', 'human', [['ripen', 1]]]], ['Gain {g10} Guard. If you end this round as a human, your Rite counts [1] more round.', [['guard', 10], ['atEnd', 'human', [['ripen', 1]]]]], { lights: 'rite', pic: 'A shepherdess stands at a gap in a stone wall at dusk and lets the lambs through under her hand, one by one.' }],
    ['One Short', 'attack', 1, `Deal {a7}. If a Rite of yours stands, the ${CLAIM} does not rise at the end of this round.`, [['hit', 7], ['if', 'rite', [['restClaim']]]], [`Deal {a10}. If a Rite of yours stands, the ${CLAIM} does not rise at the end of this round.`, [['hit', 10], ['if', 'rite', [['restClaim']]]]], { cond: true, lights: 'rite', pic: 'The same gap in the wall, and a grey wolf that carries a lamb towards a standing stone as gently as its own young.' }]);
  p('w5_promised', 2, 'The stone gives when you become a wolf, and the wolf takes the stone down in the end.',
    ['What the Stone Was Promised', 'trick', 1, 'Can only be played if a Rite of yours stands. When you next become a wolf, your Rite does what its card says after Released, or after Ripe if it is Ripe. It stays on the field.', [['when', 'wolf', [['riteEcho']]]], [null, null, { cost: 0 }], Object.assign({}, STANDS, { pic: 'A woman ties a red thread round the neck of a lamb. The other end of it is already wound round a standing stone.' })],
    ['Over the Stones', 'attack', 1, 'Deal {a8}, and [6] more for each round your Rite has stood (up to [24] more). Then your Rite is broken.', [['hit', [8, 'riteRounds', 6, 24]], ['riteBreaks']], ['Deal {a10}, and [8] more for each round your Rite has stood (up to [28] more). Then your Rite is broken.', [['hit', [10, 'riteRounds', 8, 28]], ['riteBreaks']]], { lights: 'rite', pic: 'The same stone falling, the red thread torn, and a grey wolf in the middle of its leap over it.' }]);

  // ==== The pairs of The Wolfskin that had one card: The Stepson, The Fencing-Tutor, The Ice-Fisher, The Wolfcoat ====
  two('curse')('w5_glove', 0, 'The curse that the human lays is what the wolf bites into.',
    ['The Glove Fits', 'curse', 1, 'The enemy gains {h2} Hex. When you next become a wolf, the enemy gains [3] Hex.', [['hex', 2], ['when', 'wolf', [['hexFlat', 3]]]], ['The enemy gains {h3} Hex. When you next become a wolf, the enemy gains [5] Hex.', [['hex', 3], ['when', 'wolf', [['hexFlat', 5]]]]], { pic: 'A boy draws a glove of grey wolf hide over his hand. His stepmother holds the other one ready.' }],
    ['The Glove Does Not Come Off', 'attack', 1, 'Deal {a4}, and [1] more for each Hex on the enemy (up to [8] more).', [['hit', [4, 'theirHex', 1, 8]]], ['Deal {a6}, and [1] more for each Hex on the enemy (up to [12] more).', [['hit', [6, 'theirHex', 1, 12]]]], { lights: { theirHex: 1 }, pic: 'A grey foreleg with the torn cuff of a boy’s shirt round it, and the wolf’s teeth pulling at the seam.' }]);
  two('loft')('w5_lesson', 2, 'You take the other form between two rounds, when nobody can use it against you, and begin with the whole of your Effort.',
    ['Lesson Over', 'guard', 1, `Gain {g8} Guard. Stance: at the start of next round, ${CHANGE}, and draw [1] card.`, [['guard', 8]], [`Gain {g11} Guard. Stance: at the start of next round, ${CHANGE}, and draw [1] card.`, [['guard', 11]]], { stance: [['later', 1, [['change'], ['draw', 1]]]], pic: 'A fencing tutor hangs up his mask beside the window of a loft. The moon stands in the window, and his pupil is still tying her shoe.' }],
    ['He Bows, and Goes', 'attack', 1, `Deal {a9}. Stance: at the start of next round, ${CHANGE}. The ${CLAIM} takes [4] less Health from you.`, [['hit', 9]], [`Deal {a12}. Stance: at the start of next round, ${CHANGE}. The ${CLAIM} takes [6] less Health from you.`, [['hit', 12]], { stance: [['later', 1, [['ease', 6], ['change']]]] }], { stance: [['later', 1, [['ease', 4], ['change']]]], pic: 'The same loft, the window open, and a grey wolf with its forelegs stretched low before the overturned bench.' }]);
  two('nerve')('w5_onepull', 2, 'The wolf keeps the hand together, and the human strikes with all of it at once.',
    ['One Pull on the Line', 'attack', 1, 'Deal {a6}, and [3] more for each other card in your hand (up to [18] more).', [['hit', [6, 'handOthers', 3, 18]]], ['Deal {a7}, and [4] more for each other card in your hand (up to [24] more).', [['hit', [7, 'handOthers', 4, 24]]]], { pic: 'A man on a frozen lake has jumped up from his stool. The line in his hands runs straight down into the black hole, and it is taut.' }],
    ['Through the Ice', 'attack', 1, 'Deal {a9}. The cards in your hand stay in your hand when this round ends.', [['hit', 9], ['keepHand']], ['Deal {a12}. The cards in your hand stay in your hand when this round ends.', [['hit', 12], ['keepHand']]], { pic: 'The same lake, the ice broken open in a wide ring, and the head of a grey wolf coming up in it.' }]);
  two('tempo')('w5_when', 2, 'What you know of the enemy pays for the change, and its quiet rounds pay for staying a wolf.',
    ['He Knows When', 'trick', 1, `Lasting. At the start of each round you have Read, draw [1] card, and ${CHANGE} beside your character costs [1] Effort less this round.`, [], [null, null, { cost: 0 }], { lasts: { each: [['if', 'read', [['draw', 1], ['cheapChange', 1]]]] }, pic: 'A man in a grey coat sits on a wall above a road and counts on his fingers. Below him a patrol is just turning round.' }],
    ['Wait Out the Watch', 'trick', 1, `Lasting. At the start of each round in which the enemy shows no attack, draw [1] card, and the ${CLAIM} falls by [2].`, [], [null, null, { cost: 0 }], { lasts: { each: [['if', 'foeQuiet', [['draw', 1], ['if', { claim: 1 }, [['claim', -2]]]]]] }, pic: 'The same wall, and a grey wolf flat in the heather behind it, one ear turned to the boots that go away.' }]);

  // ==== The Red Ledger and The Penitent: The Penitent ====
  pair('blood', 'faith')('w5_vespers', 'Blood Before Vespers', 'trick', 1, 0, 'Litany. Blood [3]. Gain [1] Effort. When you end this round, win back [1] ' + BACK + ' for each Litany card you have played this round (up to [4]).', [['pay', 3], ['effort', 1], ['lastly', [], [['winBack', [0, 'litanyNow', 1, 4]]]]],
    ['Litany. Blood [3]. Gain [1] Effort and draw [1] card. When you end this round, win back [1] ' + BACK + ' for each Litany card you have played this round (up to [5]).', [['pay', 3], ['effort', 1], ['draw', 1], ['lastly', [], [['winBack', [0, 'litanyNow', 1, 5]]]]]],
    { traits: ['litany'], most: 2, why: 'You take the Health first and pray it back, if the rest of the round is prayer.', pic: 'A man in a hair shirt kneels before an altar rail at dusk with a knotted cord over his shoulder. The bell rope beside him still swings.' });
}
const api = { cards, CARDS, PIC, WHY, QUOTES, LINES };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Expansion5g = api;
// The list for reading: node design/cards/expansion-5g.js
if (typeof require === 'function' && typeof module !== 'undefined' && require.main === module) { const K = require('./cards.js'), name = s => K.SCHOOLS[s].name, T = { attack: 'Attack', guard: 'Guard', trick: 'Trick', curse: 'Curse', companion: 'Companion', ally: 'Ally', rite: 'Rite' };
  const R = id => { const x = K.CARDS[id]; return (x.rarity || ['Common', 'Uncommon', 'Rare', 'Legendary'][x.tier]); }; let last = ''; const say = t => console.log(t.replace(/\[(\d+)\]|\{[a-z](\d+)\}/g, '$1$2'));
  for (const id of CARDS) { const x = K.CARDS[id], u = x.up || {}, p = (x.schools || []).map(name).join(' and '); if (x.side === 'wolf') { say(`  - Wolf side: **${x.name}** (${T[x.type]}, ${x.cost} Effort). ${x.text} *Upgraded:* ${u.text || ''}${u.cost != null && u.cost !== x.cost ? ' costs ' + u.cost : ''}`); continue; }
    if (p !== last) say(`\n## ${p}\n`); last = p; say(`- **${x.name}** (${id}; ${T[x.type]}, ${R(id)}, ${x.cost} Effort${(x.traits || []).length ? ', ' + x.traits.join(', ') : ''}). ${x.text} *Upgraded:* ${u.text && u.text !== x.text ? u.text : ''}${u.cost != null && u.cost !== x.cost ? 'costs ' + u.cost : ''}\n  - *${WHY[id]}*`); } }
})(typeof self !== 'undefined' ? self : this);
