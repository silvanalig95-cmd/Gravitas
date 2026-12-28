// Gravitas — the road. A third draft of everything outside the fight.
// A turn is one choice: one of three things the place offers, or a road to the next place. There is no clock but the turn.
// The land is made as you walk it, a strip between high ground and low ground. Something follows you along it.
// Your character is what every choice feeds or draws on: attributes, gear, followers, traits, and the fight deck.
// Pure rules: no page, no clock, and no chance but rand(S).
(function (root) {
'use strict';
const Fight = typeof module !== 'undefined' && module.exports ? require('./fight.js') : root.Fight;
const { rand, pick, shuffle, CARDS, FOES } = Fight;

const ATTRS = { might: 'Might', finesse: 'Finesse', wits: 'Wits', will: 'Will', presence: 'Presence' };
const SLOTS = { hand: 'Hand', off: 'Off hand', body: 'Body', feet: 'Feet', charm: 'Charm', pack: 'Pack' };
const LEAD = 6;          // how many roads behind the pursuer starts
const SALVE = 6;         // Body from a pot of salve
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const fn = (v, ...a) => typeof v === 'function' ? v(...a) : v;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

// ---- who you can be. trait: what you begin as. hunter: who follows you.
const HEROES = {
  sworn: { name: 'The Sworn', line: 'The oath outlived the lord.', way: 'Strong and stubborn. Hard to bury, hard to frighten, and no use at anything underhand.',
    body: 26, coin: 8, attr: { might: 3, finesse: 1, wits: 1, will: 3, presence: 2 }, trait: 'oathbound', hunter: 'headsman',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'brace', 'riposte', 'hew', 'oath'] },
  sellsword: { name: 'The Sellsword', line: 'Loyal while the purse is heavy.', way: 'Quick hands, quick feet, and a fair head for a bargain. Every fight pays him.',
    body: 22, coin: 14, attr: { might: 2, finesse: 3, wits: 2, will: 2, presence: 2 }, trait: 'forhire', hunter: 'creditor',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'feint', 'lunge', 'twin', 'grudge'] },
  crone: { name: 'The Crone', line: 'Knows what the midwife buried.', way: 'Frail and sharp. She sees further down a road and deeper into the dark than anyone, and curses what she cannot outrun.',
    body: 20, coin: 8, attr: { might: 0, finesse: 1, wits: 4, will: 3, presence: 2 }, trait: 'sight', hunter: 'finder',
    deck: ['strike', 'strike', 'guard', 'guard', 'guard', 'hex', 'hex', 'eye', 'drain', 'bones'] },
};

// ---- traits: what you are. Each opens something and most of them close something.
const TRAITS = {
  oathbound: { name: 'Oathbound', text: 'Your Nerve holds 1 more. You will not choose anything foul: theft, false judgement, robbing the dead.', nerve: 1 },
  forhire:   { name: 'For Hire', text: 'Every fight you win pays 4 coin more.' },
  sight:     { name: 'The Sight', text: 'You see what lies two roads on, and you may look at one more card in every venture.', peek: 1 },
  marked:    { name: 'Branded', text: 'A thief’s brand. Everything you buy costs a quarter more.' },
  touched:   { name: 'Barrow-touched', text: 'Something came out of the barrow with you. You shrug off one more Dread in any venture, and your greatest Body is 2 less.', wards: { dread: 1 } },
  scarred:   { name: 'Scarred', text: 'You lived through a fight you should not have. Your greatest Body is 3 more. People look away: 1 less Presence.' },
  pactbound: { name: 'Pact-bound', text: 'You made the pact. Your curses add 1 more.' },
  landed:    { name: 'Landholder', text: 'The tollhouse is yours. It pays you 3 coin every turn, wherever you are.' },
};

// ---- gear: six places, one thing in each. kit is what it adds. fight.js reads atk, grd, hex, ward, and first.
const ITEMS = {
  notched:  { name: 'Notched Sword', slot: 'hand', tier: 0, price: 9, kit: { atk: 1 }, text: 'Your attack cards deal 1 more.' },
  falchion: { name: 'Reaver’s Falchion', slot: 'hand', tier: 1, price: 20, kit: { atk: 2 }, text: 'Your attack cards deal 2 more.' },
  staff:    { name: 'Blackthorn Staff', slot: 'hand', tier: 1, price: 18, kit: { hex: 1, grd: 1 }, text: 'Your curses add 1 more, and your guard cards block 1 more.' },
  blade:    { name: 'The Castellan’s Blade', slot: 'hand', tier: 2, price: 38, kit: { atk: 3, grd: 1 }, text: 'Your attack cards deal 3 more, and your guard cards block 1 more.' },
  dirk:     { name: 'Long Dirk', slot: 'off', tier: 0, price: 8, kit: { atk: 1 }, text: 'Your attack cards deal 1 more.' },
  buckler:  { name: 'Buckler', slot: 'off', tier: 0, price: 8, kit: { grd: 1 }, text: 'Your guard cards block 1 more.' },
  kite:     { name: 'Kite Shield', slot: 'off', tier: 1, price: 20, kit: { grd: 2 }, text: 'Your guard cards block 2 more.' },
  leather:  { name: 'Boiled Leather', slot: 'body', tier: 0, price: 9, kit: { ward: 2 }, text: 'You begin every round of a fight with 2 Guard.' },
  mail:     { name: 'Mail Shirt', slot: 'body', tier: 1, price: 22, kit: { ward: 4 }, text: 'You begin every round of a fight with 4 Guard.' },
  harness:  { name: 'The Castellan’s Harness', slot: 'body', tier: 2, price: 40, kit: { ward: 6 }, text: 'You begin every round of a fight with 6 Guard.' },
  boots:    { name: 'Good Boots', slot: 'feet', tier: 0, price: 7, kit: { wards: { falsetrail: 1 } }, text: 'You shrug off one False Trail in any venture.' },
  courier:  { name: 'Courier’s Boots', slot: 'feet', tier: 1, price: 18, kit: { first: 1 }, text: '1 more Effort in the first round of every fight.' },
  hare:     { name: 'Hare’s Foot', slot: 'charm', tier: 0, price: 7, kit: { nerve: 1 }, text: 'Your Nerve holds 1 more.' },
  knuckle:  { name: 'Saint’s Knuckle', slot: 'charm', tier: 1, price: 14, kit: { wards: { dread: 1 } }, text: 'You shrug off one Dread in any venture.' },
  crown:    { name: 'The Pale Crown', slot: 'charm', tier: 2, price: 44, kit: { first: 1, nerve: 1 }, text: '1 more Effort in the first round of every fight, and your Nerve holds 1 more.' },
  rope:     { name: 'Rope and Irons', slot: 'pack', tier: 0, price: 7, kit: { wards: { rockfall: 1 } }, text: 'You shrug off one Rockfall in any venture.' },
  picks:    { name: 'Thief’s Picks', slot: 'pack', tier: 0, price: 8, kit: { wards: { snare: 1 } }, text: 'You shrug off one Snare in any venture.' },
  lantern:  { name: 'Horn Lantern', slot: 'pack', tier: 1, price: 14, kit: { peek: 1 }, text: 'You may look at one more card in every venture.' },
  seal:     { name: 'Forged Seal', slot: 'pack', tier: 1, price: 14, kit: { wards: { watch: 1 } }, text: 'You shrug off one Watch in any venture.' },
};

// ---- followers. Each is a card in your fight deck and something more. Presence decides how many will follow you.
const COMPS = {
  hound:     { name: 'The Hound', card: 'hound', text: 'A card in your deck. He finds the way: you shrug off one False Trail in any venture.', wards: { falsetrail: 1 } },
  foundling: { name: 'The Foundling', card: 'foundling', text: 'A card in your deck. She goes ahead where you cannot: you may look at one more card in every venture.', peek: 1 },
  hired:     { name: 'Hired Blade', card: 'hired', keep: 2, text: 'A card in your deck. He looks like trouble: you shrug off one Watch in any venture. He costs 2 coin every turn and leaves when he is not paid.', wards: { watch: 1 } },
  pilgrim:   { name: 'The Pilgrim', card: 'pilgrim', text: 'A card in your deck. He prays over you: you shrug off one Dread in any venture.', wards: { dread: 1 } },
};
const compMax = S => 1 + Math.floor(S.me.attr.presence / 2);

// ---- the land. row 0 is the high ground, row 1 the road, row 2 the low ground.
const TYPES = {
  hamlet:   { name: 'Hamlet', art: 'harrow', offers: 'Rest, small troubles, and people with nowhere else to go.', lines: ['Forty souls, one well, no secrets.', 'They count strangers here. It does not take long.', 'The fields are thinner every year, and so are the people.'], ends: ['ham', 'stead', 'thorpe', 'wick', 'by', 'den'] },
  town:     { name: 'Market town', art: 'saltmere', offers: 'A market, a fencing-master, a prize ring, and a table to lose at.', lines: ['Salt, fish, and paper. The paper is the dangerous part.', 'Everything is for sale, and some of it is real.', 'The walls were raised against something. Nobody will say what.'], ends: ['mere', 'market', 'gate', 'haven', 'bury'] },
  keep:     { name: 'Keep', art: 'greywatch', offers: 'Drill, an armoury, and work for those who can fight.', lines: ['Someone still pays the garrison.', 'The banner is older than anyone who salutes it.', 'A wall, a well, and forty men who would rather be elsewhere.'], ends: ['watch', 'hold', 'guard', ' Keep', ' Tower'] },
  abbey:    { name: 'Abbey', art: 'orran', offers: 'Healing, learning, and a crypt they would rather you left alone.', lines: ['The roof went first, then the faith.', 'They pray in shifts now. There are fewer shifts.', 'Books nobody may read, guarded by men who cannot.'] },
  ruin:     { name: 'Barrow', art: 'cairn', offers: 'Old graves to dig, and what objects to the digging.', lines: ['Full, and taking more.', 'The stones lean in, as if listening.', 'Somebody was great here once. It did not help.'], ends: [' Barrow', ' Cairn', ' Howe', ' Stones'] },
  wild:     { name: 'Wild', art: 'road', offers: 'Hunting, herbs, hard living, and men who live off the path.', lines: ['Nobody’s land, which means anybody’s.', 'The path is a suggestion.', 'It was farmed once. The trees remember it differently.'], ends: ['wood', ' Moor', ' Fen', ' Heath', ' Weald'] },
  crossing: { name: 'Crossing', art: 'thornford', offers: 'A toll, an inn, travellers, and goods that pay no duty.', lines: ['A ford, an inn, and a toll nobody remembers agreeing to.', 'Everyone passes through. Nobody stays who can help it.', 'The river takes a few every spring, and the toll-keeper takes the rest.'], ends: ['ford', ' Bridge', ' Ferry', ' Toll'] },
};
const WEIGHTS = [{ ruin: 3, abbey: 2, keep: 2, wild: 2, hamlet: 1 }, { town: 3, hamlet: 3, keep: 1, crossing: 2, abbey: 1 }, { wild: 3, hamlet: 2, crossing: 2, ruin: 1, town: 1 }];
const STEMS = ['Harrow', 'Salt', 'Thorn', 'Grey', 'Ash', 'Black', 'Cold', 'Crow', 'Dun', 'Elder', 'Fen', 'Gallow', 'Hag', 'Iron', 'Kettle', 'Long', 'Mire', 'Nether', 'Old', 'Pale', 'Raven', 'Stone', 'Wither', 'Wolf', 'Yarrow', 'Hollow', 'Bitter', 'Rook', 'Sorrow', 'Marrow', 'Ember', 'Quill', 'Carrion', 'Dusk', 'Widow', 'Rust'];
const SAINTS = ['Orran', 'Wend', 'Hild', 'Cuth', 'Aldric', 'Maren', 'Osyth', 'Ivo', 'Neot', 'Eadgyth', 'Brannoc', 'Sidwell'];

