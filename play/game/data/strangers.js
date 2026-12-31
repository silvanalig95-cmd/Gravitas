// Gravitas: the strangers. People who belong to no place and are met by luck in a village, a town or a city, about one visit in four (ODDS).
// A stranger has one offer, stands as one row on the town's sheet, and is gone when you leave (play/game/keepers.js).
// The catalogue for readers is design/world/living/KEEPERS.md.
//   id, title        "the Pardoner". The given name is dealt for the run from the names of some realm, so the same stranger is known again
//   sex              'm' or 'w'
//   line             one line of flavour
//   pic, stand       the picture of their own (art/studio: figure/<pic>), and the figure whose placeholder stands in until it is painted
//   offer            the one offer, written as an offer of data/sheet.js (label, text, price, need, fx, foul), with the additions of data/keepers.js (pay, gives)
//   only, more, w    where they can be met at all, where 3 times as often, and how likely beside the others (as in data/days.js)
(function (root) { 'use strict';
const later = (n, fx) => ({ fx: [['law', 'klater', { n, fx }]], gives: [{ k: 'law', id: 'klater', n, fx, text: `This comes after you have won ${n} more ${n === 1 ? 'fight' : 'fights'}.` }] });
const favour = n => ({ fx: [['law', 'kfavour', n]], gives: [Object.assign({ k: 'law', id: 'kfavour', n, text: `Your favour with the realm you stand in ${n > 0 ? 'rises' : 'falls'} by ${Math.abs(n)}.` }, n < 0 ? { bad: true } : null)] });
const news = () => ({ fx: [['law', 'knews']], gives: [{ k: 'law', id: 'knews', text: 'You carry fresh news. It is fresh for 7 days.' }] });
const both = (...parts) => ({ fx: parts.flatMap(p => p.fx || []), gives: parts.flatMap(p => p.gives || []) });
const fx = l => ({ fx: l });
const O = (label, text, price, more) => Object.assign({ label, text, price }, more);
const X = (id, title, sex, stand, line, offer, more) => Object.assign({ id, title, sex, stand, line, pic: 'stranger-' + id, offer }, more);

const ODDS = .25;
const STRANGERS = [
  X('pardoner', 'Pardoner', 'm', 'inquisitor', 'He sells forgiveness by the sheet, and has never run short.',
    O('A pardon, sealed', 'Removes 1 **Burden** of your choice from your deck', 12, { need: { burden: 'any' }, fx: [['remove', { n: 1, burden: 'only' }]] }), { w: 1.5 }),
  X('sharper', 'Sharper', 'm', 'cutpurse', 'Three cups and a pea. He is very patient with beginners.',
    O('Find the pea', '_With Wits 3 or more:_ **Coin** [+16]\n_With less:_ nothing', 8, { fx: [['test', 'wits', 3, [['coin', 16]], [['say', 'It was under the other cup. It is always under the other cup.']]]] })),
  X('recruiting-sergeant', 'Recruiting Sergeant', 'm', 'sergeant', 'He buys the drink, and then explains what you have agreed to.',
    O('Take the king’s coin', '**A Promise** in your deck [+1!]\n**Coin** [+16]', 0, { pay: { k: 'errand', kinds: ['hunt', 'word', 'carry'] }, fx: [['coin', 16]] }), { more: ['north', 'east', 'high'] }),
  X('tooth-drawer', 'Tooth-Drawer', 'm', 'executioner', 'He shows you the last one he drew. It is the size of a thumb.',
    O('Have it out', '**Health** [-4]\n**Maximum Health** [+2]\n**Health** [+2]', 4, { need: { body: 4 }, fx: [['body', -4], ['max', 2]] })),
  X('dog-seller', 'Dog-Seller', 'w', 'hound-keeper', 'She has one left. She says it chose you.',
    O('The one that is left', 'The Stray Hound joins you as a **follower**', 8, { need: { room: true }, fx: [['follower', 'hound']] })),
  X('teller', 'Teller', 'm', 'pilgrim', 'He has been everywhere twice, and remembers it differently each time.',
    O('Far tidings', '[6] unknown sites within 12 moves are shown on the map', 5, { fx: [['reveal', { n: 6, within: 12 }]] })),
  X('relic-pedlar', 'Relic-Pedlar', 'm', 'relic-thief', 'A tray of saints, in pieces. He will not say which pieces.',
    O('A finger of Saint Velian', '_50 in 100:_ you get Saint’s Finger\n> It goes into your Charm slot\n_50 in 100:_ nothing', 9, { fx: [['chance', .5, [['gear', 'saints-finger']], [['say', 'It is a pig’s knuckle. He is two streets away by now.']]]] }), { more: ['church', 'pilgrim-road'] }),
  X('rat-catcher', 'Rat-Catcher', 'm', 'wildman', 'He carries his trade on a pole. It has been dead a while.',
    O('A night’s ratting with him', 'Costs no **coin**\n**Health** [-3]\n**Coin** [+9]', 0, { need: { body: 3 }, fx: [['body', -3], ['coin', 9]] })),
  X('spae-wife', 'Spae-Wife', 'w', 'bog-witch', 'She reads hands. She holds yours a little too long.',
    O('What is coming', '_Your next fight:_ the enemy plays no card in round 1', 7, { fx: [['carry', 'gateIdle', true]] })),
  X('mountebank', 'Mountebank', 'm', 'heretic-preacher', 'A stage on a cart, a boy with a drum, and a bottle that cures all of it.',
    Object.assign(O('The sovereign remedy', '_After you win 1 more fight:_ **Health** [+15]', 6), later(1, [['heal', 15]]))),
  X('ballad-seller', 'Ballad-Seller', 'w', 'camp-follower', 'She sings the news for a farthing. Most of it rhymes.',
    Object.assign(O('The newest one', 'You carry fresh **News**\n**Nerve** [+1]', 3), both(news(), fx([['nerve', 1]])))),
  X('letter-writer', 'Letter-Writer', 'm', 'magistrate', 'A board on his knees and ink to the elbow. He writes what you cannot.',
    Object.assign(O('A letter to the reeve', 'Your **Favour** with this realm [+1]', 12), favour(1))),
  X('landless-knight', 'Landless Knight', 'm', 'hedge-knight', 'He would rather fight beside you than beg. He has done both.',
    O('Show him what you have killed', 'The Poor Knight joins you as a **follower**', 0, { pay: { k: 'trophy' }, need: { room: true }, fx: [['follower', 'poor-knight']] }), { more: ['high', 'east'] }),
  X('horse-coper', 'Horse-Coper', 'm', 'toll-breaker', 'Sound in wind and limb, he says, with one hand over a limb.',
    O('The grey, as seen', '_70 in 100:_ The Destrier joins you as a **follower**\n_30 in 100:_ The Pack Mule joins you as a **follower**', 18, { need: { room: true }, fx: [['chance', .7, [['follower', 'destrier']], [['follower', 'pack-mule']]]] })),
  X('deserter', 'Pressed Man', 'm', 'deserter', 'He wants rid of what the king gave him, before somebody asks where it came from.',
    Object.assign(O('The king’s issue, cheap', 'You may take 1 of 2 pieces of gear\nYour **Favour** with this realm [-1]', 8), both(fx([['gears', { n: 2, tier: [1, 2] }]]), favour(-1))), { more: ['north', 'garrison', 'battlefield'] }),
  X('palmer', 'Palmer', 'm', 'pilgrim', 'Back from the far shrine with a shell in his hat, and nothing else.',
    O('Give him your bread', 'Costs no **coin**\n**Health** [-4]\n**Guilt** in your deck [-1!]\n**Dread** in your deck [-1!]', 0, { need: { burden: 'any', body: 4 }, fx: [['body', -4], ['mend', 'guilt', 1], ['mend', 'dread', 1]] }), { more: ['church', 'pilgrim-road'] }),
  X('lenders-man', 'Lender’s Man', 'm', 'bruiser', 'He lends at the church door, where it is not allowed.',
    O('Borrow at the door', '**Coin** [+20]\n**Debt** in your deck [+1!]', 0, { fx: [['coin', 20], ['burden', 'debt', 1]] }), { more: ['west'] }),
  X('leech-gatherer', 'Leech-Gatherer', 'w', 'herbwife', 'She wades for them bare-legged and sells them by the dozen.',
    O('Leeches, put on', '**Health** [-3]\n**Wound** in your deck [-1!]', 4, { need: { burden: 'wound', body: 3 }, fx: [['body', -3], ['mend', 'wound', 1]] })),
  X('grinder', 'Grinder', 'm', 'smith', 'A wheel on a barrow. He puts an edge on anything, the talk included.',
    O('An edge off the wheel', '**Upgrade** 1 card of your choice\n> The upgrade holds for [6] fights', 6, { fx: [['law', 'kwear', { n: 1, wears: 6 }]], gives: [{ k: 'law', id: 'kwear', n: 6, text: 'The upgrade holds for 6 fights. Then the card is as it was.' }] })),
  X('blind-beggar', 'Blind Beggar', 'm', 'flagellant', 'He hears a purse at twenty paces. He says so, to be fair.',
    Object.assign(O('A coin in the bowl', 'You carry fresh **News**\n[2] unknown sites within 5 moves are shown on the map', 2), both(news(), fx([['reveal', { n: 2, within: 5 }]])))),
  X('hedge-priest', 'Unfrocked Priest', 'm', 'hedge-priest', 'No church will have him. He does the same work in a ditch, cheaper.',
    O('Shriven in a ditch', 'Removes every **Guilt** from your deck', 5, { need: { burden: 'guilt' }, fx: [['mend', 'guilt', 'all']] }), { more: ['hill', 'church'] }),
  X('runaway', 'Runaway', 'w', 'grave-bride', 'She asks for the road to the next town, and somebody on it.',
    Object.assign(O('Let her walk with you', 'Costs no **coin**\nThe Runaway Novice joins you as a **follower**\nYour **Favour** with this realm [-1]', 0, { need: { room: true } }), both(fx([['follower', 'runaway-novice']]), favour(-1))), { more: ['church'] }),
  X('fowler', 'Fowler', 'm', 'outlaw-chief', 'The bird talks. He will not say who taught it those words.',
    O('The bird that talks', 'The Raven joins you as a **follower**', 8, { need: { room: true }, fx: [['follower', 'raven']] })),
  X('gravedigger', 'Gravedigger', 'm', 'gaoler', 'He sells what the dead have stopped using.',
    O('Grave goods', 'You may add 1 of 3 cards to your deck\n**Guilt** in your deck [+1!]', 5, { foul: true, fx: [['burden', 'guilt', 1], ['cards', { n: 3, tier: [1, 2], school: 'any' }]] })),
  X('champion', 'Champion', 'm', 'bruiser', 'A silver mark to anyone who stands three falls. He still has the mark.',
    O('Stand three falls', '_With Might 4 or more:_ **Coin** [+22]\n_With less:_ **Health** [-6]', 4, { need: { body: 6 }, fx: [['test', 'might', 4, [['coin', 22]], [['body', -6]]]] })),
  X('herald', 'Herald', 'm', 'castellan', 'He cries the king’s will at every cross, and sells what he hears between them.',
    O('What he hears between', '[2] seats of lords within 14 moves are shown on the map\nYou are told what they hold', 6, { fx: [['reveal', { n: 2, within: 14, kind: 'lord', level: 3 }]] })),
  X('road-mender', 'Road-Mender', 'm', 'levy-spearman', 'He has filled the same hole for eleven years. He knows where the others are.',
    O('The short way', '[3] crossings within 10 moves are shown on the map', 4, { fx: [['reveal', { n: 3, within: 10, kind: 'crossing' }]] })),
  X('orphan', 'Orphan', 'w', 'squire', 'She has followed you since the gate. She has not asked for anything yet.',
    O('Let her come', 'Costs no **coin**\nThe Hungry Child joins you as a **follower**', 0, { need: { room: true }, fx: [['follower', 'hungry-child']] })),
  X('chained-man', 'Chained Man', 'm', 'flagellant', 'He walks in irons he forged himself. He will tell you why, if you let him.',
    O('Carry his chain a mile', 'Costs no **coin**\n**Health** [-7]\n**Maximum Health** [+3]\n**Health** [+3]', 0, { need: { body: 7 }, fx: [['body', -7], ['max', 3]] })),
  X('limner', 'Limner', 'w', 'herbwife', 'She paints over what other hands have painted, and signs neither.',
    O('A card, painted over', '1 card of your choice becomes a **special edition**\n> It plays the same', 7, { fx: [['edition', { n: 1 }]] })),
  X('bee-wife', 'Bee-Wife', 'w', 'herbwife', 'Honey for the cut, wax for the boot, and a sting for the price.',
    O('Honey on the cut', '**Health** [+9]', 4, { fx: [['heal', 9]] }), { w: 1.5 }),
];

// ---- EXPANSION 3K (added line): 12 more, from data/x3k.js ----
{ const X3 = typeof module !== 'undefined' && module.exports ? require('./x3k.js') : root.X3KData; if (X3) STRANGERS.push(...X3.STRANGERS); }
// ==== EXPANSION 4D (added line): more, from data/x4d.js. Runs begun before them never meet them (`since`) ====
{ const X4 = typeof module !== 'undefined' && module.exports ? require('./x4d.js') : root.X4DData; if (X4) STRANGERS.push(...X4.STRANGERS); }
// ==== WOLFSKIN B (added line): more, from data/wolfskin-b.js. Runs begun before them never meet them (`since`) ====
{ const W = typeof module !== 'undefined' && module.exports ? require('./wolfskin-b.js') : root.WolfskinB; if (W) STRANGERS.push(...W.STRANGERS); }
const api = { ODDS, STRANGERS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StrangerData = api;
})(typeof self !== 'undefined' ? self : this);
