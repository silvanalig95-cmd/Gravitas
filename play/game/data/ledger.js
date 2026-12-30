// Gravitas — the ledger: what anybody knows before a run begins, and the words the ledger is written in.
// The rules are in ../ledger.js; the design is design/world/living/LEDGER.md. The persons, the years and the quarrels are those of the world bible
// (design/world/LORE.md, sections 3, 4 and 7), said as people say them. Rules kept from there: nobody says what the cause of the decline is, only what somebody
// believes; the continent and the seas have no name; nothing a traveller does mends the land.
// This file is written by hand. It is loaded as it is by the page and by node; nothing builds it.
(function (root) { 'use strict';

const TUNE = {
  quiet: 20,          // days without word after which a person is marked "no word"
  near: 5,            // the grid of the chart: water within this many cells of an inked land is inked with it
  fold: 3             // days of plain fights that are told in one line of the chronicle
};

// ---- the realms, by their number on the map. `name` is there to be checked against the map (ledger.test.js). ----
// ruler: { name, what (one line under the name), line (said of them), know: [[years ago or null, text]] } · pic: a picture of the game, stand: the figure that stands in until it is painted (null: the arms of the realm)
// folk: people of a realm everybody there talks of. They are written down when you first enter a town of that realm. foe: the enemy of the game that is this person
const REALMS = [
  { id: 0, name: 'the Kingdom of Sevar', say: 'Everything is for sale, and the king has no heir he can bear.',
    ruler: { name: 'King Tavian II', what: 'King of Sevar. Fifty-eight and childless.', line: 'He has been crowned once. He is still waiting for the other one.', pic: 'ruler-tavian', stand: 'castellan',
      know: [[15, 'Claims the high throne through King Ormund’s sister, and goes to war on borrowed money.'], [11, 'Loses his northern march at Sable Lea.'], [null, 'His heir by law is his brother Tavrel, who raids his coast.'], [null, 'Sold the tolls of one road to four men. All four collect.']] },
    folk: [
      { id: 'tavra', name: 'Abbess Tavra', what: 'The king’s sister, at Saint Ysmere’s', line: 'She prays for him daily. She does not write.', know: [[null, 'Keeps the abbey that sold its grain in the famine year.']] },
      { id: 'flaven', name: 'Flaven', what: 'One of the four tax farmers', line: 'He paid for his toll. He intends to have it back, with something over.', know: [[null, 'Holds a quarter of the toll of one road, and collects all of it.']] }] },
  { id: 1, name: 'the League of Valosse', say: 'Fever in the port, and three kings who cannot pay what they owe.',
    ruler: { name: 'The Council of Valosse', what: 'Twelve aldermen, and twelve locks on one door.', line: 'They lent to three kings so that no one of them would win.', pic: 'ruler-council', stand: 'magistrate',
      know: [[15, 'Lends three kings the money for their war.'], [6, 'Fights the Bishop over the tithe, at Cross Mead and Sable Mead.'], [3, 'Stops lending. The war stops with it.'], [null, 'Keeps the crown of Hendreth in its strong-room, in pawn.']] },
    folk: [
      { id: 'jorent', name: 'Jorent', what: 'First alderman of Valosse', line: 'He keeps the letters of three kings, sorted by date.', know: [[null, 'Has the letters in which three kings promise to pay.']] },
      { id: 'melisent', name: 'Melisent of Corsane', what: 'A merchant, paid in advance', line: 'She has never been owed anything. She recommends it.', know: [[null, 'Deals with kings as with everyone, money first.']] },
      { id: 'aubent', name: 'Master Aubent', what: 'Physician to the Council', line: 'He was hired to say that there is no plague. He says it well.', know: [[null, 'Has sworn before the Council that there is no fever in the port.']] },
      { id: 'odelis', name: 'Sister Odelis', what: 'Of the Grey Sisters', line: 'She asks for vinegar, linen, and the truth. She gets the vinegar.', know: [[null, 'Nurses in the port, and counts what the Council does not.']] }] },
  { id: 2, name: 'the Varsk March', say: 'The winter, and a wall whose men are walking away.',
    ruler: { name: 'Countess Kelda', what: 'Holds the March. A widow for eleven years.', line: 'She pays her garrison before she eats. Lately she eats late.', pic: 'ruler-kelda', stand: 'abbess',
      know: [[11, 'Her husband, Earl Hargund, is killed at Sable Lea and sent home without his head.'], [null, 'Her son Odrek is a hostage at Dorvel.'], [null, 'Called a levy for forty days. It is on day two hundred.']] },
    folk: [
      { id: 'odrek', name: 'Odrek', what: 'The Countess’s son, twelve, a hostage at Dorvel', line: 'He is treated well. He has been told so.', know: [[null, 'Lives at King Tavian’s court, so that the March stays quiet.']] },
      { id: 'thalis', name: 'Abbess Thalis', what: 'Of Candle Abbey', line: 'She buries both sides free of charge, and has seen no difference.', know: [[null, 'Buries the dead of Sable Lea without asking whose they were.']] },
      { id: 'valgar', name: 'Valgar, the Oath-Breaker', what: 'He swore twice about one gate', foe: 'oathbreaker', know: [[11, 'Swore to the Earl to keep the gate of Meldar shut, and to the town to open it. The town burned.']] },
      { id: 'brannok', name: 'Brannok', what: 'Sergeant at Stoneward', line: 'He has more keys than men.', know: [[null, 'Keeps the count of the wall. It goes one way.']] }] },
  { id: 3, name: 'the Realm of Aldricmark', say: 'The burnt waste in the middle comes south, and the king is a boy who wants a war.',
    ruler: { name: 'King Sigeric the Younger', what: 'King of Aldricmark. Fourteen years old.', line: 'He has his father’s sword. It has been shortened.', pic: 'ruler-sigeric', stand: 'squire',
      know: [[4, 'His father, Sigeric the Elder, is killed at the ford because he would not wait for his horse.'], [null, 'Claims the high throne by blood from Aldric, the first high king.'], [null, 'His mother Wynflaed signs for him.']] },
    folk: [
      { id: 'wynflaed', name: 'Wynflaed', what: 'The king’s mother, who signs for him', line: 'She wants ten quiet years. She has sold the horses to get them.', know: [[null, 'Sold the horses of the king’s guard so that he could not ride to war.']] },
      { id: 'leofwine', name: 'Leofwine, the Drunk Knight', what: 'He lost his lord at the ford', foe: 'drunkknight', know: [[4, 'Lost his lord at the ford, and his horse at dice.']] },
      { id: 'edmer', name: 'Edmer', what: 'Verderer of Hazel Chase', line: 'He counts the king’s deer. There were more when he began.', know: [[null, 'Hangs poachers when he must, and buys from them when he can.']] }] },
  { id: 4, name: 'the Kingdom of Hendreth', say: 'The silver is gone, no priest may bury, and the unburied walk.',
    ruler: { name: 'King Carveth the Silent', what: 'King of Hendreth. Put out of the Church, with his whole realm.', line: 'He has not spoken for eight years. His steward has not stopped.', pic: 'ruler-carveth', stand: null,
      know: [[9, 'His miners dig the silver out from under Saint Hild’s abbey. It falls in at matins, with the choir in it.'], [8, 'Marches on the Bishop’s mine on Saint Orran’s day, when no blood may be shed.'], [8, 'Is put out of the Church, and vows not to speak until he is forgiven.'], [null, 'His crown is in pawn at Valosse.']] },
    folk: [
      { id: 'talek', name: 'Talek', what: 'The steward, who says what the king means', line: 'Nobody has asked the king whether he means it.', know: [[null, 'Speaks for the king in council, in court, and at table.']] }] },
  { id: 5, name: 'the See of Thessane', say: 'The faith has gone sour: pardons for sale, witchfinders paid by the head, and saints who get up.',
    ruler: { name: 'Prince-Bishop Domran', what: 'Holds the See. The only bishop left with an army.', line: 'He forgives nothing that he can still charge for.', pic: 'ruler-domran', stand: null,
      know: [[19, 'Sends an army and the six hundred knights of the Vigil against the Barrow King. It is still there.'], [8, 'Puts King Carveth and all of Hendreth out of the Church.'], [6, 'Fights the League over the tithe.'], [null, 'Sells burials and pardons to pay his soldiers.']] },
    folk: [
      { id: 'oslac', name: 'Oslac the Witchfinder', what: 'Paid by the head', foe: 'finder', know: [[null, 'Hanged three at Kedrene, and charged the parish for four.']] },
      { id: 'ulvan', name: 'Canon Ulvan', what: 'Asks everything twice', line: 'The second time he writes it down.', know: [[null, 'Hears cases for the Bishop, and compares the answers.']] },
      { id: 'ceolwulf', name: 'Ceolwulf', what: 'A knight of the Vigil', foe: 'ceolwulf', know: [[19, 'Came home from Hoar Field alone, on foot.']] }] },
  { id: 6, name: 'the Barrow Realm', say: 'The dead keep house, and nothing new is made.',
    ruler: { name: 'The Barrow King', what: 'Earl Cenric in life. He died thirty-one years ago.', line: 'The rent has not changed in thirty years, and neither has he.', foe: 'barrowking',
      know: [[31, 'Dies in the famine winter, and has his household walled in with him. In the spring he sends out for the rent.'], [19, 'The Bishop sends an army to put him down. It stays on Hoar Field.']] },
    folk: [
      { id: 'eadgyth', name: 'Eadgyth, the Grave-Bride', what: 'She came to marry the earl’s son', foe: 'grave-bride', know: [[31, 'Walled in with the household, wearing the dress.']] }] },
  { id: 7, name: 'the Reaver Coast', say: 'The host is coming apart: each captain takes his own land.',
    ruler: { name: 'Sea-king Tavrel', what: 'King Tavian’s younger brother, and his heir by law.', line: 'Their father left Tavian the kingdom and Tavrel a ship. He has more ships now.', pic: 'ruler-tavrel', stand: 'reaver-chief',
      know: [[null, 'Takes a toll at Fen Crossing. They hanged the toll-keeper and kept the toll.'], [2, 'Eleven of his ships freeze into the Arn, with Jarl Thrand.'], [null, 'Promised every crew land. Some have stopped waiting for it.']] },
    folk: [
      { id: 'ketil', name: 'Ketil', what: 'Buys the prisoners nobody ransoms', line: 'He pays little, he says, because he is taking a risk.', know: [[null, 'Has a pen at Ormness. It is seldom empty.']] }] }
];

// ---- the six old quarrels: two realms, what it is about, and what came of it so far ----
const QUARRELS = [
  { a: 4, b: 5, over: 'the mine and the interdict', line: 'Over the Bishop’s mine, the broken holy day, and the dead nobody may bury.' },
  { a: 0, b: 3, over: 'the high throne', line: 'Over the empty throne at High Hall. Each has a king for it.' },
  { a: 0, b: 2, over: 'the Earl’s head, the hostage', line: 'Over a march that was Sevar’s once, an earl’s head, and a boy at Dorvel.' },
  { a: 0, b: 7, over: 'two brothers, one inheritance', line: 'Over what their father left to one brother, and what he left to the other.' },
  { a: 5, b: 1, over: 'the tithe and the witchfinders', line: 'Over the tithe on the League’s trade, and the witchfinders on its roads.' },
  { a: 5, b: 6, over: 'Hoar Field', line: 'Over the north-western peninsula, and an army that never came home.' }
];

// ---- before your time: [years ago, what anybody knows, the realms that tell it (null: everybody), the word that is set strong] ----
const PAST = [
  [600, 'The Church comes, and begins to count years.', null, 'The Church'],
  [340, 'Aldric beats eleven other kings. Eight wardens swear to him at High Hall.', null, 'Aldric'],
  [200, 'King Ormund dies at High Hall without an heir. His mail is empty.', null, 'King Ormund'],
  [100, 'Saint Hild’s shrine burns. Pilgrims still walk the road to it.', [3, 4], 'Saint Hild’s shrine'],
  [40, 'The Free Company is raised, to guard Hendreth’s silver carts.', [4, 1], 'The Free Company'],
  [31, 'The famine year. The old count from it.', null, 'The famine year'],
  [31, 'Saint Ysmere’s sells its grain.', [0], 'Saint Ysmere’s'],
  [31, 'Earl Cenric is walled up with his household, and sends for his rent in the spring.', [5, 6], 'Earl Cenric'],
  [19, 'Hoar Field. The six hundred knights of the Vigil do not come home.', [5, 6, 1], 'Hoar Field'],
  [15, 'Tavian claims the high throne. The war begins, on borrowed money.', null, 'Tavian'],
  [11, 'Sable Lea. Earl Hargund is killed, and Meldar burns with its gates barred.', [0, 2], 'Sable Lea'],
  [9, 'Saint Hild’s abbey falls in at matins. The mine under it floods.', [4, 5], 'Saint Hild’s abbey'],
  [8, 'Carveth marches on the Bishop’s mine, on a holy day. The interdict.', [4, 5], 'Carveth'],
  [6, 'The See and the League fight over the tithe.', [5, 1], 'the tithe'],
  [4, 'The ford. King Sigeric the Elder is killed on his way to High Hall.', [0, 3], 'The ford'],
  [3, 'The war stops in one autumn. No winner, no treaty.', null, 'The war stops'],
  [2, 'The Arn freezes under Jarl Thrand’s ships, and does not thaw.', [2, 7], 'The Arn'],
  [0, 'The Long Night. Nine days without a sunrise.', null, 'The Long Night']
];

// ---- what you did, in the chronicle. {p} the place, {a} a realm at war, {f} the enemy ----
const DID = {
  coin: 'You took {a}’s coin at {p}.', turn: 'You changed sides at {p}.', back: 'You gave the Banner back at {p}.', council: 'You spoke at the council, at {p}.', word: 'You carried word through the lines at {p}.',
  hold: 'You held the gate of {p}.', open: 'You opened the gate of {p}.', host: 'You fought the captain of the host before {p}.', pass: 'You passed the cordon of {p}.', physic: 'You brought physic to {p}.', cart: 'You stopped the plague cart at {p}.',
  pale: 'You rode against the Pale Rider at {p}.', share: 'You shared out your grain at {p}.', barn: 'You opened the tithe barn at {p}.', guard: 'You stood before the barn at {p}.', famine: 'You went against the Famine at {p}.',
  lists: 'You entered the lists at {p}.', purse: 'You worked the crowd at {p}.', criers: 'You paid the criers at {p}.', writ: 'You took the Writ at {p}.', joins: 'Someone asked to join you at {p}.', challenge: 'You answered a challenger at {p}.', shun: 'You were paid to leave {p}.'
};
// what a stage of a trouble is called on the way to it: what may come next, as far as anybody can say
const NEXT = {
  war: { muster: ['The host marches', 'On the march'], march: ['{p} is besieged', 'Under siege'], siege: ['The siege of {p} ends', 'Falls or holds'] },
  fever: { fever: ['{p} shuts its gate', 'Gate shut'], cordon: ['{p} opens its gate again', 'Passed'] },
  harvest: { failed: ['Hunger in {l}', 'Hunger'], hunger: ['The hungry of {l} take to the roads', 'Flight'], flight: ['The hunger in {l} ends', 'Over'] },
  fair: { cried: ['The fair of {p} opens', 'Open'], opens: ['The fair of {p} closes', 'Over'] }
};

const api = { TUNE, REALMS, QUARRELS, PAST, DID, NEXT };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LedgerData = api;
})(typeof self !== 'undefined' ? self : this);