const here = S => S.map.nodes[S.at];
const tierOf = S => Math.min(2, Math.floor(here(S).c / 4));
// how hard the world has become: it rises with the turns you have lived and the roads you have put behind you
const level = (S, adj) => Math.max(0, Math.floor((S.turn - 1) / 8) + Math.floor(here(S).c / 6) + (adj || 0));

function weighted(S, w) { const keys = Object.keys(w); let t = 0; for (const k of keys) t += w[k]; let r = rand(S) * t; for (const k of keys) { r -= w[k]; if (r < 0) return k; } return keys[keys.length - 1]; }
function nameFor(S, type) { const M = S.map; for (let i = 0; i < 40; i++) { const n = type === 'abbey' ? `St. ${pick(S, SAINTS)}’s` : pick(S, STEMS) + pick(S, TYPES[type].ends); if (!M.names[n]) { M.names[n] = 1; return n; } } return 'Nameless'; }
function make(S, c, r, type) { const M = S.map, id = c + ':' + r; M.nodes[id] = { id, c, r, type, name: nameFor(S, type), line: Math.floor(rand(S) * 3), out: [], back: [], pool: null, wares: null, seen: false, known: false, done: {} }; return M.nodes[id]; }
function link(a, b) { if (!a.out.includes(b.id)) { a.out.push(b.id); b.back.push(a.id); } }
// make the next stretch of land. Geography decides what exists: some stretches have no high ground, some no low ground, and now and then there is one way through.
function grow(S) { const M = S.map, c = M.cols.length, prev = M.cols[c - 1].map(id => M.nodes[id]); let rows = [0, 1, 2];
  if (c % 7 === 6) rows = [1]; else if (c === 1 || rand(S) < .42) rows.splice(c === 1 ? 2 * Math.floor(rand(S) * 2) : Math.floor(rand(S) * 3), 1);
  const used = {}, nodes = rows.map(r => { let type = rows.length === 1 ? pick(S, ['keep', 'crossing']) : null; for (let i = 0; !type || (used[type] && i < 6); i++) type = weighted(S, WEIGHTS[r]); if (c === 1 && r === 1) type = 'town'; used[type] = 1; return make(S, c, r, type); });
  const near = (a, list) => list.slice().sort((x, y) => Math.abs(x.r - a.r) - Math.abs(y.r - a.r))[0];
  for (const a of prev) { let to = nodes.filter(b => Math.abs(b.r - a.r) <= 1); if (!to.length) to = [near(a, nodes)]; if (to.length > 1 && rand(S) < .3) to.splice(Math.floor(rand(S) * to.length), 1); for (const b of to) link(a, b); }
  for (const b of nodes) if (!b.back.length) link(near(b, prev), b);
  M.cols.push(nodes.map(n => n.id)); }
function reach(S) { const M = S.map, n = here(S); while (M.cols.length < n.c + 5) grow(S); }
function see(S, far) { const M = S.map, n = here(S); n.known = n.seen = true; const near = n.out.concat(n.back).map(id => M.nodes[id]); for (const a of near) a.known = true; if (far) for (const a of n.out.map(id => M.nodes[id])) for (const id of a.out) M.nodes[id].known = true; }

// ---- what you carry, summed
function kit(S) { const m = S.me, k = { wards: {} }; const add = o => { if (!o) return; for (const key in o) { if (o[key] == null) continue; if (key === 'wards') for (const w in o.wards) k.wards[w] = (k.wards[w] || 0) + o.wards[w]; else k[key] = (k[key] || 0) + o[key]; } };
  for (const s in m.gear) if (m.gear[s]) add(ITEMS[m.gear[s]].kit);
  for (const c of m.comps) add({ wards: COMPS[c].wards, peek: COMPS[c].peek });
  for (const t of m.traits) add({ wards: TRAITS[t].wards, peek: TRAITS[t].peek, nerve: TRAITS[t].nerve });
  if (m.traits.includes('pactbound')) k.hex = (k.hex || 0) + 1;
  m.kit = k; return k; }
const nerveMax = S => 2 + Math.floor(S.me.attr.will / 2) + (S.me.kit.nerve || 0) + (S.me.nmax || 0);
const has = (S, t) => S.me.traits.includes(t);
const wounds = S => S.me.deck.filter(c => c === 'wound').length;
const price = (S, n) => has(S, 'marked') ? Math.ceil(n * 1.25) : n;
const TITLES = [[0, 'Nobody in particular'], [4, 'Known hereabouts'], [9, 'A name on the road'], [15, 'Spoken of in the keeps'], [24, 'A name that travels ahead of you'], [36, 'A legend, more or less']];
const title = n => TITLES.filter(t => n >= t[0]).pop()[1];

// ---- ventures: turn the cards one at a time, and leave when you choose. The deck is known; its order is not.
// A hazard of a kind you have not met only warns you. The second of that kind ends the venture: you lose what you had gathered, and it hurts.
// Once in a venture, 1 Nerve lets such an ending pass.
const HAZ = {
  rockfall:   { name: 'Rockfall', attr: 'might', text: 'The roof, the scree, the weight of it.', bust: [{ k: 'body', n: -7 }], ends: 'It comes down on you.' },
  snare:      { name: 'Snare', attr: 'finesse', text: 'Wire, pit, and spring.', bust: [{ k: 'wound' }, { k: 'body', n: -2 }], ends: 'It closes on you.' },
  falsetrail: { name: 'False Trail', attr: 'wits', text: 'The way that looks right.', bust: [{ k: 'chase', n: 1 }, { k: 'body', n: -2 }], ends: 'You are lost until hunger finds you the way out.' },
  dread:      { name: 'Dread', attr: 'will', text: 'What the dark does to a mind.', bust: [{ k: 'nerve', n: -2 }, { k: 'body', n: -3 }], ends: 'You run, and do not remember running.' },
  watch:      { name: 'The Watch', attr: 'presence', text: 'Eyes, questions, and men with staves.', bust: [{ k: 'coin', n: -8 }, { k: 'name', n: -1 }], ends: 'They have you by the collar.' },
  dead:       { name: 'The Dead', fight: 'wight', text: 'It does not warn. It wakes, and you fight it or slip it.' },
  keeper:     { name: 'The Keeper', fight: 'poacher', text: 'It does not warn. He was here first, and you fight him or slip him.' },
  rival:      { name: 'A Rival', fight: 'footpad', text: 'It does not warn. Somebody else wants the same goods, and you fight him or slip him.' },
};
const F = (label, ...fx) => ({ label, fx });
const VENTURES = {
  barrow: { name: 'Dig the barrow', line: 'Whoever lies here was buried with enough to be worth the digging.', art: 'cairn', haz: [['rockfall', 3], ['dread', 3], ['dead', 1]],
    finds: (S, t) => [F('Grave silver', { k: 'coin', n: 4 + t }), F('A torc', { k: 'coin', n: 7 + 2 * t }), F('A hoard jar', { k: 'coin', n: 10 + 2 * t }), F('A sealed pot of salve', { k: 'salve', n: 1 }), F('A dead man’s lesson', { k: 'cards', pool: 'fine' }), F('Grave goods', { k: 'gear', tier: t }), F('A name on a stone', { k: 'name', n: 2 }), F('The inner chamber', { k: 'gear', tier: Math.min(2, t + 1) })] },
  hunt: { name: 'Hunt the deep wood', line: 'There is meat in there, and worse than meat.', art: 'road', haz: [['falsetrail', 3], ['snare', 2], ['keeper', 1]],
    finds: (S, t) => [F('A brace of hares', { k: 'body', n: 5 }), F('Venison', { k: 'body', n: 8 }), F('Pelts', { k: 'coin', n: 5 + t }), F('A good hide', { k: 'coin', n: 8 + 2 * t }), F('Herbs', { k: 'salve', n: 2 }), F('A poacher’s trick', { k: 'cards', pool: 'spoils' }), F('Hard living', { k: 'max', n: 1 }), F('A white hart', { k: 'name', n: 3 })] },
  crypt: { name: 'Open the sealed crypt', line: 'The brothers say nothing is down there. They say it very quickly.', art: 'orran', haz: [['dread', 3], ['snare', 2], ['watch', 2]],
    finds: (S, t) => [F('Altar plate', { k: 'coin', n: 6 + t }), F('A reliquary', { k: 'coin', n: 11 + 2 * t }), F('A saint’s finger', { k: 'nmax', n: 1 }), F('A forbidden leaf', { k: 'cards', pool: 'rare' }), F('Holy oil', { k: 'salve', n: 2 }), F('An abbot’s secret', { k: 'name', n: 2 }), F('Something on a chain', { k: 'gear', tier: Math.min(2, t + 1), slot: 'charm' })] },
  smuggle: { name: 'Run salt past the toll', line: 'The duty is ruinous. Everyone agrees, including the men paid to collect it.', art: 'thornford', haz: [['watch', 3], ['falsetrail', 2], ['rival', 1]],
    finds: (S, t) => [F('A light load', { k: 'coin', n: 5 + t }), F('A fair load', { k: 'coin', n: 7 + t }), F('A heavy load', { k: 'coin', n: 9 + 2 * t }), F('A cart of it', { k: 'coin', n: 12 + 2 * t }), F('A smuggler’s kit', { k: 'gear', tier: t, slot: 'pack' }), F('A word among thieves', { k: 'name', n: 1 }), F('A trick of the trade', { k: 'cards', pool: 'spoils' })] },
  tables: { name: 'Sit down at the knucklebone tables', line: 'The house always wins. You are not playing the house.', art: 'saltmere', stake: 4, names: { falsetrail: 'The Sharper', watch: 'The Raid' }, haz: [['falsetrail', 3], ['watch', 2]],
    finds: (S, t) => [F('A small pot', { k: 'coin', n: 4 }), F('A small pot', { k: 'coin', n: 5 }), F('A fair pot', { k: 'coin', n: 7 + t }), F('A fair pot', { k: 'coin', n: 8 + t }), F('A fat pot', { k: 'coin', n: 11 + 2 * t }), F('The whole table', { k: 'coin', n: 15 + 3 * t }), F('They remember you', { k: 'name', n: 1 })] },
};
const hazName = (V, k) => (V.names && V.names[k]) || HAZ[k].name;
function wardsFor(S, id) { const V = VENTURES[id], m = S.me, k = m.kit, out = {}; for (const [h] of V.haz) { const H = HAZ[h]; if (H.fight) continue; out[h] = (m.attr[H.attr] >= 3 ? 1 : 0) + (m.attr[H.attr] >= 5 ? 1 : 0) + (k.wards[h] || 0); } return out; }
const peeksFor = S => Math.floor(S.me.attr.wits / 2) + (S.me.kit.peek || 0);

