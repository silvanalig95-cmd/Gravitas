// The characters of the Gauntlet: one for every pair of schools that may stand together and has no character with a story of its own (those stand in design/cards/cards.js, ORIGINS).
// This file puts them together from the other files of this folder. play/game/data/build.js brings them into the game as `data.pairs`; they can be chosen in the Gauntlet only.
//   list-1.js, list-2.js, list-3.js   who they are: the two schools, name, Health, coin, attributes, the line under the name, how they look, a card of each school, what they may begin with
//   places.js    where their names come from, whose lines out of old books fit, the stand-in painting, the wolf
//   names.js     the personal names
//   items.js     what the characters with a story of their own may begin with
//   lines-1.txt … what they say, and the exchanges each of them has with single enemies
//   talks-story.txt, talks-kinds.txt, talks.js   exchanges of the characters with a story, and of kinds of characters with kinds of enemies
// Check: node design/characters/check.js
'use strict';
const fs = require('fs'), path = require('path');
const PLACES = require('./places.js'), N = require('./names.js'), ITEMS = require('./items.js');
const OLD = (() => { try { return require('../world/character-names.json'); } catch (e) { return {}; } })();

// ---- what is hard ----
// [what the character is weak against, why], two wordings for each school, so that two characters beside each other do not read alike
const WEAK = {
  oath: [['a deck that has taken in even one Foul card', 'a Foul card played from it turns every Oath card into a Broken Oath'], ['enemies that do nothing but wait', 'this deck has high numbers and few special effects to hurry them']],
  counter: [['enemies that do not attack', 'there is nothing to block then, and the best cards ask for a round in which you were attacked and lost no Health'], ['rounds with more attacks than your hand has guard cards', 'many cards are stronger only after a round in which you lost no Health']],
  quick: [['Armour', 'it lowers each of your many small attacks'], ['enemies with Counter', 'they answer every hit, and this deck makes many of them']],
  foul: [['enemies that attack in every round', 'Foul cards are strongest when the enemy shows no attack'], ['any wish to swear an Oath', 'one Foul card played from this deck breaks every Oath card in it']],
  faith: [['the first 3 rounds of every fight', 'the Litany count starts at 0 each time'], ['Guilt', 'it stops you playing Litany cards while it is in your hand']],
  blood: [['a long run', 'Blood cards cost Health, and Health does not come back after a fight'], ['enemies that take a little Health every round', 'your own cards already take more than you can spare']],
  bleed: [['the Dead', 'they cannot Bleed'], ['enemies that do not attack', 'Bleed takes Health from an enemy only when that enemy attacks']],
  nerve: [['enemies that leave you no quiet round', 'your best cards have to be kept in the hand first'], ['hands full of Burdens', 'the places in your hand are where this deck keeps its strength']],
  heavy: [['enemies that play several small cards each round', 'you answer with one big attack'], ['enemies with Guard in the round you strike', 'most of your damage lies in a single blow']],
  fear: [['the Dead and everything else that knows no fear', 'nothing your Fear cards do reaches them'], ['enemies that never break', 'Fear only brings the breaking point nearer']],
  curse: [['short fights', 'Hex needs several rounds to do its work'], ['enemies that hit hard at once', 'Hex kills slowly, and you have to live that long']],
  tempo: [['the first rounds against an enemy you have not met', 'none of its cards is Known yet, so Read effects do not happen'], ['enemies that seldom play the same card twice', 'you only Read a round that shows a card you have seen']],
  company: [['a hand with no Companion card in it', 'then no Order effect happens'], ['Dread and other Burdens', 'they take the places of Companion cards in your hand, and without one no Order effect happens']],
  loft: [['enemies that play several attacks in a round', 'only the last card you play gives its Stance effect'], ['a hand full of Stance cards', 'only one of them can be the last you play']],
  rite: [['enemies that attack in every round', 'any Health an attack takes from you breaks your Rite'], ['short fights', 'a Rite has to stand for some rounds before it is Ripe']],
  wolf: [['long fights as a wolf', 'coming back costs more Health with every round you stay one'], ['enemies with many attacks', 'your cards give a quarter less Guard while you are a wolf']],
  still: [['the first rounds of a fight', 'the Kettle is still empty then'], ['enemies that end a fight quickly', 'a brew that is not poured in time is wasted']],
  bones: [['a run of bad throws', 'no other deck leaves as much to luck'], ['enemies that punish one weak round', 'sooner or later every thrower has one']],
};
const LOW = { might: n => `With Might ${n}, attacks deal only the damage printed on them.`, finesse: n => `With Finesse ${n}, guard cards give only the Guard printed on them.`, will: n => `With Will ${n}, there is little Nerve to redraw a bad hand.` };
const up = t => t.charAt(0).toUpperCase() + t.slice(1);
// what an attribute of 0 or 1 costs: first the one that hurts most in a fight; and how little Health there is
function hard(c, i) { const [a, b] = c.schools.map((s, k) => WEAK[s][(i + k) % 2]), low = ['might', 'finesse', 'will'].filter(k => c.attr[k] <= 1).slice(0, 1).map(k => LOW[k](c.attr[k]));
  if (c.body <= 21) low.push(`There is little Health to lose: ${c.body}.`); return [`Weak against: ${a[0]}, because ${a[1]}.`, `${up(b[0])}, because ${b[1]}.`].concat(low).join(' '); }

