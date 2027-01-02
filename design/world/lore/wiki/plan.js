// What the builder has to be told: which files are for writers only, what the realms are called, which names must not be linked by themselves.
'use strict';
const workshop = ['README.md', 'hooks.md', 'register.md', 'conflicts.md'];
const known = ['history', 'persons', 'places', 'realm-sevar', 'realm-valosse', 'realm-varsk', 'realm-aldricmark', 'realm-hendreth', 'realm-thessane', 'realm-barrow', 'realm-reavers', 'nobodys-lands', 'houses', 'factions', 'faith-and-the-dead', 'old-things', 'relics-and-things', 'life', 'tensions', 'trade-and-roads', 'wars-and-treaties'];
const T = ['The lands and their towns', 'Its lands and towns', 'The towns, one by one', 'The places', 'The living: Hollowness', 'The lands', 'Sable Mead'];
const realms = [
  { id: 'sevar', file: 'realm-sevar', title: 'The Kingdom of Sevar', short: 'Sevar', of: 'Sevar', places: 'Sevar', capital: 'Dorvel', landsIn: 'The lands and their towns', placesIn: T, map: 0, hero: 'site/dorvel', ruler: 'tavian-ii', rulerPic: 'figure/ruler-tavian', house: 'The House of the Stag', facts: ['Ruler', 'Seat', 'Where'] },
  { id: 'valosse-league', file: 'realm-valosse', title: 'The League of Valosse', short: 'The League', of: 'the League', places: 'The League', capital: 'Valosse', landsIn: null, placesIn: T, map: 1, hero: 'site/valosse', ruler: 'jorent', rulerPic: 'figure/ruler-council', facts: ['Ruler', 'Seat', 'Where'] },
  { id: 'varsk-march', file: 'realm-varsk', title: 'The Varsk March', short: 'The March', of: 'the March', places: 'The March', capital: 'Ravorn', landsIn: 'Its lands and towns', placesIn: T, map: 2, hero: 'site/ravorn', ruler: 'kelda', rulerPic: 'figure/ruler-kelda', facts: ['Ruler', 'Seat', 'Where'] },
  { id: 'aldricmark', file: 'realm-aldricmark', title: 'The Realm of Aldricmark', short: 'Aldricmark', of: 'Aldricmark', places: 'Aldricmark', capital: 'Brackmouth', landsIn: 'Its lands and towns', placesIn: T, map: 3, hero: 'site/brackmouth', ruler: 'sigeric-the-younger', rulerPic: 'figure/ruler-sigeric', facts: ['Ruler', 'Seat', 'Where'] },
  { id: 'hendreth', file: 'realm-hendreth', title: 'The Kingdom of Hendreth', short: 'Hendreth', of: 'Hendreth', places: 'Hendreth', capital: 'Orrangate', landsIn: 'Its lands and towns', placesIn: T, map: 4, hero: 'site/orrangate', ruler: 'carveth-the-silent', rulerPic: 'figure/ruler-carveth', facts: ['Ruler', 'Seat', 'Where'] },
  { id: 'thessane-see', file: 'realm-thessane', title: 'The See of Thessane', short: 'The See', of: 'the See', places: 'The See', capital: 'Thessane', landsIn: 'Its lands and towns', placesIn: T, map: 5, hero: 'site/thessane', ruler: 'domran', rulerPic: 'figure/ruler-domran', facts: ['Ruler', 'Seat', 'Where'] },
  { id: 'barrow-realm', file: 'realm-barrow', title: 'The Barrow Realm', short: 'The Barrow Realm', of: 'the Barrow Realm', places: 'The Barrow Realm', capital: 'the Winter Minster', landsIn: null, placesIn: T, map: 6, hero: 'site/winter-minster', ruler: 'cenric', rulerPic: 'enemy/barrowking', facts: ['Ruler', 'Seat', 'Where'] },
  { id: 'reaver-coast', file: 'realm-reavers', title: 'The Reaver Coast', short: 'The Reaver Coast', of: 'the island', places: 'The Reaver Coast', capital: 'the Wych Chain', landsIn: null, placesIn: T, map: 7, hero: 'site/wych-chain', ruler: 'tavrel', rulerPic: 'figure/ruler-tavrel', facts: ['Ruler', 'Seat', 'Where'] },
  { id: 'nobodys-lands', file: 'nobodys-lands', title: 'Lands that belong to nobody', short: 'Nobody’s lands', of: 'the lands that belong to nobody', places: 'Nobody’s lands', capital: '', landsIn: null, placesIn: '*', map: -1, hero: 'site/high-hall', nobody: true, facts: [] },
];
const landNames = h => h.split(/,\s+(?:and )?|\s+and\s+(?=the |[A-Z])/).map(s => s.trim());
const placeKinds = {};
const proverbs = { S: 'A Collection of Scotch Proverbs, by Pappity Stampoy (1663)', E: 'English proverbs, collected by Thomas Preston', H: 'Hávamál, tr. Henry Adams Bellows (1923)', T: 'The Triads of Ireland, tr. Kuno Meyer (1906)' };
const subs = {};
const names = { history: { Aldric: 'Aldric, the first high king', 'The table of years': 'The table of years' } };
// under these headings each paragraph with a bold name is a thing of its own
const splitThings = ['The sea', 'The cold'];
const thingNames = { 'The Net off Thorness': true, 'The People of Ravensey': true, 'Lagvar Half-Tide': true, 'The Lamps of Arness': true, 'The Whale at Brackmouth': true, 'The Crew of the Widow’s Dowry': true, 'The Man From the Nets': true, 'The Frost on the Arn': true, 'What the Thaw Gave Back': true, 'The Ice-Bound': true, 'The Sled Without Horses': true, 'The Bell Under the Ice': true, 'The Ninth Night': true };
module.exports = { workshop, known, realms, landNames, placeKinds, proverbs, subs, names, splitThings, thingNames };
// ---- the page round the text: every word here is the builder's, and none of it tells more than the book does
const nav = [['The land', [['realms', 'The realms'], ['places', 'Places'], ['ruins', 'Ruins and wonders'], ['map', 'The map']]], ['Its people', [['persons', 'Persons'], ['houses', 'The houses'], ['factions', 'Orders and trades'], ['life', 'How one lives']]], ['Its years', [['history', 'History'], ['years', 'The years'], ['wars', 'Wars and treaties'], ['tensions', 'What pulls at the land']]], ['What people tell', [['faith', 'Faith and the dead'], ['old-things', 'Old things'], ['relics', 'Relics and things'], ['trade', 'Trade and roads']]]];
const chapterNames = { ruins: 'Ruins, battlefields, and wonders', persons: 'The persons', life: 'Life', tensions: 'What pulls at the land today', history: 'The history of the land', 'old-things': 'Old things: beasts, spirits, wights, giants' };
const about = {};
const ages = [[-1, 0, 'Before the count'], [1, 259, 'The first two hundred and sixty years'], [260, 400, 'The high kings'], [401, 539, 'The good years'], [540, 568, 'The time of the old kings'], [569, 569, 'The famine year'], [570, 584, 'The lean years'], [585, 597, 'The war'], [598, 600, 'Since then']];
const start = [['last-sixty-years-year-by-year', 'How it came to this', 'The last sixty years, one after the other.'], ['the-long-night', 'The Long Night', 'Nine days on which the sun did not come up.'], ['dead-of-the-furlongs', 'The dead who walk', 'What lies in the barley, and who is counting.'], ['boy-at-bascor', 'The boy at Bascor', 'A hostage of twelve, and the king who keeps him.'], ['war-for-the-high-throne', 'The war for the high throne', 'Three kings, borrowed money, and an empty hall.'], ['red-ledger', 'The Red Ledger', 'The book in which everybody’s debts stand.']];
const frontLine = 'Eight realms, two hundred years without a high king, and dead who do not lie still: the land as it is in the year 600, with its people, its places, and everything that is told of them.';
const startWord = 'Begin with the last sixty years';
const nobodyLine = 'And between them lie [[nobodys-lands|the lands that belong to nobody]].';
const searchLine = 'The Book of the Land is a wiki of the world of Gravitas, a dark-fantasy card game: its eight realms, towns, ruins, people, houses, relics, wars, and customs, with a map to zoom and a table of years. Every article is linked to the others and can be searched. It is dark slate with bronze lines, set in Cinzel and Spectral, with inked paintings of the places and the people.';
Object.assign(module.exports, { nav, chapterNames, about, ages, start, frontLine, startWord, nobodyLine, searchLine });

module.exports.whereOnly = /^(The Briar Hall|The Scar Stones|The old king’s circuit|Chalk Barrow.*)$/i;