// ---- card rewards: the chance of a Common, then of a Common or an Uncommon
const POOLS = { spoils: [.55, .93], train: [.15, .8], fine: [0, .62], rare: [0, 0], curses: [0, .7] };
const BASIC = { strike: 1, guard: 1 };
function cardChoices(S, pool) { const odds = POOLS[pool], out = [];
  for (let i = 0; i < 40 && out.length < 3; i++) { const r = rand(S), tier = r < odds[0] ? 0 : r < odds[1] ? 1 : 2;
    const ids = Object.keys(CARDS).filter(id => CARDS[id].tier === tier && CARDS[id].type !== 'companion' && !BASIC[id] && (pool !== 'curses' || CARDS[id].type === 'curse' || id === 'vein' || id === 'drain') && !out.includes(id));
    if (ids.length) out.push(pick(S, ids)); }
  return out; }
function gearChoice(S, tier, slot) { const m = S.me, all = Object.keys(ITEMS).filter(id => (!slot || ITEMS[id].slot === slot) && m.gear[ITEMS[id].slot] !== id);
  const better = all.filter(id => { const cur = m.gear[ITEMS[id].slot]; return !cur || ITEMS[cur].tier < ITEMS[id].tier; });
  for (let t = tier; t >= 0; t--) { const ids = better.filter(id => ITEMS[id].tier === t); if (ids.length) return pick(S, ids); }
  const any = all.filter(id => ITEMS[id].tier <= tier); return any.length ? pick(S, any) : null; }

// ---- effects. Each is { k, n, id }. apply() does them and returns what happened, in the same form, for the page to show.
function say(out, text) { out.push({ say: text }); }
function equip(S, id, out) { const m = S.me, I = ITEMS[id], old = m.gear[I.slot]; m.gear[I.slot] = id; kit(S); out.push({ k: 'item', id });
  if (old && old !== id) { const back = Math.floor(ITEMS[old].price / 3); m.coin += back; say(out, `Your ${ITEMS[old].name} goes for ${back} coin.`); } m.nerve = Math.min(m.nerve, nerveMax(S)); }
function addTrait(S, id, out) { const m = S.me; if (m.traits.includes(id)) return; m.traits.push(id); out.push({ k: 'trait', id });
  if (id === 'touched') { m.max -= 2; m.body = Math.min(m.body, m.max); } if (id === 'scarred') { m.max += 3; m.body += 3; m.attr.presence = Math.max(0, m.attr.presence - 1); } kit(S); m.nerve = Math.min(m.nerve, nerveMax(S)); }
function apply(S, fx, out, cause) { const m = S.me; out = out || [];
  for (const it of fx || []) { if (S.over) break; const n = it.n;
    switch (it.k) {
      case 'coin': { const was = m.coin; m.coin = Math.max(0, m.coin + n); if (m.coin !== was) out.push({ k: 'coin', n: m.coin - was }); else if (n < 0) say(out, 'You have nothing to give.'); break; }
      case 'body': if (n > 0) { const was = m.body; m.body = Math.min(m.max, m.body + n); if (m.body > was) out.push({ k: 'body', n: m.body - was }); } else { m.body += n; out.push({ k: 'body', n }); if (m.body <= 0) die(S, cause || 'Died of it.'); } break;
      case 'max': m.max += n; if (n > 0) m.body += n; m.body = Math.min(m.body, m.max); out.push({ k: 'max', n }); break;
      case 'nerve': { const was = m.nerve; m.nerve = clamp(m.nerve + n, 0, nerveMax(S)); if (m.nerve !== was) out.push({ k: 'nerve', n: m.nerve - was }); break; }
      case 'nmax': m.nmax = (m.nmax || 0) + n; m.nerve = clamp(m.nerve + n, 0, nerveMax(S)); out.push({ k: 'nmax', n }); break;
      case 'name': { const was = m.name; m.name = Math.max(0, m.name + n); if (m.name !== was) out.push({ k: 'name', n: m.name - was }); break; }
      case 'attr': m.attr[it.id] += n; kit(S); m.nerve = Math.min(m.nerve, nerveMax(S)); out.push({ k: 'attr', id: it.id, n }); break;
      case 'card': m.deck.push(it.id); out.push({ k: 'card', id: it.id }); break;
      case 'cards': S.queue.push({ kind: 'cards', ids: cardChoices(S, it.pool), title: it.title || 'Choose one to keep' }); out.push({ k: 'cards', pool: it.pool }); break;
      case 'item': equip(S, it.id, out); break;
      case 'gear': { const id = gearChoice(S, it.tier, it.slot); if (id) equip(S, id, out); else { m.coin += 6; out.push({ k: 'coin', n: 6 }); } break; }
      case 'comp': if (m.comps.includes(it.id)) say(out, `${COMPS[it.id].name} is already with you.`); else if (m.comps.length >= compMax(S)) say(out, 'No more will follow you than your Presence can hold.'); else { m.comps.push(it.id); m.deck.push(COMPS[it.id].card); kit(S); out.push({ k: 'comp', id: it.id }); } break;
      case 'trait': addTrait(S, it.id, out); break;
      case 'wound': m.deck.push('wound'); out.push({ k: 'wound' }); break;
      case 'mend': { let k = 0; for (let i = m.deck.length - 1; i >= 0 && k < n; i--) if (m.deck[i] === 'wound') { m.deck.splice(i, 1); k++; } if (k) out.push({ k: 'mend', n: k }); else say(out, 'You have no Wound to mend.'); break; }
      case 'shed': S.queue.push({ kind: 'shed' }); out.push({ k: 'shed' }); break;
      case 'salve': m.salve += n; out.push({ k: 'salve', n }); break;
      case 'reveal': see(S, true); out.push({ k: 'reveal' }); break;
      case 'chase': S.hunter.c += n; out.push({ k: 'chase', n }); break;
      case 'toss': if (rand(S) < .5) { say(out, 'It falls your way.'); apply(S, it.win, out, cause); } else { say(out, 'It falls badly.'); apply(S, it.lose, out, cause); } break;
      case 'fight': S.queue.unshift({ kind: 'fight', foe: it.foe, lvl: fn(it.lvl, S) || 0, ctx: it.ctx || null, win: it.win || [], title: it.title }); break;
      case 'amb': stepDone(S, out); break; } }
  return out; }
function die(S, cause) { if (S.over) return; S.over = { turn: S.turn, cause, name: S.me.name, roads: S.stats.roads, far: S.stats.far, fights: S.stats.fights, ambs: S.ambDone.slice(), hunters: S.hunter.slain }; S.modal = null; S.queue = []; S.venture = null; S.fight = null; S.log.push({ w: S.turn, t: cause }); }
// why a choice is closed to you, or null
function lack(S, need) { if (!need) return null; const m = S.me;
  if (need.foul && has(S, 'oathbound')) return 'Your oath forbids it.';
  if (need.attr && m.attr[need.attr[0]] < need.attr[1]) return `Needs ${ATTRS[need.attr[0]]} ${need.attr[1]}.`;
  if (need.coin && m.coin < need.coin) return `Needs ${need.coin} coin.`;
  if (need.name && m.name < need.name) return `Needs Name ${need.name}.`;
  if (need.room && m.comps.length >= compMax(S)) return `No more will follow you: your Presence holds ${plural(compMax(S), 'follower')}.`;
  if (need.comp && m.comps.includes(need.comp)) return `${COMPS[need.comp].name} is already with you.`;
  if (need.salve && m.salve < need.salve) return 'Needs a pot of salve.';
  if (need.wound && !wounds(S)) return 'You have no Wound.';
  return null; }