// ---- the wolves ----
// Anybody can come by the cards of The Wolfskin and turn into a wolf. The pairs with that school have a painting of their own (`wolf` in the lists); all others are one of these, always the same one.
const WOLVES = {
  grey: ['The Grey Wolf', 'a lean grey wolf with a pale muzzle and a notched ear, standing side-on with its head turned towards us', 'on a bare hilltop of frozen grass under a wide pale yellow winter sky', 'Old, patient, and hungry. Flat cold light.'],
  white: ['The White Wolf', 'a very old white wolf with yellowed fur at the throat and one clouded eye, standing with its head low', 'in deep snow between black birch trunks under a dark blue night sky with a small moon', 'Silent and certain. Blue night, and the white animal is the only light in it.'],
  black: ['The Black Wolf', 'a tall black wolf with long legs and bright amber eyes, one forepaw raised', 'on a wet cobbled lane between dark houses with one lit window far behind it', 'It has come into the town and is not afraid of it. Black and amber.'],
  brown: ['The Brown Wolf', 'a broad brown wolf with a dark stripe down its back and a thick winter coat, trotting towards us', 'on a ploughed field at sunrise with a low red sun behind bare hedges', 'Strong, plain, and in no hurry. Red morning light along its back.'],
  red: ['The Red Wolf', 'a big heavy-boned timber wolf with rust-red fur, a broad grey muzzle, thick neck, and long strong legs, looking back over its shoulder with bared teeth', 'on a slope of dead orange bracken under a heavy violet evening sky', 'Quick and clever. Rust red against violet.'],
  tawny: ['The Tawny Wolf', 'a big sand-coloured wolf with a shaggy mane and a torn lip, standing square with its mouth open', 'in a field of cut yellow stubble with a burning farm small in the distance under a black sky', 'Loud, well fed, and dangerous. Yellow ground and black sky.'],
  scarred: ['The Scarred Wolf', 'a heavy dark grey wolf with bald scars across its flank and half an ear missing, teeth bared', 'in a sunken lane between roots and broken stones under a dull red sky', 'It has been in many fights and is still here. Dull red light from above.'],
  great: ['The Great Wolf', 'an enormous shaggy grey wolf as tall as the young fir trees beside it, moss and snow in its coat', 'between two rock walls of a mountain pass under a deep violet sky with falling snow', 'Too large to be true, and calm. Violet dusk.'],
  tusker: ['The Tusked Wolf', 'a massive brown-grey wolf with two long yellow tusks growing up from its lower jaw and a bristling ridge of hair along its back', 'on trampled mud in front of a broken palisade under an orange dawn sky', 'Half wolf, half boar. Orange light through smoke.'],
  sea: ['The Salt Wolf', 'a sleek wet black wolf with round dark eyes and seaweed hanging from its coat, water running off it', 'on a shingle beach with grey breakers behind it under a greenish storm sky', 'It came out of the water. Wet black and cold green.'],
  dust: ['The Dust Wolf', 'a slight dust-white wolf with very large black eyes and two long feathered feelers where its ears should be', 'in a dark barn beside a single burning lantern with pale moths round it', 'Soft, strange, and drawn to the light. One warm lamp in the dark.'],
  pale: ['The Fair Wolf', 'a beautiful pale gold wolf with a long silken coat and calm green eyes, standing exactly side-on so that only one half of it is seen', 'at the edge of a bright green wood with white flowers round its paws and darkness between the trunks', 'Lovely, and something is wrong with it. Clear green light.'],
  gutter: ['The Gutter Wolf', 'a small thin wolf with patchy black-brown fur, a long narrow muzzle, and a bare pink tail', 'on a heap of sacks in a dark vaulted cellar with a shaft of light from a grating above', 'More rat than wolf, and quicker than both. One shaft of grey light.'],
  charred: ['The Charred Wolf', 'a lean wolf with skin like cracked black charcoal and a dull red glow in the cracks, smoke rising from its back', 'on a burnt field of black stubble under a dark orange sky with falling ash', 'It is burning, and it will not last. Black and dull red.'],
  slate: ['The Slate Wolf', 'one broad short-legged wolf on all four paws with slate-grey fur and a small round yellow glow on its forehead, head lowered', 'filling a low mine gallery with cracked beams overhead and wet rock on both sides', 'It knows the way out. One small yellow light in the rock.'],
  stone: ['The Stone Wolf', 'a wolf of rough grey standing stone with yellow lichen on its flanks and deep hollow eyes, one paw lifted from the grass', 'on a moor at daybreak with a ring of tall stones behind it, one gap in the ring', 'It has moved for the first time in a thousand years. Cold first light.'],
};
// the characters with a story of their own. The Wolfcoat has a painting of his own
const WOLF_OF = { sworn: 'grey', sellsword: 'black', penitent: 'scarred', huntsman: 'brown', executioner: 'black', crone: 'white', sergeant: 'scarred', deserter: 'grey', boundswalker: 'tawny', stonekeeper: 'white', drover: 'brown', reliccarver: 'red', stillmaid: 'charred', tallyman: 'slate' };

