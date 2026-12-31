// Gravitas: the numbers and the words of the rulers and lords who die without you (step 7 of the living map). The rules are in ../deaths.js, the design with the reasons in
// design/world/living/DEATHS.md. Written by hand; build.js puts it into game.js. In the words, [ ] marks a number, ** ** a term of the game, and { } is filled in by the rules.
(function (root) { 'use strict';

// ======================================================================================================== the numbers
const TUNE = {
  // a ruler at risk: the odds that the ruler dies, rolled once, on the last day of what causes it. `helped`: after a deed that helps the town (physic, a letter through the lines). A trouble that you end harms nobody
  risk: {
    fever: { p: 2 / 5, helped: 1 / 5 },                       // the gate of the capital is shut because of a fever
    siege: { p: 1 / 5, helped: 1 / 10 },                       // the capital is besieged. It is a city and never falls, but the ruler is inside
    war: { p: 3 / 20 },                                       // a siege is over: the ruler of whoever lost it
    land: { p: 1 / 2, days: 12 },                             // the land with the capital is somebody else's: so many days after it was lost
    winter: { p: 1 / 2, every: 20, first: 6, chance: .35, lasts: [8, 13] },   // nothing but a bad winter: how often one of them may fall ill, from which day, how likely, and for how long
  },
  weaker: 2,                                                  // the strength a realm lacks while nobody rules it
  // a lord: the odds, the days somebody lesser holds the seat, how much weaker that one is, and in hundredths how often wardens of the realm have the seat afterwards
  lord: { war: 1 / 4, rival: .55, under: { p: 1 / 2, every: 5, first: 3, chance: .8, lasts: [7, 12], around: 20 }, stands: [13, 18], less: 1, wardens: 30, near: 1 },   // near: days of road within which nothing happens to a lord you go to
  pays: 4,                                                    // coin more for each fight won on the League's land, once Jorent sits alone
  camps: 1,                                                   // camps fewer until a land of Aldricmark is at peace, once Wynflaed rules
  pardon: { price: 25, favour: 1 },                           // Favour with the See, once its chair was sold
  bounties: 2,                                                // bounties of the Reaver Coast, once the captains divided the ships: so many times as often
};

// ======================================================================================================== the seven successions, by the number of the realm in data/ledger.js. The Barrow King (6) is dead already
// dies, ill, lay, well, risk: what is said of the one at risk, where the common words do not fit · stays: never rides to a war · gap: days without a ruler, and the line for them · next: who follows · rule: the one thing that is different from then on
//   key: what deaths.js does with it · lines: the rule, one a line · brief: the same in a few words · also: what else ends with it · peace: [realm, realm], a quarrel that is over
const RULERS = {
  0: { who: 'King Tavian II', gap: 10, empty: 'Two clerks guard the crown, and each other.',
    by: { land: 'King Tavian II lost {l}, and did not live long in a borrowed house.' },
    next: { id: 'tavrel', name: 'King Tavrel', short: 'Tavrel', what: 'The dead king’s brother. By law, his heir.', comes: 'His brother Tavrel comes for the crown', line: 'He has his brother’s books burned in the yard, unread.', pic: 'heir-tavrel', stand: 'reaver-chief' },
    // Tavrel may be dead before his brother. Then it falls to the sister who prayed for both
    other: { id: 'tavra', name: 'Queen Tavra', short: 'Tavra', what: 'The dead king’s sister. She was an abbess.', comes: 'His sister Tavra leaves her abbey for the crown', line: 'She has her brother’s books burned, and does not ask what was in them.', pic: 'heir-tavra', stand: 'abbess' },
    rule: { key: 'struck', name: 'The books are burned', icon: 'd-books', hue: 'gold', lines: ['Services in its towns cost you the same at any **Favour**', 'Nobody pays for your head there'], brief: '**Favour** with {R} changes no price and puts no price on you' },
    peace: [0, 7], also: 'There is no more war with the Reaver Coast, and **Favour** with one no longer lowers the other' },
  1: { who: 'The Council of Valosse', dies: 'loses all but one', stays: true, gap: 4, empty: 'Twelve locks, twelve keys, and one man to turn them.', head: 'One alderman is left',
    by: { fever: 'The fever left one alderman of twelve at {c}.', siege: 'One alderman of twelve came out of the siege of {c}.', war: 'After {p} fell, eleven aldermen were put out of their chairs, and not gently.', land: 'The Council lost its own ground, and eleven aldermen did not come back to vote.', winter: 'The winter left one alderman of twelve at {c}.' },
    ill: 'Half the Council lies ill at {c}. It is the winter, and nothing else.', lay: 'Half the Council lay ill at {c}.', well: 'The aldermen are up again at {c}.',
    risk: { fever: 'The fever may leave one alderman of twelve: {p}.', siege: 'The siege may leave one alderman of twelve: {p}.', falls: 'If it falls, eleven aldermen may lose their chairs: {p}.', winter: 'The winter may leave one alderman of twelve.', land: 'The Council of Valosse has lost {l}, and may lose all but one.', mfever: 'The fever leaves one alderman of twelve', msiege: 'The siege leaves one alderman of twelve', mfalls: 'Eleven aldermen lose their chairs' },
    next: { id: 'jorent', name: 'Jorent', short: 'Jorent', what: 'The last alderman of Valosse.', comes: 'Jorent, the first alderman, sits alone', line: 'He has twelve keys, three kings’ letters, and nobody to count in front of.', pic: 'heir-jorent', stand: 'magistrate' },
    rule: { key: 'pays', name: 'The letters go out', icon: 'd-letters', hue: 'gold', lines: ['Each fight you win in this realm pays [{pays}] more **coin**'], brief: 'Fights won there pay [{pays}] more **coin**' } },
  2: { who: 'Countess Kelda', gap: 12, empty: 'The garrisons eat what is there, and stand where they like.',
    by: { land: 'Countess Kelda lost {l}, and walked the wall one night too long.' },
    next: { id: 'odrek', name: 'Earl Odrek', short: 'Odrek', what: 'Her son. Twelve years old, a hostage at Dorvel.', comes: 'Her son Odrek is earl, a hostage at Dorvel', line: 'Their earl is twelve, and eats at another man’s table.', pic: 'heir-odrek', stand: 'squire' },
    rule: { key: 'nowardens', name: 'Nobody sends wardens', icon: 'd-norope', hue: 'good', lines: ['No wardens stand on its roads', 'Nobody pays for your head there'], brief: 'No wardens on its roads, and no price on you' } },
  3: { who: 'King Sigeric the Younger', gap: 2, empty: 'His mother has already sent for the seal.',
    by: { land: 'King Sigeric the Younger lost {l}, rode out to take it back, and was carried home.', war: 'King Sigeric the Younger was killed at {p}. He had found a horse.' },
    next: { id: 'wynflaed', name: 'Queen Wynflaed', short: 'Wynflaed', what: 'His mother, who signed for him.', comes: 'His mother Wynflaed rules in her own name', line: 'She signs with her own name now, in the same hand.', pic: 'heir-wynflaed', stand: 'abbess' },
    rule: { key: 'quiet', name: 'Ten quiet years', icon: 'd-plough', hue: 'good', lines: ['A land of hers comes to peace once its lord is beaten and [{camps}] camps are emptied, not [{was}]'], brief: 'Its lands come to peace [{less}] camp sooner' } },
  4: { who: 'King Carveth the Silent', gap: 0, empty: '',
    by: { land: 'King Carveth the Silent lost {l}. He is dead, though his steward does not say so.', fever: 'King Carveth the Silent died of the fever at {c}. His steward says that he only sleeps.', winter: 'King Carveth the Silent died at {c}. It took two days until anybody noticed.' },
    next: { id: 'talek', name: 'Talek', short: 'Talek', what: 'The steward. He still says what the king means.', comes: 'Talek, the steward, goes on saying what the king means', line: 'The king has asked for forgiveness, he says, and the king does not deny it.', pic: 'heir-talek', stand: 'castellan' },
    rule: { key: 'forgiven', name: 'The ban is lifted', icon: 'd-candle', hue: 'good', lines: ['**Favour** with Hendreth no longer lowers your **Favour** with the See of Thessane, nor the other way round', 'There is no more war between them'], brief: 'Its quarrel with the See of Thessane is over' }, peace: [4, 5] },
  5: { who: 'Prince-Bishop Domran', gap: 14, empty: 'The chair is for sale, and there are three bids.',
    by: { land: 'Prince-Bishop Domran lost {l}, and forgave nobody on his last day.' },
    next: { id: 'ulvan', name: 'Prince-Bishop Ulvan', short: 'Ulvan', what: 'A canon who bought the chair, and must pay for it.', comes: 'Canon Ulvan buys the chair', line: 'He asked the price twice, and wrote it down.', pic: 'heir-ulvan', stand: 'hedge-priest' },
    rule: { key: 'pardons', name: 'Pardons at a fixed price', icon: 'd-seal', hue: 'gold', lines: ['In each of its towns you may buy **Favour** [+{fav}] for [{price}] **coin**, once a visit'], brief: 'Its towns sell **Favour** [+{fav}] for [{price}] **coin**' } },
  7: { who: 'Sea-king Tavrel', gap: 6, empty: 'Nobody sails until it is settled who does.',
    by: { land: 'Sea-king Tavrel lost {l}, and one of his own captains was quicker.' },
    next: { id: 'captains', name: 'Tavrel’s captains', short: 'The captains', what: 'Nine captains with a ship each, and no king.', comes: 'His captains divide the ships', line: 'They divided the ships by lot, and then again by knife.', pic: 'heir-captains', stand: 'reaver-chief', many: true },
    rule: { key: 'bounties', name: 'Every captain pays for himself', icon: 'd-ships', hue: 'gold', lines: ['It pays bounties [{times}] times as often'], brief: 'It pays bounties [{times}] times as often' } },
};
// how a ruler died, where the realm has no line of its own. {N} the ruler, {c} the capital, {p} the town that was fought for, {l} the land
const BY = { fever: '{N} died of the fever at {c}.', siege: '{N} died in the siege of {c}.', war: '{N} was killed in the fight for {p}.', land: '{N} lost {l}, and did not live long after it.', winter: '{N} died of the winter at {c}.' };

// ======================================================================================================== how it is told
// {N} the ruler, {R} the realm, {F} the lord, {s} the seat, {l} the land, {X} who holds the seat now, {c} the capital, {n} a day, {p} the odds in words
const ROWS = {
  dead: { name: 'A ruler is dead', icon: 'd-crown', hue: 'war', next: { gap: '{C} on day {n}. Until then nobody rules {R}, and its strength is {w} lower.', now: '{C}.', since: '{H} has ruled {R} since day {n}.', sinceMany: '{H} have ruled {R} since day {n}.' } },
  ill: { name: 'A ruler lies ill', icon: 'd-ill', hue: 'dearth', lead: '{N} lies ill at {c}. It is the winter, and nothing else.', next: '{N} {dies} by day {n}: {p}.', rule: 'A ruler may die without you: of a fever, in a war, after the loss of the capital, or of a bad winter.\nWhoever follows changes one rule in that realm, for the rest of the run.' },
  well: { name: 'A ruler is up again', icon: 'd-ill', hue: 'good', lead: '{N} is on the mend at {c}.', next: '', rule: 'A ruler may die without you: of a fever, in a war, after the loss of the capital, or of a bad winter.' },
  restless: { name: 'A lord is not obeyed', icon: 'd-knife', hue: 'dearth', lead: '{F} is short of coin at {s}, and the men there talk after dark.', leadMany: '{F} are short of coin at {s}, and the men there talk after dark.', next: '{F} falls to those men by day {n}: {p}. Whoever takes the seat then is weaker.', nextMany: '{F} fall to those men by day {n}: {p}. Whoever takes the seat then is weaker.', rule: 'A lord may fall without you: to a war, to a rival, or to those under them.\nThen somebody weaker holds the seat for some days. After that it is another lord, or the wardens of the realm.' },
  lord: { name: 'A lord is dead', icon: 'd-lord', hue: 'war', next: { stands: '{X} {holds} the seat until day {n}, and {is} weaker. After that {T}.', heir: '{X} {has} held the seat since day {n}.', wardens: '{W} have held the seat since day {n}. Nobody fights for it any more.' },
    after: { heir: 'another lord takes it', wardens: '{v} take it, and nobody fights for it any more' },
    rule: 'Somebody weaker holds the seat for some days. Beat them in time, and you say who gets the land.\nThey do not have the trophy of the dead lord.\nFor the peace of the land its lord counts as beaten.' },
  how: { war: '{F} fell at {s}, in the war of {t}.', rival: '{V} killed {f} at {s}.', under: '{F} was killed at {s} by the men there.', underMany: '{F} were driven out of {s} by the men there.', warMany: '{F} fell at {s}, in the war of {t}.' },
};
// what stands beside the words of a trouble that may cost a ruler or a lord their life. {A} the ruler of whoever attacks, {B} the ruler of the town
const RISK = {
  fever: '{N} {may} of it: {p}.', siege: '{N} {may} in there: {p}.', falls: 'If it falls, {B} {may} with it: {p}.', holds: 'If it holds, {A} {may} at its wall: {p}.', land: '{N} {dies} by day [{n}]: {p}', lord: 'The lord of this land falls in this war: {p}.',
  move: { fever: '{N} {dies} of the fever', siege: '{N} {dies} in the siege', falls: '{N} {dies} with the town', holds: '{N} {dies} at the wall' },
};
// what the chronicle of the ledger says of it afterwards, and of what lies ahead
const SAID = { dead: '{H}', rules: '{C}.', lord: '{H}', heir: '{X} took the seat of {l}.', wardens: '{W} took the seat of {l}.', ill: '{N} lay ill at {c}.', well: '{N} got up again at {c}.', restless: 'The men of {F} at {s} were not obeying.', bought: 'You bought Favour with the See of Thessane.',
  next: { gap: '{C}.', ill: '{N} {may} of the winter.', land: '{N} has lost {l}, and {may} of it.', restless: '{F} may fall to the men at {s}.', heir: 'Another lord takes the seat of {l}.', wardens: '{W} take the seat of {l}.' } };
// what is said at the gate of a seat, before the words of the gate, and of a seat that wardens hold
const SEAT = { gate: { stands: '{H} Until day {n} somebody weaker holds the seat.', heir: '{H} Since day {n} it has another lord.' }, wardens: { title: 'Wardens hold the seat', text: '{H} {W} have held the seat since day {n}. They let you pass, and there is nobody here to fight.' }, back: 'The lord here is dead. {W} hold this seat, and let you pass.' };
// the pardon as it is sold in a town of the See
const PARDON = { label: 'A pardon', name: 'Buy a pardon', line: ['The clerk has a list of sins, with a line for sundries.', 'He asks what it is for, and does not wait for the answer.', 'It is dated yesterday, so that it covers today.'], verb: 'Buy', once: 'You have bought one today.', full: 'It cannot rise further.' };

// who never falls to a war or to their own people: whoever is dead already, or has nobody under them who could think of it
const UNFIT = ['dead', 'mindless', 'bodiless'];
// who does not sit down in the seat of a lord, though the land knows them: beasts, spirits, and whoever only walks
const NOSEAT = ['hart', 'the-pack', 'weirthing', 'icebell', 'knocker', 'hangedmen', 'wight', 'grave-bride', 'lostsoldier', 'fingerkeeper', 'greysister'];
// ==== EXPANSION 3C begin ====
NOSEAT.push('fielddoor', 'nightmill', 'crossbride', 'secondshadow', 'countedstone', 'welldrinker');   // The Old Things
// ==== EXPANSION 3C end ====
// ==== EXPANSION 4c begin ====
NOSEAT.push('w4_net', 'w4_horse', 'w4_nix', 'w4_village', 'w4_crew', 'w4_whale', 'w4_thold');   // The Drowned Shore
// ==== EXPANSION 4c end ====
const SPARE = ['sergeant', 'halberdiers', 'bailiffs'];        // where nobody else is left

const api = { TUNE, RULERS, BY, ROWS, RISK, SAID, SEAT, PARDON, UNFIT, NOSEAT, SPARE };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DeathsData = api;
})(typeof self !== 'undefined' ? self : this);