// ---- encounters. Every outcome is stated before you choose. foul: what the Oathbound will not do.
const pay = n => ({ k: 'coin', n: -n });
const MEET = {
  quarrel: { name: 'The reeve’s quarrel', text: 'Two men, one boundary stone, and a reeve who wants it settled by somebody who is leaving.', hint: 'A judgement to give, or to sell.',
    options: [{ label: 'Judge it fairly', need: { attr: ['presence', 3] }, fx: [{ k: 'name', n: 2 }, { k: 'coin', n: 4 }] }, { label: 'Judge it for whoever pays', need: { foul: 1 }, fx: [{ k: 'coin', n: 10 }, { k: 'name', n: -1 }] },
      { label: 'Move the stone at night and let them guess', need: { attr: ['finesse', 3], foul: 1 }, fx: [{ k: 'coin', n: 7 }] }, { label: 'Sleep through it', fx: [{ k: 'body', n: 4 }] }] },
  foundling: { name: 'A child at the well', who: 'foundling', text: 'Nobody’s, the village says, a little too quickly.', hint: 'Someone who might follow you.',
    options: [{ label: 'Take her with you', need: { room: 1, comp: 'foundling' }, fx: [{ k: 'comp', id: 'foundling' }] }, { label: 'Leave coin for her keep', need: { coin: 5 }, fx: [pay(5), { k: 'name', n: 2 }] }, { label: 'Ask what she has seen on the road', fx: [{ k: 'reveal' }, { k: 'body', n: 2 }] }] },
  fever: { name: 'A fever in the lower houses', who: 'leech', text: 'Somebody has to carry water and close eyes.', hint: 'Name to be won, at a price.',
    options: [{ label: 'Tend them, and do not catch it', need: { attr: ['will', 3] }, fx: [{ k: 'name', n: 3 }] }, { label: 'Tend them anyway', fx: [{ k: 'body', n: -5 }, { k: 'name', n: 3 }] },
      { label: 'Sell them remedies', need: { attr: ['wits', 3], foul: 1 }, fx: [{ k: 'coin', n: 10 }] }, { label: 'Keep well away', fx: [{ k: 'body', n: 3 }] }] },
  hound: { name: 'A hound in a snare', text: 'Somebody’s good dog, once. He has been here a day or two.', hint: 'Someone who might follow you.',
    options: [{ label: 'Free him carefully', need: { attr: ['finesse', 2], room: 1, comp: 'hound' }, fx: [{ k: 'comp', id: 'hound' }] }, { label: 'Free him anyhow', need: { room: 1, comp: 'hound' }, fx: [{ k: 'body', n: -3 }, { k: 'comp', id: 'hound' }] }, { label: 'Take the wire and leave the dog', need: { foul: 1 }, fx: [{ k: 'coin', n: 4 }] }, { label: 'Cut him loose and walk on', fx: [{ k: 'name', n: 1 }] }] },
  pedlar: { name: 'The pedlar', who: 'pedlar', text: 'Everything on his tray fell off a better tray.', hint: 'Things for sale, and a tray worth robbing.',
    options: [{ label: 'Buy the wrapped thing', need: { coin: 9 }, fx: S => [pay(9), { k: 'gear', tier: Math.min(2, tierOf(S) + 1) }] }, { label: 'Buy two pots of salve', need: { coin: 5 }, fx: [pay(5), { k: 'salve', n: 2 }] },
      { label: 'Rob him', need: { foul: 1 }, fx: [{ k: 'coin', n: 11 }, { k: 'trait', id: 'marked' }] }, { label: 'Hear his news of the road', fx: [{ k: 'reveal' }] }] },
  sergeant: { name: 'A recruiting sergeant', text: 'He has a drum, a purse, and a short list of promises.', hint: 'A blade for hire.',
    options: [{ label: 'Hire one of his men', need: { coin: 8, room: 1, comp: 'hired' }, fx: [pay(8), { k: 'comp', id: 'hired' }] }, { label: 'Drink on his coin', fx: [{ k: 'body', n: 4 }, { k: 'nerve', n: 1 }] },
      { label: 'Take the shilling and run', need: { attr: ['finesse', 3], foul: 1 }, fx: [{ k: 'coin', n: 9 }, { k: 'chase', n: 1 }] }] },
  gallows: { name: 'A hanging', art: 'gallows', text: 'The crowd came early for a good place.', hint: 'A crowd, and what a crowd is good for.',
    options: [{ label: 'Speak for the man', need: { attr: ['presence', 4] }, fx: [{ k: 'name', n: 4 }] }, { label: 'Work the crowd’s purses', need: { attr: ['finesse', 3], foul: 1 }, fx: [{ k: 'coin', n: 10 }] }, { label: 'Watch, and remember it', fx: [{ k: 'nerve', n: 2 }] }] },
  deserter: { name: 'A deserter in the stocks', text: 'He ran from something. He would like to tell you what, in exchange for nearly anything.', hint: 'A man with nothing left to lose.',
    options: [{ label: 'Buy him out', need: { coin: 5, room: 1, comp: 'hired' }, fx: [pay(5), { k: 'comp', id: 'hired' }] }, { label: 'Take his boots', need: { foul: 1 }, fx: [{ k: 'item', id: 'boots' }] }, { label: 'Ask what he ran from', fx: [{ k: 'reveal' }, { k: 'nerve', n: 1 }] }] },
  castellan: { name: 'The castellan’s table', who: 'clerk', text: 'He feeds anyone who can tell him what is coming down the road.', hint: 'A lord’s ear, if you have a name.',
    options: [{ label: 'Tell him what you have seen', need: { name: 4 }, fx: [{ k: 'coin', n: 9 }, { k: 'name', n: 1 }] }, { label: 'Pay his steward to teach you the hall', need: { coin: 7 }, fx: [pay(7), { k: 'attr', id: 'presence', n: 1 }] }, { label: 'Eat, and say nothing', fx: [{ k: 'body', n: 7 }] }] },
  abbot: { name: 'The abbot’s bargain', who: 'abbot', text: 'Faith is short this year. He will take coin, or a confession, and count either.', hint: 'A blessing, for a price.',
    options: [{ label: 'Give coin for a blessing', need: { coin: 10 }, fx: [pay(10), { k: 'nmax', n: 1 }] }, { label: 'Confess, and put something down for good', fx: [{ k: 'shed' }, { k: 'name', n: -1 }] }, { label: 'Help yourself from the plate', need: { foul: 1 }, fx: [{ k: 'coin', n: 12 }, { k: 'trait', id: 'marked' }] }] },
  hermit: { name: 'The hermit of the stones', who: 'pilgrim', text: 'He has sat here since before the barrow was robbed the first time.', hint: 'Someone who might follow you, or teach you.',
    options: [{ label: 'Sit the night out with him', fx: [{ k: 'body', n: -3 }, { k: 'attr', id: 'will', n: 1 }] }, { label: 'Ask him to walk with you', need: { attr: ['presence', 3], room: 1, comp: 'pilgrim' }, fx: [{ k: 'comp', id: 'pilgrim' }] }, { label: 'Ask what lies ahead', fx: [{ k: 'reveal' }, { k: 'salve', n: 1 }] }] },
  altar: { name: 'An old altar', art: 'fire', text: 'Older than the barrow. Somebody still leaves things on it.', hint: 'Something that takes, and gives.',
    options: [{ label: 'Give blood', fx: [{ k: 'body', n: -5 }, { k: 'nmax', n: 1 }] }, { label: 'Give silver, and put something down for good', need: { coin: 8 }, fx: [pay(8), { k: 'shed' }] }, { label: 'Take what was left on it', need: { foul: 1 }, fx: S => [{ k: 'gear', tier: Math.min(2, tierOf(S) + 1) }, { k: 'trait', id: 'touched' }] }, { label: 'Leave it be', fx: [{ k: 'nerve', n: 1 }] }] },
  herbs: { name: 'What grows in the shade', text: 'Half of it heals. The other half looks the same.', hint: 'Salve, if you know your plants.',
    options: [{ label: 'Gather with a knowing eye', need: { attr: ['wits', 3] }, fx: [{ k: 'salve', n: 3 }] }, { label: 'Gather what looks wholesome', fx: [{ k: 'salve', n: 1 }] }, { label: 'Eat well for once', fx: [{ k: 'body', n: 7 }] }] },
  charcoal: { name: 'The charcoal-burners’ camp', text: 'They ask no questions, which is a kind of manners.', hint: 'Shelter, and people who know the forest.',
    options: [{ label: 'Sleep by the kiln', fx: [{ k: 'body', n: 8 }] }, { label: 'Buy a knife off them', need: { coin: 5 }, fx: [pay(5), { k: 'item', id: 'dirk' }] }, { label: 'Have them walk your trail out', fx: [{ k: 'chase', n: -2 }] }] },
  wager: { name: 'A stranger’s wager', who: 'clerk', text: 'Odds or evens, he says, on anything you like.', hint: 'An even chance, or a sharp eye.',
    options: [{ label: 'Stake six coin', need: { coin: 6 }, fx: [{ k: 'toss', win: [{ k: 'coin', n: 9 }], lose: [{ k: 'coin', n: -6 }] }] }, { label: 'Stake blood', fx: [{ k: 'toss', win: [{ k: 'nmax', n: 1 }], lose: [{ k: 'body', n: -6 }] }] }, { label: 'Watch his hands instead', need: { attr: ['wits', 3] }, fx: [{ k: 'coin', n: 6 }] }, { label: 'Decline', fx: [{ k: 'nerve', n: 1 }] }] },
  pilgrim: { name: 'A wounded pilgrim', who: 'pilgrim', text: 'He was going somewhere holy. He has stopped caring which way it was.', hint: 'Mercy, theft, or company.',
    options: [{ label: 'Bind him with your salve', need: { salve: 1 }, fx: [{ k: 'salve', n: -1 }, { k: 'name', n: 3 }] }, { label: 'Carry him to shelter', fx: [{ k: 'body', n: -3 }, { k: 'name', n: 2 }, { k: 'coin', n: 3 }] },
      { label: 'Take his purse', need: { foul: 1 }, fx: [{ k: 'coin', n: 8 }, { k: 'name', n: -2 }] }, { label: 'Ask him to walk with you', need: { attr: ['presence', 3], room: 1, comp: 'pilgrim' }, fx: [{ k: 'comp', id: 'pilgrim' }] }, { label: 'Walk on', fx: [] }] },
  toll: { name: 'The toll', text: 'A chain across the road, and a man who believes in it.', hint: 'A box of coin, and a man who watches the road.',
    options: [{ label: 'Pay, and ask what he has seen pass', need: { coin: 3 }, fx: [pay(3), { k: 'reveal' }, { k: 'chase', n: -1 }] }, { label: 'Talk him round', need: { attr: ['presence', 3] }, fx: [{ k: 'reveal' }, { k: 'name', n: 1 }] }, { label: 'Break the chain and take the box', need: { attr: ['might', 4], foul: 1 }, fx: [{ k: 'coin', n: 12 }, { k: 'name', n: -1 }] }, { label: 'Wait, and go through behind a cart', fx: [{ k: 'body', n: 2 }] }] },
  feast: { name: 'A wedding feast', text: 'Nobody asks who you are until the second cask.', hint: 'Food, and a chance to be noticed.',
    options: [{ label: 'Eat until it hurts', fx: [{ k: 'body', n: 9 }] }, { label: 'Wrestle the smith', need: { attr: ['might', 3] }, fx: [{ k: 'name', n: 2 }, { k: 'body', n: 3 }] }, { label: 'Tell them a tale worth coin', need: { attr: ['wits', 3] }, fx: [{ k: 'coin', n: 6 }, { k: 'name', n: 1 }] }] },
};