// ---- the names ----
const plain = l => (l || []).filter(n => !/\s/.test(n)), some = h => plain(OLD[h]), MEN = { north: () => some('sworn').concat(some('wolfcoat')), high: () => some('huntsman'), east: () => some('executioner').concat(some('deserter')), west: () => some('sergeant').concat(some('sellsword').slice(0, 30)), hill: () => some('drover').concat(some('penitent')), sea: () => N.men.sea, church: () => some('reliccarver') };
// by turns from each list, so that a character of two places has as many names from the one as from the other; the names made for this character alone come first and are mixed in by the game, which draws one
function namesOf(id, sex, from) { const lists = from.map(p => N.peoples[p] ? N.peoples[p][sex].length ? N.peoples[p][sex] : N.peoples[p].m.concat(N.peoples[p].f) : sex === 'f' ? N.women[p] : MEN[p]()), out = (N.own[id] || []).slice();
  const most = 104, each = Math.ceil((most - out.length) / lists.length); let h = 7; for (const ch of id) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  lists.forEach(l => { const at = h % l.length; for (let k = 0; k < Math.min(each, l.length); k++) out.push(l[(at + k) % l.length]); }); return [...new Set(out)]; }

// ---- put together ----
const LIST = []; const ATTR = ['might', 'finesse', 'wits', 'will', 'presence'];
const C = (pair, id, name, sex, people, body, coin, a, line, look, setting, mood, cards, items, wolf) => { const P = (PLACES[id] || '').split('|').map(s => s.trim()); if (P.length < 4) throw new Error(`places.js: ${id} is missing`);
  LIST.push({ id, name, sex, people: people || null, schools: pair.split('+'), body, coin, attr: Object.fromEntries(ATTR.map((k, i) => [k, a[i]])), line, look, setting, mood, cards, items, wolf: P[3], ownWolf: wolf || null, kin: P[1].split(/\s+/), stand: P[2], from: P[0].split(/\s+/) }); };