// ---- what a place can offer. kind decides how it is settled: fight, venture, meet (an encounter), shop, train, rest.
// stay: it is not used up when chosen. cost is paid when you choose it.
const spoil = (coin, pool, more) => S => [{ k: 'coin', n: coin + level(S) }, { k: 'cards', pool }].concat(more || []);
const OPTS = {
  rest_reeve:  { kind: 'rest', name: 'Lie up at the reeve’s', text: 'Straw, a roof, and his opinions.', stay: 1, choices: [{ label: 'Sleep', fx: [{ k: 'body', n: 10 }] }, { label: 'Have the Wound seen to', need: { wound: 1 }, fx: [{ k: 'mend', n: 1 }, { k: 'body', n: 4 }] }] },
  rest_inn:    { kind: 'rest', name: 'A bed at the inn', text: 'Clean enough, if you do not look.', cost: 3, stay: 1, choices: [{ label: 'Sleep', fx: [{ k: 'body', n: 13 }] }, { label: 'Have the Wound seen to', need: { wound: 1 }, fx: [{ k: 'mend', n: 1 }, { k: 'body', n: 6 }] }] },
  rest_cot:    { kind: 'rest', name: 'A cot in the barracks', text: 'Nobody sleeps well here, but everybody sleeps.', stay: 1, fx: [{ k: 'body', n: 8 }, { k: 'nerve', n: 1 }] },
  rest_camp:   { kind: 'rest', name: 'Make camp', text: 'A fire, your back to something solid.', stay: 1, fx: [{ k: 'body', n: 6 }] },
  train_soldier: { kind: 'train', name: 'The old soldier by the forge', text: 'He knows three things about killing and will sell you one.', cost: 4, fx: [{ k: 'cards', pool: 'train' }] },
  train_master:  { kind: 'train', name: 'The fencing-master', text: 'He charges by the lesson, and the lessons hurt.', cost: 10, fx: [{ k: 'cards', pool: 'fine' }] },
  train_drill:   { kind: 'train', name: 'Drill with the garrison', text: 'Shield, spear, and a sergeant with a low opinion of you.', choices: [{ label: 'The spear line', fx: [{ k: 'attr', id: 'might', n: 1 }] }, { label: 'The sword ring', fx: [{ k: 'attr', id: 'finesse', n: 1 }] }] },
  train_script:  { kind: 'train', name: 'The scriptorium', text: 'They let you read for a donation, and judge what you choose.', cost: 6, choices: [{ label: 'Read', fx: [{ k: 'attr', id: 'wits', n: 1 }] }, { label: 'Unlearn a bad habit', fx: [{ k: 'shed' }] }] },
  train_vigil:   { kind: 'train', name: 'Keep the long vigil', text: 'A cold floor, a long night, and nothing to look at but yourself.', fx: [{ k: 'body', n: -3 }, { k: 'attr', id: 'will', n: 1 }] },
  train_shelf:   { kind: 'train', name: 'The forbidden shelf', text: 'Chained, which tells you where to look.', need: { attr: ['wits', 3] }, fx: [{ k: 'cards', pool: 'curses' }] },
  train_timber:  { kind: 'train', name: 'Cut and haul with the wood-wards', text: 'It will not make you clever.', fx: [{ k: 'max', n: 2 }, { k: 'coin', n: 3 }] },
  fight_poacher: { kind: 'fight', name: 'The poacher in the lord’s wood', text: 'There is a price on him, and he knows it.', foe: 'poacher', adj: 0, win: spoil(5, 'spoils') },
  fight_footpad: { kind: 'fight', name: 'Men who work the path', text: 'They have been taking from travellers. Travellers pay to have it stopped.', foe: 'footpad', adj: 1, win: spoil(4, 'spoils') },
  fight_ring:    { kind: 'fight', name: 'The prize ring', text: 'A stake against a purse. The champion is better every time you hear of him.', cost: 4, foe: 'champion', adj: 0, win: spoil(12, 'train', [{ k: 'name', n: 2 }]) },
  fight_bounty:  { kind: 'fight', name: 'The castellan’s bounty', text: 'Reavers on the river road. He pays by the band.', foe: 'reavers', adj: -1, win: spoil(12, 'fine', [{ k: 'name', n: 3 }]) },
  fight_wight:   { kind: 'fight', name: 'What walks the barrow', text: 'It was a king once. Kings are buried with things.', foe: 'wight', adj: 0, win: spoil(7, 'rare', [{ k: 'name', n: 2 }]) },
  ven_barrow:  { kind: 'venture', venture: 'barrow' }, ven_hunt: { kind: 'venture', venture: 'hunt' }, ven_crypt: { kind: 'venture', venture: 'crypt' }, ven_smuggle: { kind: 'venture', venture: 'smuggle' }, ven_tables: { kind: 'venture', venture: 'tables' },
  shop_market:  { kind: 'shop', name: 'The market', text: 'Better goods than the road, at worse prices.', wares: S => [0, 0, 0].map(() => ['gear', tierOf(S) + (rand(S) < .3 ? 1 : 0)]).concat([['salve', 4]]) },
  shop_armoury: { kind: 'shop', name: 'The armoury', text: 'The quartermaster sells what the dead no longer need.', wares: S => [['gear', tierOf(S) + (rand(S) < .4 ? 1 : 0), 'hand'], ['gear', tierOf(S), 'off'], ['gear', tierOf(S) + (rand(S) < .4 ? 1 : 0), 'body']] },
  shop_ferry:   { kind: 'shop', name: 'The ferryman’s goods', text: 'Things left behind by people who crossed in a hurry.', wares: S => [['gear', tierOf(S), 'feet'], ['gear', tierOf(S) + (rand(S) < .5 ? 1 : 0), 'pack'], ['gear', tierOf(S), 'charm'], ['salve', 4]] },
  shop_leech:   { kind: 'shop', name: 'The leech', who: 'leech', text: 'He bleeds you for what ails you, and then for his fee.', wares: () => [['heal', 5, 12], ['mend', 6], ['shed', 9]] },
  shop_infirm:  { kind: 'shop', name: 'The infirmary', text: 'The brothers heal anyone. Donations are noticed.', wares: () => [['heal', 4, 14], ['mend', 5], ['salve', 3]] },
  lielow: { kind: 'rest', name: 'Lie low', text: 'There is nothing more for you here.', stay: 1, filler: 1, fx: [{ k: 'body', n: 4 }] },
  ask:    { kind: 'meet', name: 'Ask about the road ahead', text: 'Somebody always knows somebody who went that way.', stay: 1, filler: 1, fx: [{ k: 'reveal' }] },
  odd:    { kind: 'work', name: 'Odd work', text: 'Carrying, digging, holding things for people.', stay: 1, filler: 1, fx: [{ k: 'coin', n: 3 }] },
};
for (const id in MEET) OPTS['ev_' + id] = { kind: 'meet', meet: id, name: MEET[id].name, text: MEET[id].text };
for (const id in VENTURES) Object.assign(OPTS['ven_' + id], { name: VENTURES[id].name, text: VENTURES[id].line, cost: VENTURES[id].stake || 0 });
// what each kind of place holds: the first is always there, and five more are drawn from the rest
const HOLDS = {
  hamlet:   ['rest_reeve', 'ev_quarrel', 'ev_foundling', 'ev_fever', 'ev_hound', 'ev_feast', 'fight_poacher', 'train_soldier'],
  town:     ['shop_market', 'rest_inn', 'train_master', 'fight_ring', 'ven_tables', 'ev_pedlar', 'ev_sergeant', 'ev_gallows', 'shop_leech'],
  keep:     ['rest_cot', 'train_drill', 'fight_bounty', 'shop_armoury', 'ev_castellan', 'ev_deserter', 'ev_sergeant'],
  abbey:    ['shop_infirm', 'train_script', 'train_vigil', 'ven_crypt', 'ev_abbot', 'train_shelf'],
  ruin:     ['ven_barrow', 'rest_camp', 'fight_wight', 'ev_hermit', 'ev_altar'],
  wild:     ['ven_hunt', 'rest_camp', 'fight_poacher', 'fight_footpad', 'ev_herbs', 'ev_hound', 'ev_charcoal', 'train_timber'],
  crossing: ['rest_inn', 'ven_smuggle', 'ev_toll', 'ev_wager', 'ev_pilgrim', 'fight_footpad', 'shop_ferry'],
};

// ---- ambitions: what you have chosen to want. Each step shows itself as an option when you stand in the right kind of place.
const AMBS = {
  crown: { name: 'The Barrow-King’s Crown', line: 'Somebody buried it. Somebody can dig it up.', reward: 'A crown to wear or to sell, and a name either way.',
    steps: [{ text: 'Learn where it lies, at an abbey', at: ['abbey'], opt: { kind: 'meet', name: 'Search the chronicles for the Barrow-King', text: 'A week among mouse-eaten rolls, for one line about a grave.', fx: [{ k: 'reveal' }, { k: 'amb' }] } },
      { text: 'Dig it out of a barrow', at: ['ruin'], opt: { kind: 'venture', venture: 'barrow', name: 'Dig for the Barrow-King’s crown', text: 'It is in there, among everything else that is in there.', extra: { label: 'The Barrow-King’s crown', fx: [{ k: 'amb' }], amb: true } } },
      { text: 'Carry it to a keep', at: ['keep'], opt: { kind: 'meet', name: 'Lay the crown before the castellan', text: 'He wants it more than he is able to hide.', choices: [{ label: 'Sell it to him', fx: [{ k: 'coin', n: 40 }, { k: 'name', n: 5 }, { k: 'amb' }] }, { label: 'Let him see it on your head', fx: [{ k: 'item', id: 'crown' }, { k: 'name', n: 7 }, { k: 'amb' }] }] } }] },
  ring: { name: 'A Name in the Ring', line: 'Be the one they tell the story about.', reward: 'Name, and a rare thing learned.',
    steps: [{ text: 'Win in a town’s prize ring', at: ['town'], opt: { kind: 'fight', name: 'Call out the champion', text: 'No stake. The crowd will pay to see it.', foe: 'champion', adj: 1, win: S => [{ k: 'coin', n: 10 }, { k: 'name', n: 2 }, { k: 'cards', pool: 'train' }, { k: 'amb' }] } },
      { text: 'Break a reaver band for a keep', at: ['keep'], opt: { kind: 'fight', name: 'Ride out against the reavers', text: 'The castellan lends you a horse and no men.', foe: 'reavers', adj: 0, win: S => [{ k: 'coin', n: 12 }, { k: 'name', n: 3 }, { k: 'cards', pool: 'fine' }, { k: 'amb' }] } },
      { text: 'Bring down the one who follows you', check: S => S.hunter.slain > S.amb.mark, done: [{ k: 'name', n: 6 }, { k: 'cards', pool: 'rare' }] }] },
  roof: { name: 'A Roof of Your Own', line: 'Stop being somebody who is only passing through.', reward: 'A holding that pays you every turn.',
    steps: [{ text: 'Clear the empty tollhouse at a crossing', at: ['crossing'], opt: { kind: 'fight', name: 'Clear the tollhouse', text: 'Empty, the clerk’s roll says. The men inside disagree.', foe: 'reavers', adj: -1, win: S => [{ k: 'coin', n: 6 }, { k: 'cards', pool: 'train' }, { k: 'amb' }] } },
      { text: 'Pay 24 coin for the deed, at a town or a keep', at: ['town', 'keep'], opt: { kind: 'meet', name: 'Buy the deed to the tollhouse', text: 'A clerk, a seal, and a fee for each.', cost: 24, fx: [{ k: 'trait', id: 'landed' }, { k: 'name', n: 5 }, { k: 'amb' }] } }] },
  craft: { name: 'The Old Craft', line: 'There are older answers than steel.', reward: 'A rare curse, sharper wits, and a pact that binds.',
    steps: [{ text: 'Read what is chained up, at an abbey', at: ['abbey'], opt: { kind: 'train', name: 'Read the chained book', text: 'They would burn it if they dared open it.', fx: [{ k: 'card', id: 'hex' }, { k: 'attr', id: 'wits', n: 1 }, { k: 'amb' }] } },
      { text: 'Gather nightshade in the wild', at: ['wild'], opt: { kind: 'meet', name: 'Gather nightshade by dark', text: 'It must be cut at night, and not by anyone easily frightened.', fx: [{ k: 'body', n: -3 }, { k: 'salve', n: 1 }, { k: 'amb' }] } },
      { text: 'Make the pact at a barrow', at: ['ruin'], opt: { kind: 'meet', name: 'Make the pact', text: 'It listens. It was always listening.', fx: [{ k: 'body', n: -5 }, { k: 'card', id: 'blight' }, { k: 'trait', id: 'pactbound' }, { k: 'name', n: 5 }, { k: 'amb' }] } }] },
  oath: { name: 'Sworn Again', line: 'A sword is worth more with a lord behind it.', reward: 'A lord’s arms, and his name beside yours.',
    steps: [{ text: 'Win a hearing at a keep', at: ['keep'], opt: { kind: 'meet', name: 'Ask for a hearing', text: 'The castellan hears petitioners between courses.', choices: [{ label: 'Stand on your name', need: { name: 3 }, fx: [{ k: 'amb' }] }, { label: 'Stand on your bearing', need: { attr: ['presence', 3] }, fx: [{ k: 'amb' }] }, { label: 'Stand on the steward’s palm', need: { coin: 9 }, fx: [pay(9), { k: 'amb' }] }] } },
      { text: 'Carry his writ to an abbey or a town', at: ['abbey', 'town'], opt: { kind: 'meet', name: 'Deliver the castellan’s writ', text: 'It is sealed. It is not addressed to anyone who will be glad of it.', fx: [{ k: 'coin', n: 8 }, { k: 'name', n: 1 }, { k: 'amb' }] } },
      { text: 'Return to a keep and swear', at: ['keep'], opt: { kind: 'meet', name: 'Swear the oath', text: 'The words are short. They are meant to be hard to take back.', fx: S => [{ k: 'attr', id: 'might', n: 1 }, { k: 'gear', tier: 2, slot: S.me.gear.hand && ITEMS[S.me.gear.hand].tier === 2 ? 'body' : 'hand' }, { k: 'name', n: 5 }, { k: 'amb' }] } }] },
  far: { name: 'See What Is Left', line: 'Somebody should know how far it goes.', reward: 'Name, and what the road taught you.', again: 1,
    steps: [{ text: S => `Stand ${S.amb.mark + 5} roads from where you began (you have been ${S.stats.far})`, check: S => S.stats.far >= S.amb.mark + 5, done: [{ k: 'name', n: 5 }, { k: 'max', n: 2 }, { k: 'cards', pool: 'fine' }] }] },
  purse: { name: 'A Heavy Purse', line: 'Enough to stop counting.', reward: 'Name, and steadier hands.', again: 1,
    steps: [{ text: S => `Hold ${40 + 15 * S.amb.mark} coin at once`, check: S => S.me.coin >= 40 + 15 * S.amb.mark, done: [{ k: 'name', n: 5 }, { k: 'nmax', n: 1 }] }] },
};
const ambMark = (S, id) => id === 'ring' ? S.hunter.slain : id === 'far' ? S.stats.far : id === 'purse' ? S.ambDone.filter(a => a === 'purse').length : 0;
function ambChoices(S) { const fresh = Object.keys(AMBS).filter(id => !AMBS[id].again && !S.ambDone.includes(id)), again = Object.keys(AMBS).filter(id => AMBS[id].again), out = shuffle(S, fresh.slice()).slice(0, 3);
  for (const id of shuffle(S, again.slice())) if (out.length < 3) out.push(id); return out; }
function stepNow(S) { return S.amb ? AMBS[S.amb.id].steps[S.amb.step] : null; }
function stepDone(S, out) { const A = AMBS[S.amb.id]; S.amb.step++; out.push({ k: 'step', text: S.amb.step >= A.steps.length ? `${A.name}: done.` : `${A.name}: a step nearer.` });
  if (S.amb.step >= A.steps.length) { S.ambDone.push(S.amb.id); S.log.push({ w: S.turn, t: `Ambition fulfilled: ${A.name}.` }); S.amb = null; S.queue.push({ kind: 'ambs', ids: ambChoices(S) }); } }

// ---- what the place offers this turn
function stock(S, n) { if (n.pool) return; const list = HOLDS[n.type], rest = shuffle(S, list.slice(1)).slice(0, 5); n.pool = [list[0]].concat(rest); n.wares = {};
  for (const id of n.pool) if (OPTS[id].kind === 'shop') { const had = [], out = [];
    for (const w of OPTS[id].wares(S)) { if (w[0] !== 'gear') { out.push(w[0] === 'heal' ? { t: 'heal', price: w[1], n: w[2] } : { t: w[0], price: w[1] }); continue; }
      const ids = Object.keys(ITEMS).filter(k => ITEMS[k].tier === Math.min(2, w[1]) && (!w[2] || ITEMS[k].slot === w[2]) && !had.includes(k)); if (ids.length) { const k = pick(S, ids); had.push(k); out.push({ t: 'item', id: k }); } }
    n.wares[id] = out; } }
function dealNew(S) { const n = here(S); stock(S, n); const st = stepNow(S), amb = st && st.at && st.at.includes(n.type), want = amb ? 2 : 3, live = n.pool.filter(id => !n.done[id]);
  const out = shuffle(S, live.slice()).slice(0, want); for (const f of ['lielow', 'ask', 'odd']) if (out.length < want) out.push(f);
  S.deal = (amb ? ['amb'] : []).concat(out); }
function defOf(S, id) { if (id !== 'amb') return OPTS[id]; const st = stepNow(S); return st && st.opt ? st.opt : null; }
// the three options as the page shows them
function offers(S) { const n = here(S), m = S.me; if (S.busy || !n.pool) return []; return S.deal.map((id, i) => { const D = defOf(S, id); if (!D) return null; const V = D.venture ? VENTURES[D.venture] : null, cost = price(S, D.cost != null ? D.cost : V && V.stake || 0);
    const o = { i, id, kind: D.kind, amb: id === 'amb', name: D.name || V.name, text: D.text || V.line, cost, stay: !!D.stay, filler: !!D.filler, who: D.who || (D.meet && MEET[D.meet].who) || null, art: D.meet ? MEET[D.meet].art || null : null };
    o.off = S.busy ? 'This turn is under way.' : lack(S, D.need) || (cost > m.coin ? `Needs ${cost} coin.` : null);
    if (D.kind === 'fight') { const lvl = level(S, D.adj); o.foe = { id: D.foe, lvl, body: FOES[D.foe].body(lvl) }; o.win = fn(D.win, S).filter(f => f.k !== 'amb'); }
    if (V) o.venture = ventureCard(S, D.venture, D.extra);
    if (D.kind === 'shop') o.wares = (n.wares[id] || []).map(w => wareView(S, w));
    const ch = D.choices || (D.meet && MEET[D.meet].options); if (ch) { o.choices = choiceList(S, ch).map(c => ({ label: c.label, off: c.off, fx: c.fx })); o.hint = D.meet ? MEET[D.meet].hint : null; }
    if (D.fx && !ch) { o.fx = fn(D.fx, S).filter(f => f.k !== 'amb'); o.off = o.off || fatal(S, o.fx); }
    return o; }).filter(Boolean); }
function ventureCard(S, id, extra) { const V = VENTURES[id], w = wardsFor(S, id), finds = V.finds(S, tierOf(S)).concat(extra ? [extra] : []);
  return { id, cards: finds.length + V.haz.reduce((n, h) => n + h[1], 0), finds: finds.length, haz: V.haz.map(([k, n]) => ({ k, n, name: hazName(V, k), fight: HAZ[k].fight || null, attr: HAZ[k].attr || null, wards: w[k] || 0 })), peeks: peeksFor(S), best: finds.filter(f => f.amb).map(f => f.label) }; }
function wareView(S, w) { const m = S.me, p = price(S, w.t === 'item' ? ITEMS[w.id].price : w.price);
  const off = w.sold ? 'Sold.' : p > m.coin ? `Needs ${p} coin.` : w.t === 'item' && m.gear[ITEMS[w.id].slot] === w.id ? 'You have one.' : w.t === 'mend' && !wounds(S) ? 'You have no Wound.' : w.t === 'heal' && m.body >= m.max ? 'You are whole.' : null;
  return Object.assign({}, w, { price: p, off }); }

// ---- the turn
function begin(S) { S.busy = true; S.note = null; }
function pickOpt(S, i) { if (S.busy || S.modal || S.fight || S.venture || S.over) return false; const id = S.deal[i], D = defOf(S, id), n = here(S); if (!D) return false; const o = offers(S).find(x => x.i === i); if (!o || o.off) return false;
  begin(S); if (o.cost) S.me.coin -= o.cost; if (id !== 'amb' && !D.stay) n.done[id] = 1; S.did = o.name; S.log.push({ w: S.turn, t: o.name + '.' });
  if (D.kind === 'fight') startFight(S, { foe: D.foe, lvl: level(S, D.adj), win: fn(D.win, S), title: o.name, stake: D.cost ? o.cost : 0 });
  else if (D.kind === 'venture') ventureStart(S, D.venture, D.extra);
  else if (D.kind === 'shop') S.modal = { kind: 'shop', id, title: o.name, text: o.text, who: o.who };
  else { const ch = D.choices || (D.meet && MEET[D.meet].options); if (ch) S.modal = { kind: 'meet', k: D.kind, title: o.name, text: o.text, who: o.who, art: o.art, src: D.meet ? ['meet', D.meet] : id === 'amb' ? ['amb'] : ['opt', id] }; else settle(S, o.name, fn(D.fx, S), o.text); }
  return advance(S); }