for (const f of fs.readdirSync(__dirname).filter(f => /^list-\d+\.js$/.test(f)).sort()) require('./' + f)(C);
LIST.forEach((c, i) => { c.hard = hard(c, i); c.names = namesOf(c.id, c.sex, c.from); c.deck = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard'].concat(c.cards); });
const TALKS = require('./talks.js'), LINES = TALKS.read(TALKS.files(/^lines-\d+\.txt$/)), STORY = TALKS.read(['talks-story.txt']);

// What the game is given: { id: { name, line, hard, body, coin, attr, schools, deck, items, names, people, sex, stand, wolf } }. schools: those the build has. A character with a school that is not in the game yet stays out
function pairs(schools) { const out = {}; for (const c of LIST) if (c.schools.every(s => schools.includes(s))) out[c.id] = { name: c.name, line: c.line, hard: c.hard, body: c.body, coin: c.coin, attr: c.attr, schools: c.schools, deck: c.deck, items: c.items, names: c.names, people: c.people || undefined, sex: c.sex, stand: c.stand, wolf: c.wolf, pair: true }; return out; }
// The skins that are no wolf's: one painting each, whoever wears them. [name, what it looks like, where, mood]. The cards that give them: The Skin of Gundrask, The Feathers of Kraddik, What They Took From Murth (design/cards/wolfskin.js).
const SKINS = {
  bear: ['The bear’s skin', 'a huge brown bear on all four feet, very broad in the shoulder, with small pale eyes and old scars across its muzzle, a torn strip of a man’s grey tunic still knotted round its neck', 'standing in the broken doorway of a high timber hall with a long red fire scattered over the floor behind it, snow on the threshold, under a deep blue night sky', 'It does not hurry. It has never had to. Red firelight along brown fur, cold blue in front.'],
  raven: ['The raven’s skin', 'a raven as large as a grown man, its black wings half open, one eye pale and grey like a man’s, a thin silver ring round one leg', 'standing on a low leaning stone on a bare hilltop of yellow grass, single long black feathers lying round the stone, under a rolling storm-blue sky with one pale gap in it', 'It has already seen what you are going to do. Pale storm light on black feathers.'],
  old: ['A skin older than the wolf’s', 'a huge four-footed beast of no known kind, heavy as a bull, with a long narrow skull, and a loose hide of grey and black that hangs in folds and still has old iron nails in its edges', 'stepping out of the low stone mouth of a grave mound at night, wet grass and a fallen burning lantern before its feet, under a dark green cloudy sky', 'Whatever wore this last was not a man either. One low yellow light from below, and far too many shadows.'],
};
module.exports = { LIST, SKINS, WOLVES, WOLF_OF, ITEMS, LINES, WEAK, pairs };

// ---- what they say ----
// Written lines only. A character of a pair says: its own lines (lines-*.txt, the occasions of design/cards/voices-heroes.js),
// and the lines out of old books that belong to its kin (places.js). MANLY: of those, what a woman does not say of herself.
const MANLY = /\bI(?:’m| am| was| have been)(?: [\w’]+){0,3} (?:man|lord|king|knight|father|husband|son|brother|fellow|monk)\b|\bmy (?:wife|beard|bride)\b|\ba man (?:like me|of my)\b|\bas I am a man\b|\blike a man\b/i;
function voices(pairs, V, hash, books) { const out = { kin: {}, women: [], manly: [] }, all = new Set(), see = o => Array.isArray(o) ? o.forEach(t => all.add(t)) : o && Object.values(o).forEach(see); see(V.more.heroes);
  for (const c of LIST) if (pairs[c.id]) { out.kin[c.id] = c.kin; if (c.sex === 'f') out.women.push(c.id); const L = LINES[c.id] || {}; V.more.heroes[c.id] = { pick: L.pick || [], fight: L.fight || {}, to: L.to || {}, road: Object.assign({ lands: {} }, L.road) }; }
  for (const t of all) if (books.has(t) && MANLY.test(t)) out.manly.push(hash(t)); return out; }
// the exchanges: { heroes: { id: { enemy: [[who, line], …] } }, kinds: [{ me: [ids], foe: [ids], l }] }. ids: every character there is
function talks(ids) { const out = { heroes: {}, kinds: [] }, women = LIST.filter(c => c.sex === 'f').map(c => c.id).concat('crone', 'stonekeeper', 'stillmaid');
  for (const id of ids) { const t = Object.assign({}, (LINES[id] || STORY[id] || {}).talks); for (const [foe, l] of Object.entries((STORY[id] || {}).to || {})) t[foe] = [['me', l[0]]]; if (Object.keys(t).length) out.heroes[id] = t; }
  for (const k of TALKS.kinds()) out.kinds.push({ me: k.me === 'any' ? null : (k.me === 'woman' ? women : TALKS.ME[k.me]).filter(i => ids.includes(i)), foe: TALKS.FOE[k.foe], l: k.l }); return out; }
Object.assign(module.exports, { voices, talks, MANLY, STORY });