// the choices of an encounter, with why any is closed. A choice that would kill you outright is closed, and there is always a way to walk away.
const fatal = (S, fx) => fx.reduce((n, f) => n + (f.k === 'body' && f.n < 0 ? -f.n : 0), 0) >= S.me.body ? 'You would not live through it.' : null;
function choiceList(S, list) { const out = list.map(c => { const fx = fn(c.fx, S); return { label: c.label, off: lack(S, c.need) || fatal(S, fx), fx: fx.filter(f => f.k !== 'amb'), raw: c }; });
  if (out.every(c => c.off)) out.push({ label: 'Walk away', off: null, fx: [], raw: { fx: [] } }); return out; }
function choicesOf(S) { const X = S.modal; if (!X || X.kind !== 'meet') return []; const list = X.src[0] === 'meet' ? MEET[X.src[1]].options : X.src[0] === 'amb' ? stepNow(S).opt.choices : X.src[0] === 'hunter' ? [{ label: 'Stand and fight', fx: [] }] : X.src[0] === 'road' ? ROAD[X.src[1]].make(S).options : OPTS[X.src[1]].choices;
  return choiceList(S, list); }
function choose(S, i) { const X = S.modal; if (!X) return false;
  if (X.kind === 'ambs') { const id = X.ids[i]; if (!id) return false; S.amb = { id, step: 0, mark: 0 }; S.amb.mark = ambMark(S, id); S.modal = null; S.log.push({ w: S.turn, t: `You set your heart on: ${AMBS[id].name}.` }); dealNew(S); return advance(S); }
  if (X.kind !== 'meet') return false; const c = choicesOf(S)[i]; if (!c || c.off) return false; S.modal = null;
  if (X.src[0] === 'hunter') { startFight(S, { foe: S.hunter.id, lvl: S.hunter.lvl, ctx: 'hunter', title: FOES[S.hunter.id].name, win: [{ k: 'coin', n: 10 + 2 * S.hunter.lvl }, { k: 'name', n: 4 }, { k: 'cards', pool: 'rare' }] }); return advance(S); }
  settle(S, c.label, fn(c.raw.fx, S), null, X); return advance(S); }
// do the effects and show what came of it
function settle(S, title, fx, text, from) { const out = apply(S, fx, [], `Died: ${title.toLowerCase()}.`); if (S.over) return; if (!out.length && (!text || S.queue.some(q => q.kind === 'fight'))) return;
  S.queue.unshift({ kind: 'result', title, text: text || null, items: out, who: from && from.who || null, art: from && from.art || null }); }
function next(S) { const X = S.modal; if (!X || (X.kind !== 'result' && X.kind !== 'shop')) return false; S.modal = null; return advance(S); }
function buy(S, i) { const X = S.modal; if (!X || X.kind !== 'shop') return false; const n = here(S), w = n.wares[X.id][i]; if (!w) return false; const v = wareView(S, w); if (v.off) return false; const m = S.me, out = [];
  m.coin -= v.price;
  if (w.t === 'item') { equip(S, w.id, out); w.sold = 1; } else if (w.t === 'salve') m.salve++; else if (w.t === 'heal') m.body = Math.min(m.max, m.body + w.n); else if (w.t === 'mend') apply(S, [{ k: 'mend', n: 9 }], out); else if (w.t === 'shed') { S.shopBack = X; S.modal = { kind: 'shed' }; w.sold = 1; }
  X.said = out.filter(o => o.say).map(o => o.say).join(' '); return true; }
function takeCard(S, id) { const X = S.modal; if (!X || X.kind !== 'cards') return false; if (id != null) { if (!X.ids.includes(id)) return false; S.me.deck.push(id); S.log.push({ w: S.turn, t: `${CARDS[id].name} joins your deck.` }); } S.modal = null; return advance(S); }
function shed(S, i) { const X = S.modal; if (!X || X.kind !== 'shed') return false; const m = S.me; if (i != null) { const id = m.deck[i]; if (id == null) return false; m.deck.splice(i, 1); const c = Object.keys(COMPS).find(k => COMPS[k].card === id); if (c) { m.comps = m.comps.filter(x => x !== c); kit(S); } S.log.push({ w: S.turn, t: `${CARDS[id].name} is laid down for good.` }); }
  S.modal = S.shopBack || null; S.shopBack = null; return advance(S); }
function salve(S) { const m = S.me; if (S.fight || S.over || m.salve < 1 || m.body >= m.max) return false; m.salve--; m.body = Math.min(m.max, m.body + SALVE); return true; }

// what is waiting comes to the table one thing at a time; when nothing is left, the turn ends
function advance(S) { for (let guard = 0; guard < 50; guard++) { if (S.over || S.modal || S.fight || S.venture) return true;
    const q = S.queue.shift();
    if (q) { if (q.kind === 'fight') startFight(S, q); else if (q.kind === 'cards' && !q.ids.length) continue; else if (q.kind === 'shed' && !S.me.deck.length) continue; else S.modal = q; continue; }
    if (S.hold) { S.venture = S.hold; S.hold = null; return true; }
    if (S.busy) { endTurn(S); continue; } return true; } return true; }
function endTurn(S) { const m = S.me, H = S.hunter, n = here(S); S.busy = false; S.turn++; const notes = [];
  if (has(S, 'landed')) m.coin += 3;
  if (m.comps.includes('hired')) { if (m.coin >= 2) m.coin -= 2; else { m.comps = m.comps.filter(c => c !== 'hired'); const i = m.deck.indexOf('hired'); if (i >= 0) m.deck.splice(i, 1); kit(S); notes.push('The Hired Blade was not paid, and is gone.'); } }
  if (H.rest > 0) { H.rest--; if (!H.rest) { H.c = n.c - LEAD; notes.push(`${FOES[H.id].name} is on your road again, stronger.`); } } else if (S.turn % 3 !== 1) H.c++;
  const st = stepNow(S); if (st && st.check && st.check(S)) { const out = apply(S, st.done || [], []); S.queue.push({ kind: 'result', title: AMBS[S.amb.id].name, text: 'What you set your heart on, you have.', items: out }); stepDone(S, out); }
  if (!H.rest && H.c >= n.c) S.queue.push({ kind: 'meet', title: `${FOES[H.id].name} has found you`, text: FOES[H.id].line, who: H.id, src: ['hunter'], foe: { id: H.id, lvl: H.lvl } });
  for (const t of notes) S.log.push({ w: S.turn, t }); S.said = notes; dealNew(S); }

// ---- roads
function roads(S) { const M = S.map, n = here(S), H = S.hunter; const row = (id, dir) => { const b = M.nodes[id]; return { to: id, dir, name: b.name, type: b.type, known: b.known, seen: b.seen, off: S.busy ? 'This turn is under way.' : null, toward: dir === 'back' && !H.rest && H.c >= b.c - 1 }; };
  return n.out.map(id => row(id, 'on')).concat(n.back.map(id => row(id, 'back'))); }
const ROAD = [
  { p: 3, make: S => ({ title: 'Men on the road', text: 'They step out ahead of you, and one more behind.', who: 'footpad', foe: { id: 'footpad', lvl: level(S, 1) }, options: [{ label: 'Fight them', fx: () => [{ k: 'fight', foe: 'footpad', lvl: level(S, 1), win: spoil(4, 'spoils')(S) }] }, { label: 'Throw them your purse', need: { coin: 1 }, fx: () => [{ k: 'coin', n: -Math.max(1, Math.ceil(S.me.coin / 2)) }] }, { label: 'Slip past them', need: { attr: ['finesse', 3] }, fx: () => [{ k: 'nerve', n: 1 }] }] }) },
  { p: 2, make: S => ({ title: 'An arrow in the tree beside your head', text: 'A warning. Probably.', who: 'poacher', foe: { id: 'poacher', lvl: level(S) }, options: [{ label: 'Fight him', fx: () => [{ k: 'fight', foe: 'poacher', lvl: level(S), win: spoil(5, 'spoils')(S) }] }, { label: 'Leave your purse on the path', need: { coin: 1 }, fx: () => [{ k: 'coin', n: -Math.min(S.me.coin, 6) }] }, { label: 'Call out your name', need: { name: 6 }, fx: () => [{ k: 'name', n: 1 }] }] }) },
  { p: 2, make: () => ({ title: MEET.pilgrim.name, text: MEET.pilgrim.text, who: 'pilgrim', options: MEET.pilgrim.options }) },
  { p: 2, make: () => ({ title: MEET.pedlar.name, text: MEET.pedlar.text, who: 'pedlar', options: MEET.pedlar.options }) },
  { p: 1, make: () => ({ title: 'A dead man in the ditch', text: 'Not long dead, and not robbed yet.', art: 'road', options: [{ label: 'Bury him', fx: [{ k: 'name', n: 1 }, { k: 'nerve', n: 1 }] }, { label: 'Go through his pack', need: { foul: 1 }, fx: [{ k: 'coin', n: 6 }, { k: 'salve', n: 1 }] }, { label: 'Walk on', fx: [] }] }) },
];
function travel(S, to) { if (S.busy || S.modal || S.fight || S.venture || S.over) return false; const n = here(S), M = S.map; if (!n.out.includes(to) && !n.back.includes(to)) return false; const b = M.nodes[to];
  begin(S); S.at = to; S.stats.roads++; S.stats.far = Math.max(S.stats.far, b.c); reach(S); see(S, has(S, 'sight')); S.did = `The road to ${b.name}`; S.log.push({ w: S.turn, t: `The road to ${b.name}.` });
  if (rand(S) < .34) { let t = 0; for (const r of ROAD) t += r.p; let x = rand(S) * t, k = 0; for (let i = 0; i < ROAD.length; i++) { x -= ROAD[i].p; if (x < 0) { k = i; break; } } const E = ROAD[k].make(S); S.modal = { kind: 'meet', title: E.title, text: E.text, who: E.who || null, art: E.who ? null : E.art || 'road', src: ['road', k], foe: E.foe || null, road: true }; }
  return advance(S); }

// ---- fights
function startFight(S, q) { S.fctx = { win: q.win || [], ctx: q.ctx || null, title: q.title || FOES[q.foe].name, stake: q.stake || 0 }; Fight.begin(S, q.foe, q.lvl || 0); S.stats.fights++; }
function fightOver(S) { const G = S.fight, how = G.done, C = S.fctx, K = FOES[G.foe.id], m = S.me; if (!how) return;
  if (how === 'dead') { S.fight = null; return die(S, `Killed by ${K.name}.`); }
  S.fight = null; S.fctx = null; const out = [], text = (K.end && K.end[how]) || '';
  if (how === 'yield') { if (G.foe.id === 'champion') apply(S, [{ k: 'body', n: -Math.min(3, m.body - 1) }], out); else apply(S, [{ k: 'coin', n: -Math.ceil(m.coin / 2) }], out); if (C.ctx === 'venture') ventureBust(S, null, out); S.log.push({ w: S.turn, t: `You yielded to ${K.name}.` }); }
  else { if (how === 'broke') apply(S, [{ k: 'nerve', n: 1 }], out); apply(S, C.win, out); if (has(S, 'forhire')) apply(S, [{ k: 'coin', n: 4 }], out);
    if (m.body <= 5 && !has(S, 'scarred')) addTrait(S, 'scarred', out);
    if (C.ctx === 'hunter') { const H = S.hunter; H.slain++; H.rest = 7; H.lvl += 2; H.c = -99; }
    if (C.ctx === 'venture' && S.venture) { const V = S.venture; V.turned.push({ card: V.pending.card, how: 'fight' }); V.pending = null; if (!V.deck.length) ventureLeave(S); }
    S.log.push({ w: S.turn, t: text }); }
  S.queue.unshift({ kind: 'result', title: how === 'yield' ? 'You yield' : C.title, text, items: out, who: G.foe.id }); if (S.venture) { S.hold = S.venture; S.venture = null; } advance(S); }
function card(S, uid) { if (!S.fight) return false; const ok = Fight.play(S, uid); if (ok && S.fight.done) fightOver(S); return ok; }
function nerve(S) { return S.fight ? Fight.nerve(S) : false; }
function endRound(S) { if (!S.fight) return false; const ok = Fight.endRound(S); if (ok && S.fight.done) fightOver(S); return ok; }
function yieldFight(S) { if (!S.fight) return false; const ok = Fight.yieldNow(S); if (ok) fightOver(S); return ok; }

// ---- ventures
function ventureStart(S, id, extra) { const V = VENTURES[id], deck = []; for (const [k, n] of V.haz) for (let i = 0; i < n; i++) deck.push({ t: 'haz', k }); for (const f of V.finds(S, tierOf(S))) deck.push({ t: 'find', f }); if (extra) deck.push({ t: 'find', f: extra });
  shuffle(S, deck); S.venture = { id, deck, turned: [], pile: [], live: {}, wards: wardsFor(S, id), peeks: peeksFor(S), peeked: false, pending: null, done: null, n: deck.length }; S.stats.ventures++; }
// what the next card will be, in parts of a hundred
function ventureOdds(S) { const V = S.venture, o = { find: 0, ward: 0, warn: 0, bust: 0, fight: 0 }, n = V.deck.length; if (!n) return o; const w = Object.assign({}, V.wards);
  for (const c of V.deck) { if (c.t === 'find') o.find++; else if (HAZ[c.k].fight) o.fight++; else if (w[c.k] > 0) o.ward++; else if (!V.live[c.k]) o.warn++; else o.bust++; }
  for (const k in o) o[k] = Math.round(100 * o[k] / n); return o; }
function ventureLeft(S) { const V = S.venture, out = { finds: [], haz: {} }; for (const c of V.deck) { if (c.t === 'find') out.finds.push(c.f); else out.haz[c.k] = (out.haz[c.k] || 0) + 1; } return out; }
function ventureTurn(S) { const V = S.venture; if (!V || V.done || V.pending || !V.deck.length) return false; const c = V.deck.pop(); V.peeked = false;
  if (c.t === 'find') { V.pile.push(c.f); V.turned.push({ card: c, how: 'find' }); }
  else if (HAZ[c.k].fight) V.pending = { card: c, type: 'fight' };
  else if (V.wards[c.k] > 0) { V.wards[c.k]--; V.turned.push({ card: c, how: 'ward' }); }
  else if (!V.live[c.k]) { V.live[c.k] = 1; V.turned.push({ card: c, how: 'warn' }); }
  else if (S.me.nerve > 0 && !V.steeled) V.pending = { card: c, type: 'bust' };
  else ventureBust(S, c);
  if (!V.done && !V.pending && !V.deck.length) ventureLeave(S); return true; }
function ventureSteel(S) { const V = S.venture; if (!V || !V.pending || S.me.nerve < 1) return false; S.me.nerve--; if (V.pending.type === 'bust') V.steeled = true; V.turned.push({ card: V.pending.card, how: 'steel' }); V.pending = null; if (!V.deck.length) ventureLeave(S); return true; }
function ventureFace(S) { const V = S.venture; if (!V || !V.pending) return false; const c = V.pending.card; if (V.pending.type === 'bust') { V.pending = null; ventureBust(S, c); return true; }
  const foe = HAZ[c.k].fight; startFight(S, { foe, lvl: level(S), ctx: 'venture', title: HAZ[c.k].name, win: [{ k: 'coin', n: 4 + level(S) }] }); return true; }
function ventureBust(S, c, into) { const V = S.venture || S.hold; if (!V) return; const out = into || []; if (c) { V.turned.push({ card: c, how: 'bust' }); apply(S, HAZ[c.k].bust, out, `Died in the dark: ${VENTURES[V.id].name.toLowerCase()}.`); }
  V.done = { how: 'bust', kind: c ? c.k : null, lost: V.pile.slice(), items: out }; V.pile = []; V.pending = null; S.stats.busts++; }
function venturePeek(S) { const V = S.venture; if (!V || V.done || V.pending || V.peeked || V.peeks < 1 || !V.deck.length) return false; V.peeks--; V.peeked = true; return true; }
function ventureLeave(S) { const V = S.venture; if (!V || V.done || V.pending) return false; const out = []; for (const f of V.pile) apply(S, f.fx, out); V.done = { how: V.deck.length ? 'left' : 'clean', items: out, took: V.pile.slice() }; return true; }
function ventureClose(S) { const V = S.venture; if (!V || !V.done) return false; S.log.push({ w: S.turn, t: V.done.how === 'bust' ? 'It went badly, and you came out with nothing.' : `You came out with ${plural(V.done.took.length, 'find')}.` }); S.venture = null; return advance(S); }

// ---- a new life
function start(heroId, seed) { const H = HEROES[heroId];
  const S = { v: 1, seed: seed | 0, turn: 1, at: '0:1', busy: false, modal: null, queue: [], fight: null, fctx: null, venture: null, hold: null, deal: [], amb: null, ambDone: [], log: [], over: null, note: null, said: [], did: null, shopBack: null,
    map: { nodes: {}, cols: [], names: {} }, hunter: { id: H.hunter, c: -LEAD, lvl: 1, rest: 0, slain: 0 }, stats: { roads: 0, far: 0, fights: 0, ventures: 0, busts: 0 },
    me: { id: heroId, body: H.body, max: H.body, nerve: 0, nmax: 0, coin: H.coin, name: 0, salve: 1, attr: Object.assign({}, H.attr), deck: H.deck.slice(), gear: { hand: null, off: null, body: null, feet: null, charm: null, pack: null }, comps: [], traits: [H.trait], kit: { wards: {} } } };
  const n = make(S, 0, 1, 'hamlet'); S.map.cols.push([n.id]); reach(S); kit(S); S.me.nerve = nerveMax(S); see(S, has(S, 'sight')); S.log.push({ w: 1, t: `${H.name} sets out from ${n.name}.` });
  S.modal = { kind: 'ambs', ids: ambChoices(S) }; return S; }

// ---- what the page reads
function mapView(S) { const M = S.map, n = here(S), from = Math.max(0, n.c - 2), to = n.c + 3, nodes = [], edges = [];
  for (let c = from; c <= to && c < M.cols.length; c++) for (const id of M.cols[c]) { const a = M.nodes[id]; nodes.push({ id, c, r: a.r, type: a.known ? a.type : null, name: a.known ? a.name : null, here: id === S.at, seen: a.seen, near: n.out.includes(id) ? 'on' : n.back.includes(id) ? 'back' : null, spent: a.seen && a.pool && a.pool.every(o => a.done[o] || OPTS[o].stay) });
      if (c < to) for (const b of a.out) edges.push({ a: id, b, hot: id === S.at || b === S.at }); }
  const rows = []; for (let c = from; c <= to && c < M.cols.length; c++) rows.push({ c, has: [0, 1, 2].map(r => !!M.nodes[c + ':' + r]) });
  return { from, to, nodes, edges, rows, hunter: S.hunter.rest ? null : S.hunter.c }; }
function hunterView(S) { const H = S.hunter, K = FOES[H.id]; return { id: H.id, name: K.name, lvl: H.lvl, body: K.body(H.lvl), away: H.rest, behind: H.rest ? null : Math.max(0, here(S).c - H.c), slain: H.slain, lead: LEAD }; }
function ambView(S) { if (!S.amb) return null; const A = AMBS[S.amb.id]; return { id: S.amb.id, name: A.name, line: A.line, reward: A.reward, step: S.amb.step, steps: A.steps.map(s => ({ text: fn(s.text, S), at: s.at || null })) }; }
const table = S => S.modal;
// an ambition as it would read if you chose it now
function ambCard(S, id) { const A = AMBS[id], was = S.amb; S.amb = { id, step: 0, mark: ambMark(S, id) }; const v = { id, name: A.name, line: A.line, reward: A.reward, steps: A.steps.map(st => fn(st.text, S)) }; S.amb = was; return v; }
// the goods of the shop you are standing in
function wares(S) { const X = S.modal; return X && X.kind === 'shop' ? here(S).wares[X.id].map(w => wareView(S, w)) : []; }

const api = { ATTRS, SLOTS, HEROES, TRAITS, ITEMS, COMPS, TYPES, HAZ, VENTURES, MEET, OPTS, AMBS, LEAD, SALVE,
  start, here, level, tierOf, kit, nerveMax, compMax, title, wounds, price, offers, roads, mapView, hunterView, ambView, ambCard, wares, table, choicesOf, lack, wardsFor, peeksFor, hazName,
  pickOpt, travel, choose, next, buy, takeCard, shed, salve, card, nerve, endRound, yieldFight,
  ventureStart, ventureTurn, ventureSteel, ventureFace, venturePeek, ventureLeave, ventureClose, ventureOdds, ventureLeft };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.World = api;
})(typeof self !== 'undefined' ? self : this);
