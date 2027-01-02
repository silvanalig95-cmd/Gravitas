// Gravitas — the run: the character, what happens to it, and the map it is played on. Pure rules, no page.
// A run is played on one continent, roamed site by site (MAP.md, and “the run on the map” below): Run.use({ world, land }) hands it in. Without a world
// Run.newRun gives a character and no map: for single fights and for sheets laid by name (Run.fight, Run.open), as the simulator and the checks use them.
// Everything the page shows on top of the map is one thing at a time: S.modal. What follows it waits in S.queue. The whole of S is plain data, so it can be saved at any moment.
// A door holds one thing: an event with one of its options fixed when the door is dealt. What any option gives and costs can be read before it is taken: gives().
(function (root) {
'use strict';
const Fight = typeof module !== 'undefined' && module.exports ? require('./fight.js') : root.Fight;
const { rand, pick, shuffle } = Fight;
const Editions = typeof module !== 'undefined' && module.exports ? require('./editions.js') : root.Editions;   // EDITIONS (added line): the rare look of a card. It changes nothing about how a card plays

const ATTRS = { might: 'Might', finesse: 'Finesse', wits: 'Wits', will: 'Will', presence: 'Presence' };
const SLOTS = { hand: 'Hand', off: 'Off hand', body: 'Worn', feet: 'Feet', charm: 'Charm', pack: 'Pack' };   // the key `body` is the slot for what is worn; nothing to do with Health
const RARITY = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'];
const ODDS = { early: [70, 26, 4, 0, 0], mid: [56, 32, 9, 3, 0], late: [46, 34, 13, 6, 1] };
const D = { heroes: {}, pairs: {}, places: {}, events: [], terms: [], gear: {}, followers: {}, traits: {}, services: {}, schools: {}, prices: { card: [12, 20, 34, 60, 99] } };
function use(d) { for (const k in d) D[k] = d[k]; WORLDS.clear(); LANDDATA = null; }   // { world, land } too: with a world handed in, a new run is on the map (see “the run on the map”)
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ==== EXPANSION 3C begin (The Old Things; the rest stands near the end of this file) ====
const PARTNER = 3, DOOR = { steps: 6, two: 5 };
const pairOf = (S, id) => { const G = D.gear[id], P = G && G.pair && D.gear[G.pair]; return P ? { id: G.pair, name: P.name, worn: Object.values(S.me.gear).includes(G.pair) } : null; };   // the other piece of a pair, and whether you wear it
const pairsOf = S => Object.values(S.me.gear).map(id => D.gear[id]).filter(G => G && G.pair && G.id < G.pair && Object.values(S.me.gear).includes(G.pair));   // each pair you wear whole, once
// what lies behind the door for each step it stands open
function doorLeads(S) { const G = S.g, l = [];
  if (G) { const free = []; for (const s of G.steps.slice(G.at + 1)) { if (['camp', 'lord', 'hunt', 'rest'].includes(s.k)) break; free.push(s); } const what = s => ({ fight: 'a fight', elite: 'a stronger enemy', market: 'a market', stall: 'a keeper by the road', job: 'a job', doors: 'three doors', event: 'an event' }[s.k] || 'a step of the road');
    for (let n = 1; n <= DOOR.steps; n++) { const go = free.slice(0, n < DOOR.two ? 1 : 2), t = go.map(what).join(' and '); l.push(go.length ? { skip: go.length, text: `You skip ${t}`, say: `You come out farther along the road, and skip ${t}.` } : { skip: 0, text: 'You skip nothing', say: 'You come out where you were.' }); } return l; }
  const W = S.map && worldOf(S); if (!W || S.map.at == null) return l; const hop = within(W, S.map.at, DOOR.steps + 3), used = new Set(), here = [...hop].filter(([id, n]) => n > 1 && !S.map.done[id] && !FIGHTS.includes(W.sites[id].kind) && W.sites[id].kind !== 'crossing');
  for (let n = 1; n <= DOOR.steps; n++) { const far = here.filter(([id]) => !used.has(id)).map(([id, m]) => [id, m, Math.abs(m - n - 1)]), least = Math.min(...far.map(x => x[2])), can = far.filter(x => x[2] === least); if (!can.length) break;
    const [id, m] = can[Math.floor(rand(S) * can.length)], s = W.sites[id], w = (SITE_WORDS[s.sub] || SITE_WORDS[s.kind] || ['site'])[0], where = `${s.name || `${/^[aeiou]/.test(w) ? 'an' : 'a'} ${w}`}`; used.add(id);
    l.push({ to: id, kind: s.kind, sub: s.sub || null, moves: m, text: `${s.name ? `${s.name} (${w})` : where[0].toUpperCase() + where.slice(1)}, ${plural(m, 'move')} away`, say: `You come out at ${where}, ${plural(m, 'move')} away. No days pass.` }); }
  return l; }
function doorWords(S, F) { const L = (F.leads || [])[Math.min(F.through.steps, (F.leads || []).length) - 1]; return `You go through the door. ${L ? L.say + ' ' : ''}Nobody has won this fight, and it pays nothing.`; }
// ==== EXPANSION 3C end ====

// ---- the character ----
// what gear, followers and traits add, and the cards they bring: a bound card is in the deck while its source is carried
function refresh(S) { const m = S.me, k = {}, want = []; const add = o => { for (const x in o || {}) k[x] = (k[x] || 0) + o[x]; };
  const from = (src, G) => { if (!G) return; add(G.kit); for (const c of [].concat(G.card || [], G.cards || [])) want.push([src, c]); };
  for (const s in m.gear) from('gear:' + m.gear[s], D.gear[m.gear[s]]); for (const f of m.followers) from('follower:' + f, D.followers[f]); for (const t of m.traits) from('trait:' + t, D.traits[t]);
  coKit(S, add);   // what holds only under a condition (the company)
  for (const P of pairsOf(S)) from('pair:' + P.id, P.both);   // EXPANSION 3C (added line): what two pieces of the same dead person do together
  m.kit = k; m.deck = m.deck.filter(c => { if (!c.bound) return true; const i = want.findIndex(w => w[0] === c.bound && w[1] === c.id); if (i < 0) return false; want.splice(i, 1); return true; });
  for (const [src, id] of want) if (Fight.CARDS[id]) m.deck.push({ id, bound: src });
  m.nerveMax = Math.max(1, 2 + Math.floor((m.attr.will || 0) / 2) + (k.nerve || 0) + (m.nerve0 || 0)); m.nerve = Math.min(m.nerve, m.nerveMax); m.max = Math.max(1, m.max0 + (k.max || 0)); m.body = Math.min(m.body, m.max); }
const room = S => 1 + Math.floor((S.me.attr.presence || 0) / 2) + ((S.me.kit || {}).room || 0) - S.me.followers.length - (api.workAway ? api.workAway(S) : 0);   // THE WORK (added words): whoever is away keeps their place
const atHand = (S, f) => S.me.followers.includes(f) || S.me.deck.some(c => !c.bound && D.followers[f] && c.id === D.followers[f].card);   // THE PAIRS: the Huntsman's hound is a card of his deck, and no follower
const hasTrait = (S, t) => S.me.traits.includes(t);
const oathbound = S => S.me.traits.some(t => D.traits[t] && D.traits[t].oathbound);
const burdens = (S, id) => S.me.deck.filter(c => !c.bound && Fight.def(c).type === 'burden' && (!id || id === 'any' || c.id === id));
const mendable = (S, id) => burdens(S, id).filter(c => !c.errand);   // A Promise is a Burden that nothing lifts but its errand, kept or broken
const GEAR_PRICE = [12, 22, 40, 70, 99];
const gearPrice = id => D.gear[id].price || GEAR_PRICE[D.gear[id].tier] || 20;
const band = S => { const d = levelNow(S); return d < 3 ? 'early' : d < 7 ? 'mid' : 'late'; };   // how far a run has come, by the level of where you stand
const law = S => S.map ? landLaw(S) : {};   // the law of the land you stand in
const eventById = id => D.events.find(e => e.id === id) || null;
const levelNow = S => S.map ? siteLevel(S) : S.lvl || 0;   // how hard a fight is where you stand

// o.start: the site where the run begins, one of World.offers. Without it the run's seed chooses.
// A character may be given a personal name. It stands before what the character is: "Varo the Sergeant".
// Letters, spaces, hyphens and apostrophes, 16 signs at most; anything else is dropped, and a name neither begins nor ends with a hyphen.
function givenName(t) { return String(t == null ? '' : t).replace(/[^\p{L}\p{M}' \-]/gu, '').replace(/\s+/g, ' ').slice(0, 16).replace(/^[\s'\-]+|[\s\-]+$/g, ''); }
function fullName(given, what) { return given ? given + ' ' + what.charAt(0).toLowerCase() + what.slice(1) : what; }
// THE PAIRS: a character with a story of its own, or one of those that are made for a pair of schools and play in the Gauntlet only (design/characters)
const heroOf = id => (D.heroes || {})[id] || (D.pairs || {})[id] || null;
// What a character begins with: what is always its own (H.always), and beside it one more thing of its list (H.items). o.item: the id of the one the player chose, or 'any': the dice decide, apart from those of the run. Without it there is no second thing: so the tests and the simulator know what they have
function itemOf(H, seed, item) { const l = H.items || []; if (item === 'any' && l.length) { let h = Math.imul((seed | 0) ^ 0x5bd1e995, 0x2c1b3c6d) >>> 0; h = Math.imul(h ^ (h >>> 13), 0x297a2d39) >>> 0; return l[((h ^ (h >>> 16)) >>> 0) % l.length]; } return l.includes(item) ? item : null; }
function newRun(seed, hero, o) { const H = heroOf(hero); if (!H) throw new Error('No such character: ' + hero); const item = itemOf(H, seed, o && o.item), had = [H.always, item].filter(Boolean), own = k => H.always ? had.filter(i => D[k][i]) : H[k] || []; const given = givenName(o && o.given);
  const S = { v: 5, seed: seed | 0, phase: 'bare', modal: null, queue: [], pending: null, fight: null, ctx: null, seen: {}, met: {}, carry: {}, note: null, over: null,
    stats: { fights: 0, slain: 0, broke: 0, bosses: 0, coin: 0, cards: 0 },
    me: { hero, name: fullName(given, H.name), given: given || null, what: H.name, fig: H.fig || null, body: H.body, max: H.body, max0: H.body, nerve: 9, nerveMax: 2, nerve0: 0, coin: H.coin || 0, attr: Object.assign({ might: 0, finesse: 0, wits: 0, will: 0, presence: 0 }, H.attr), gear: {}, followers: own('followers').slice(), traits: own('traits').slice(), schools: (H.schools || []).slice(), deck: H.deck.map(id => ({ id })), kit: {} } };
  for (const g of own('gear')) if (D.gear[g]) S.me.gear[D.gear[g].slot] = g; if (item) S.begins = item;   // what was chosen at the start
  refresh(S); S.me.nerve = S.me.nerveMax; S.me.body = S.me.max; /* what you begin with may raise it */ return D.world ? setOut(S, o && o.start) : S; }   // with a world handed in, the run begins on the map
function die(S, cause) { if (S.over) return; const st = S.stats; S.over = { cause, stats: Object.assign({}, st), score: st.bosses * 15 + st.fights * 2 + Math.floor(st.coin / 10) }; if (S.map) Object.assign(S.over, tally(S)); S.phase = 'over'; S.modal = null; S.queue = []; S.pending = null; S.fight = null; delete S.after; }

// ---- what things cost and what is offered ----
function weighted(S, list, w) { let t = 0; for (const x of list) t += w(x); let r = rand(S) * t; for (const x of list) { r -= w(x); if (r < 0) return x; } return list[list.length - 1]; }
function drawN(S, list, n, w) { const out = [], left = list.slice(); while (out.length < n && left.length) { const x = weighted(S, left, w); out.push(x); left.splice(left.indexOf(x), 1); } return out; }
// A card of two schools (`schools`) is offered to who has one of the two open. With only one of them yours it comes seldom (HALF), and a card that does nothing without the other school comes only once your deck brings what it needs (ALSO.stands, draft.js). A token (a Recruit, a Pitfall) is made by other cards and never offered.
const bothOpen = (S, K) => K.schools.every(s => S.me.schools.includes(s));
const inSchool = (S, K, school) => K.token ? false : K.schools ? (bothOpen(S, K) || (K.schools.some(s => S.me.schools.includes(s)) && !!ALSO.stands && ALSO.stands(S, K.id))) && (!school || school === 'open' || school === 'any' || K.schools.includes(school)) : school === 'any' ? !['bound', 'burden', 'trophy', 'enemy'].includes(K.school) : school && school !== 'open' ? K.school === school : K.school === 'common' || S.me.schools.includes(K.school);
// `most` on a card: how many copies of it your deck may hold. A card you hold that many of is no longer offered, and a shop that still has one does not sell it to you.
const fullOf = (S, id) => { const K = Fight.CARDS[id]; return !!K && K.most != null && S.me.deck.filter(c => c.id === id).length >= K.most; };
// Oath and Foul undo each other: one Foul card played breaks every Oath card. Whichever of the two you have first, by a school of yours or by a card in your deck, keeps the other out of what you are offered.
const RIVAL = { oath: 'foul', foul: 'oath' }, holds = (S, t) => S.me.schools.includes(t) || S.me.deck.some(c => (Fight.def(c).traits || []).includes(t));
const undoes = (S, t) => !!RIVAL[t] && !holds(S, t) && holds(S, RIVAL[t]), clashes = (S, K) => (K.traits || []).some(t => undoes(S, t)), openSchools = S => Object.keys(D.schools).filter(id => !S.me.schools.includes(id) && !D.schools[id].closed && !undoes(S, id));
const PAIR = 3, HALF = .8;   // how often a card of two schools comes up, against a card of one: PAIR if both are yours (there are few of each pair, and most runs should see one), HALF if one of them is (there are many of those)
function drawCards(S, o) { return Editions.dress(S, drawPlain(S, o)); }
function drawPlain(S, o) { o = o || {}; if (S.g && ALSO.draw) { const l = ALSO.draw(S, o); if (l) return l; }   // the Gauntlet has a draft of its own (draft.js)
  const [lo, hi] = o.tier || [0, 2], C = Fight.CARDS, odds = ODDS[band(S)], lift = o.lift || 0;
  const ids = Object.keys(C).filter(id => { const K = C[id]; return K.type !== 'burden' && !K.bound && !K.enemy && K.tier >= lo && K.tier <= hi && inSchool(S, K, o.school) && !clashes(S, K) && (!o.type || K.type === o.type) && !(K.tier >= 3 && S.me.deck.some(c => c.id === id)) && !fullOf(S, id); });
  return drawN(S, ids, o.n || 3, id => Math.max(.5, odds[Math.min(4, C[id].tier + lift)] || 0) * (C[id].schools ? (bothOpen(S, C[id]) ? PAIR : HALF) : C[id].school === 'common' ? .6 : 1)).map(id => ({ id })); }
// EXPANSION 3B (added line): the cursed piece in a slot, which cannot be taken off. Nothing is offered for that slot, and `cursed: true` asks for cursed pieces only
const boundIn = (S, slot) => { const id = S.me.gear[slot]; return id && D.gear[id] && D.gear[id].cursed ? id : null; };
function drawGear(S, o) { o = o || {}; const [lo, hi] = o.tier || [0, 2], odds = ODDS[band(S)], worn = Object.values(S.me.gear);
  if (S.g) worn.push(...(D.mapOnly || []));   // gauntlet: gear that does something only on the map is not offered in a run without one
  const ids = Object.keys(D.gear).filter(id => { const G = D.gear[id]; return G.tier >= lo && G.tier <= hi && (!o.slot || G.slot === o.slot) && !worn.includes(id) && !G.wants && !G.unique && (!o.pair || G.pair) && !boundIn(S, G.slot) && (!o.cursed || G.cursed); }); return drawN(S, ids, o.n || 2, id => Math.max(.5, odds[D.gear[id].tier] || 0) * (worn.includes(D.gear[id].pair) ? PARTNER : 1)); }   // PARTNER: EXPANSION 3C, the other piece of a pair you wear
const cardPrice = c => D.prices.card[Fight.def(c).tier] + (c.up ? 8 : 0);

// ---- what happens: the world's effects. `out` gathers what the page should tell. ----
// An event is settled as it is laid before the player: which cards and gear its options offer and which enemy they mean is decided now, so that it can be shown.
function push(S, modal) { if (!modal) return; if (modal.kind === 'event' && modal.options) modal.options = modal.options.map(o => Object.assign({}, o, { fx: settle(S, o.fx) })); if (S.modal) S.queue.push(modal); else S.modal = modal; }
function heal(S, n, out) { const m = S.me; if (S.carry.noHeal) { out.push({ say: carryWords(S, 'noHeal') }); return; } const was = m.body; m.body = Math.min(m.max, m.body + n); out.push({ k: 'body', n: m.body - was }); }
function equip(S, id, out) { const m = S.me, G = D.gear[id]; if (!G) return; const old = stow(S, G); m.gear[G.slot] = id; refresh(S); out.push({ k: 'gear', id }); if (old && old !== id) out.push({ k: 'dropped', id: old }); swapped(S, id, old, out); return old; }
function mend(S, id, n, out) { const m = S.me; let left = n === 'all' ? 99 : n || 1, done = 0; for (let i = m.deck.length - 1; i >= 0 && left > 0; i--) { const c = m.deck[i]; if (Fight.def(c).type === 'burden' && !c.bound && !c.errand && (id === 'any' || c.id === id)) { out.push({ k: 'mended', id: c.id }); m.deck.splice(i, 1); left--; done++; } } return done; }
// A mode of its own (gauntlet.js) adds here what only it knows: effects by their word, and what it does when a fight is over
// draw: which cards are offered · ways { [way]: (S, pays, trophy) lays the card reward of a fight in another way } · sheets { [kind]: (S, j) answers a sheet of its own that can stand under a result }
// EXPANSION 4E (added): words { [effect]: (S, e) => what an option of its own says it does, or null } · fits { [why]: (S, card) => whether it may be chosen from the deck } · stakes [(S, F, c, stakes)]: changes what a fight pays
const ALSO = { fx: {}, after: [], spare: [], draw: null, ways: {}, sheets: {}, words: {}, fits: {}, stakes: [] };
function apply(S, fx, out) { const m = S.me; out = out || [];
  for (const e of fx || []) { if (S.over) return out; const [k, a, b, c, d] = e;
    switch (k) {
      case 'coin': { const n = a < 0 ? -Math.min(m.coin, -a) : a; m.coin += n; if (n > 0) S.stats.coin += n; out.push({ k: 'coin', n }); break; }
      case 'body': if (a >= 0) heal(S, a, out); else { m.body += a; out.push({ k: 'body', n: a }); if (m.body <= 0) die(S, 'Your Health fell to 0.'); } break;
      case 'heal': heal(S, a, out); break;
      case 'max': m.max0 = Math.max(1, m.max0 + a); if (a > 0) m.body += a; refresh(S); out.push({ k: 'max', n: a }); break;
      case 'nerve': { const was = m.nerve; m.nerve = Math.max(0, Math.min(m.nerveMax, m.nerve + a)); out.push({ k: 'nerve', n: m.nerve - was }); break; }
      case 'nerveMax': m.nerve0 += a; refresh(S); if (a > 0) m.nerve = Math.min(m.nerveMax, m.nerve + a); out.push({ k: 'nerveMax', n: a }); break;
      case 'attr': m.attr[a] = Math.max(0, (m.attr[a] || 0) + b); refresh(S); out.push({ k: 'attr', id: a, n: b }); if (b < 0) coRoom(S, out); break;   // less Presence is less room for followers
      case 'card': if (Fight.CARDS[a]) { m.deck.push(Object.assign({ id: a }, b && b.up ? { up: true } : null, b && b.ed ? { ed: b.ed } : null)); S.stats.cards++; out.push(Object.assign({ k: 'card', id: a, up: !!(b && b.up) }, b && b.ed ? { ed: b.ed } : null)); } break;
      case 'cards': { const cards = a && a.ids ? Editions.dress(S, a.ids.filter(id => Fight.CARDS[id]).map(id => ({ id }))) : drawCards(S, a); if (cards.length) push(S, { kind: 'cards', title: (a && a.title) || 'Something learned', cards }); break; }
      case 'remove': push(S, { kind: 'deck', why: 'remove', n: (a && a.n) || 1, burden: a ? a.burden || false : false, type: a && a.type, school: (a && a.school) || undefined, /* WOLFSKIN B */ then: (a && a.then) || undefined }); break;
      case 'upgrade': if (a && a.random) { for (const c of shuffle(S, m.deck.filter(c => upgradable(c) && (!a.type || Fight.def(c).type === a.type))).slice(0, a.n || 1)) { c.up = true; if (a.ed) c.ed = a.ed; out.push(Object.assign({ k: 'upgraded', id: c.id }, c.ed ? { ed: c.ed } : null)); } } else push(S, Object.assign({ kind: 'deck', why: 'upgrade', n: (a && a.n) || 1, type: a && a.type }, a && a.ed ? { ed: a.ed } : null)); break;   // `ed`: the upgraded card becomes this edition
      case 'edition': push(S, { kind: 'deck', why: 'edition', n: (a && a.n) || 1 }); break;   // a special edition for a card of your choice
      case 'hold': push(S, { kind: 'deck', why: 'hold', n: 1 }); break;
      case 'burden': if (Fight.CARDS[a]) { if (a === 'dread' && (S.carry.noDread || coNoDread(S))) break; for (let i = 0; i < (b || 1); i++) m.deck.push(Object.assign({ id: a }, c ? { from: c } : out.length && out[out.length - 1].say && !out[out.length - 1].ordeal ? { hint: out[out.length - 1].say } : null)); out.push(Object.assign({ k: 'burden', id: a, n: b || 1 }, c ? { why: c } : null)); coBurden(S, a, out); } break;   // c: why it is given (origins.js)
      case 'mend': mend(S, a, b, out); break;
      case 'gear': equip(S, a, out); break;
      case 'gears': { const ids = a && a.ids ? a.ids.filter(id => D.gear[id] && !Object.values(m.gear).includes(id)) : drawGear(S, a); if (ids.length) push(S, { kind: 'gear', title: (a && a.title) || 'Something to carry', ids }); break; }
      case 'follower': if (D.followers[a] && !m.followers.includes(a) && !(api.workIs && api.workIs(S, a))) { if (room(S) > 0) { m.followers.push(a); refresh(S); out.push({ k: 'follower', id: a }); coJoined(S, a, out); } else out.push({ say: `${D.followers[a].name} cannot join you. You have no room for another follower.` }); } break;   // THE WORK (added words): not whoever is away
      case 'dismiss': if (m.followers.length === 1) apply(S, [['unfollow', m.followers[0]]], out); else if (m.followers.length) push(S, { kind: 'event', title: 'One follower leaves', text: 'Choose 1 of your followers. That follower leaves you for good.', options: m.followers.filter(f => !D.followers[f].stays).map(f => ({ label: D.followers[f].name, fx: [['unfollow', f]] })) }); break;
      case 'unfollow': if (!coLeaves(S, a, out)) break; m.followers = m.followers.filter(f => f !== a); refresh(S); out.push({ k: 'left', id: a }); break;
      case 'trait': if (D.traits[a] && !m.traits.includes(a)) { m.traits.push(a); refresh(S); out.push({ k: 'trait', id: a }); } break;
      case 'untrait': if (m.traits.includes(a)) { m.traits = m.traits.filter(t => t !== a); refresh(S); out.push({ k: 'untrait', id: a }); } break;
      case 'school': { const ids = shuffle(S, openSchools(S)).slice(0, 3); if (ids.length) push(S, { kind: 'event', title: 'A new school', text: S.g ? 'Choose 1 school. From now on you are offered its cards as often as those of your own schools.' : 'Choose 1 school. From now on its cards are among the cards you are offered.', options: ids.map(id => ({ label: D.schools[id].name, hint: D.schools[id].line, fx: [['open', id]] })) }); break; }
      case 'open': if (!m.schools.includes(a)) { m.schools.push(a); out.push({ k: 'school', id: a }); } break;
      case 'fight': { const { of, ...o } = b || {}, l = a === 'local' && of ? of.filter(f => Fight.FOES[f]) : []; S.pending = { foe: l.length ? pick(S, l) : a, o }; break; }   // `of`: who can come, where the event says so
      case 'chance': apply(S, rand(S) < a ? b : c, out); break;
      case 'test': apply(S, (m.attr[a] || 0) >= b ? c : d, out); break;
      case 'pick': push(S, { kind: 'event', title: (b && b.title) || 'A choice', text: (b && b.text) || '', options: a }); break;
      case 'say': out.push({ say: a }); break;
      case 'var': { const v = S.map ? landVars(S) : (S.vars = S.vars || {}); v[a] = (v[a] || 0) + (b == null ? 1 : b); break; }
      case 'carry': S.carry[a] = b == null ? true : b; break;
      case 'law': { const f = (law(S).do && law(S).do[a]) || (DEEDS[a] && (S.map || DEEDS[a].road) ? DEEDS[a] : null); if (f) f(S, out, b, c); break; }   // most of these deeds need the map; those marked `road` hold in the Gauntlet too
      case 'reveal': { const ids = reveal(S, a); if (ids) out.push({ say: ids.length ? `${plural(ids.length, 'site')} ${ids.length === 1 ? 'is' : 'are'} now shown on the map.` : 'No unknown site lies near enough to be shown.' }); break; }
      case 'errand': if (S.map) { if (a === 'keep') keepErrand(S, b, out); else if (a === 'break') breakErrand(S, b, c || 'chosen', out); else if (a === 'take') takeErrand(S, b, out); } break;   // a promise kept, broken, or made (see “errands and favour”)
      default: if (!ALSO.fx[k]) throw new Error('Unknown effect: ' + k); ALSO.fx[k](S, e, out);
    } }
  return out; }
const upgradable = c => !c.up && !!Fight.CARDS[c.id].up && Fight.CARDS[c.id].type !== 'burden';

// ---- what an option asks ----
// Everything an option asks of the character, each with whether it is met. What the character is comes first, what is paid last.
function needs(S, o) { const m = S.me, n = o.need || {}, l = [], ask = (what, met, text, more) => l.push(Object.assign({ k: 'need', what, met: !!met, text }, more)), tn = id => (D.traits[id] || { name: id }).name, an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  if (o.foul) ask('foul', !oathbound(S), 'This is a Foul choice. An Oathbound character cannot take it.');
  if (n.attr) ask('attr', (m.attr[n.attr[0]] || 0) >= n.attr[1], `Needs ${ATTRS[n.attr[0]]} ${n.attr[1]}.`, { id: n.attr[0], n: n.attr[1] });
  if (n.trait) ask('trait', m.traits.includes(n.trait), `Needs the trait ${tn(n.trait)}.`, { id: n.trait });
  if (n.notTrait) ask('notTrait', !m.traits.includes(n.notTrait), `Not for a character with the trait ${tn(n.notTrait)}.`, { id: n.notTrait });
  if (n.card) ask('card', m.deck.some(c => { const K = Fight.def(c); return K.type !== 'burden' && !c.bound && (!n.card.type || K.type === n.card.type) && (!n.card.school || K.school === n.card.school) && (n.card.tier == null || K.tier >= n.card.tier); }),
    `Needs ${n.card.tier ? an(RARITY[n.card.tier]) + (n.card.type ? ' ' + n.card.type : '') + ' card or better' : n.card.type ? an(n.card.type) + ' card' : n.card.school === 'wolf' ? 'a Wolfskin card' : 'a card'} in your deck.`);
  if (n.burden) ask('burden', mendable(S, n.burden).length, n.burden === 'any' ? 'Needs a Burden in your deck.' : `Needs ${an(Fight.CARDS[n.burden] ? Fight.CARDS[n.burden].name : n.burden)} in your deck.`, { id: n.burden });
  if (n.follower) ask('follower', n.follower === true ? m.followers.length : atHand(S, n.follower), n.follower === true ? 'Needs a follower.' : `Needs ${(D.followers[n.follower] || { name: n.follower }).name} as a follower.`);
  if (n.room) ask('room', room(S) >= 1, 'Needs room for 1 more follower.');
  if (api.workNo) for (const e of o.fx || []) if (e[0] === 'follower' && api.workNo(S, e[1])) ask('away', false, api.workNo(S, e[1]));   // THE WORK (added line): whoever is away, and who does not travel with them
  if (n.gear) ask('gear', m.gear[n.gear] || Object.values(m.gear).includes(n.gear), SLOTS[n.gear] ? `Needs a piece of gear in your ${SLOTS[n.gear]} slot.` : `Needs ${(D.gear[n.gear] || { name: n.gear }).name}.`);
  if (n.coin != null) ask('coin', m.coin >= n.coin, `Needs ${n.coin} coin.`, { n: n.coin });
  if (n.body != null) ask('body', m.body > n.body, `Needs more than ${n.body} Health.`, { n: n.body });
  if (n.lords) ask('lords', (S.stats.bosses || 0) >= n.lords, 'You have beaten no lord yet.'); if (n.slain) ask('slain', (S.stats.slain || 0) >= n.slain, 'You have killed nobody yet.'); if (n.guilty) ask('burden', mendable(S, 'guilt').length + mendable(S, 'shame').length, 'Needs a Guilt or a Shame in your deck.', { id: 'guilt' });   // EXPANSION 4D (added line)
  if (n.nerve != null) ask('nerve', m.nerve >= n.nerve, `Needs ${n.nerve} Nerve.`, { n: n.nerve });
  return l; }
// the Health an option can cost at worst: inside a test the branch that will be taken, inside a chance the worse one, inside a further choice the mildest
function worst(S, fx) { let t = 0; for (const e of fx || []) { if (e[0] === 'body' && e[1] < 0) t -= e[1]; else if (e[0] === 'test') t += worst(S, (S.me.attr[e[1]] || 0) >= e[2] ? e[3] : e[4]); else if (e[0] === 'chance') t += Math.max(worst(S, e[2]), worst(S, e[3])); else if (e[0] === 'pick') t += Math.min(...e[1].map(x => worst(S, x.fx))); } return t; }
// why an option cannot be taken, as [what, sentence], or null
function lacks(S, o) { const no = needs(S, o).find(x => !x.met); if (no) return [no.what, no.text]; const cost = worst(S, o.fx); return cost && cost >= S.me.body ? ['life', `You would lose ${cost} Health and die.`] : null; }
function lack(S, o) { const l = lacks(S, o); return l ? l[1] : null; }

// ---- settling: what chance would only decide later is decided when a choice is laid before the player, so that it can be shown first ----
// Which cards and which gear are offered, and which enemy "one of this land" is. `again` deals afresh what was settled before.
// With `flat`, a further choice is decided too and a new school is named: a door has one result. `note.foul` is set if a Foul choice was taken on the way.
function settle(S, fx, flat, again, note) { const out = [];
  for (const e of fx || []) { const [k, a, b, c, d] = e;
    if (k === 'cards') out.push(a && a.ids && !again ? e : ['cards', Object.assign({}, a, { ids: drawCards(S, a).map(x => x.id) })]);
    else if (k === 'gears') out.push(a && a.ids && !again ? e : ['gears', Object.assign({}, a, { ids: drawGear(S, a) })]);
    else if (k === 'fight') out.push(['fight', a].concat(b ? [b.win ? Object.assign({}, b, { win: settle(S, b.win, flat, again, note) }) : b] : []));
    else if (k === 'chance') out.push([k, a, settle(S, b, flat, again, note), settle(S, c, flat, again, note)]);
    else if (k === 'test') out.push([k, a, b, settle(S, c, flat, again, note), settle(S, d, flat, again, note)]);
    else if (k === 'pick' && flat) { const o = a[choice(S, a)]; if (!o) continue; if (o.foul && note) note.foul = true; if (o.text) out.push(['say', o.text]); out.push(...settle(S, o.fx, flat, again, note)); }
    else if (k === 'pick') out.push([k, a.map(o => Object.assign({}, o, { fx: settle(S, o.fx, flat, again, note) }))].concat(b ? [b] : []));
    else if (k === 'school' && flat) { const ids = openSchools(S); if (ids.length) out.push(['open', pick(S, ids)]); }
    else out.push(e); }
  return out; }
// A further choice that is open in name only: every option of it that asks for something asks for what the character lacks.
const hollow = (S, o) => (o.fx || []).some(e => e[0] === 'pick' && e[1].some(x => x.need) && !e[1].some(x => x.need && !lack(S, x)));
// Which one of several options a door holds. One that does something is wanted. One the character can take is preferred, and among those one that asks for
// what this character is (an attribute, a trait) counts double. Where only a price keeps every option shut, such a one is dealt, and the door shows its price.
function choice(S, options) { const price = ['coin', 'body', 'nerve', 'life'];
  const grade = o => { if (!(o.fx || []).some(e => e[0] !== 'say')) return 0; const no = o.off ? ['off'] : lacks(S, o); return no ? (price.includes(no[0]) ? 2 : 1) : hollow(S, o) || idle(S, o.fx) ? 1 : 3; };
  const g = options.map(grade), best = Math.max(0, ...g), pool = options.map((o, i) => i).filter(i => g[i] === best); if (!pool.length) return 0;
  return weighted(S, pool, i => { const n = options[i].need || {}; return n.attr || n.trait ? 2 : 1; }); }

// ---- doors ----
// A door in the game's state: { id, opt, fx, foul }. `id` names the event, `opt` the one option of it that the door holds, and `fx` is that option's
// effects, settled: the cards, the gear and the enemy behind the door are decided when the door is dealt, and stay as they are when the game is loaded again.
function dealDoor(S, e, opt) { if (typeof e === 'string') e = eventById(e); if (!e || !e.options || !e.options.length) return null; const i = opt != null && e.options[opt] ? opt : choice(S, e.options), note = {}, fx = settle(S, e.options[i].fx, true, false, note); return Object.assign({ id: e.id, opt: i, fx }, note.foul ? { foul: true } : null); }
// the option behind a door, as an option of an event is: { label, hint, need, foul, fx, text }, and `event` for its name, line and figure
function doorOption(S, d) { const e = d && eventById(d.id), o = e && e.options[d.opt], x = o ? Object.assign({}, o, { fx: d.fx || o.fx, event: e }, d.foul ? { foul: true } : null) : null; return x && S.g && api.X6 && api.X6.turn ? api.X6.turn(S, x) /* EXPANSION 6a */ : x; }
const doorLack = (S, d) => { const o = doorOption(S, d); return o ? lack(S, o) : 'Nothing is behind this door.'; };
// The doors of the sheet that is open. A game saved when a door still opened a list of options named its doors by event alone: such doors are dealt
// their one option here.
const asDoors = (S, l) => l.map(d => typeof d === 'string' ? dealDoor(S, eventById(d)) : d).filter(d => d && eventById(d.id));
function doorsOf(S) { const X = S.modal; if (!X || X.kind !== 'doors') return []; X.doors = asDoors(S, X.doors || X.ids || []); X.ids = X.doors.map(d => d.id); return X.doors; }
// A game saved by an older build, brought to the shape this one plays.
function tidy(S) { if (!S || S.over) return S; if (S.map) errandKeys(S); if (S.modal && S.modal.kind === 'board' && !ERRANDS.boards) S.modal = S.modal.town; doorsOf(S); return S; }

// ---- what an option gives and costs ----
// gives(S, o, { veil }) reads an option of an event, the option behind a door (doorOption), or an offer of a service, and returns what it asks, costs
// and gives as a list for the page to draw: [{ k, text, ... }]. `k` is the kind of thing, `text` says it in one plain sentence, and `bad: true` marks
// what goes against you. Nothing is changed and no chance is taken. The kinds:
//   need      { what, id, n, met }               what the option asks: what is 'foul', 'attr', 'trait', 'notTrait', 'card', 'burden', 'follower', 'room', 'gear', 'coin', 'body' or 'nerve'
//   coin, body, max, nerve, nerveMax   { n }     gained, or lost where n is negative. body is Health, max is your maximum Health. nerve may carry full: true
//   attr      { id, n }
//   card      { id, up }     burden { id, n }    a card that joins your deck
//   cards     { n, ids }     gears { n, ids, take }   a choice of one of n (take: of that many). Before they are dealt: { n, tier, type } and { n, tier, slot }
//   gear, follower, trait, untrait, unfollow, school   { id }
//   remove    { n, burden, type }     upgrade { n, type, random }     hold {}     mend { id, n }     dismiss {}     schools {}
//   fight     { foe, lvl, rules: [sentences], win: [items] }          foe is null where the enemy is one of the land, not yet named
//   chance    { p, yes: [items], no: [items] }
//   test      { attr, n, pass, yes: [items], no: [items] }           pass: how it would go for the character now
//   pick      { options: [{ label, hint, lack, items }] }            a further choice
//   carry     { id }                                                  something that holds later, in your next fight or in the next land
//   reveal    { n, within, level, kind }                              sites that are shown on the map
//   law       { id }                                                  a deed of the land's own law. It has no words here: the option's hint says it
//   unknown   { id }                                                  an effect this function does not know. There must be none: run.test.js checks
// With veil (what is behind a closed door) the kinds and the sizes are told and the names are not: a card keeps its rarity (tier) and loses its id,
// a choice of cards is { n, tiers }, gear likewise, a follower and a trait are not named, and a fight does not name the enemy or its rules.
const SCHOOLED = S => S.g ? 'From now on you are offered its cards as often as those of your own schools.' : 'From now on its cards are among the cards you are offered.';
const TERM_WORDS = { allyHits: n => `While you have half your Health or more, an ally deals ${n} damage to the enemy at the end of each round.`, extraHit: n => `Each attack of the enemy deals ${n} more damage.`, extraBody: n => `The enemy has ${n} more Health.`,
  foresee: n => `You see the cards the enemy will play in the next ${plural(n, 'round')}.`, hidden: () => 'You do not see the enemy’s cards until they are played.', noYield: () => 'You cannot yield.', noBreak: () => 'The enemy does not break.',
  hex: n => `The enemy starts the fight with ${n} Hex.`, fear: n => `The enemy starts the fight with ${n} Fear.`, guard: n => `You start the fight with ${n} Guard.`, foeGuard: n => `The enemy starts the fight with ${n} Guard.`, foeHeal: n => `While the enemy has more than half its Health, the enemy heals ${n} Health each round.`,
  maxPlays: n => `You may play no more than ${plural(n, 'card')} a round.`, roundGuard: n => `You begin every round with ${n} Guard.`, hand: n => `You draw ${plural(n, 'card')} a round.`, idle: n => `The enemy plays no card in the first ${plural(n, 'round')}.`, leaveAfter: n => `The enemy withdraws after round ${n}.`, wounds: n => `The enemy starts the fight with ${n} less Health.`, breakMore: n => `The enemy’s breaking point is ${n} Health higher.`, curseHeals: n => `Each curse card you play heals the enemy ${n} Health.` };
// something that holds later in the run, by the name an effect ['carry', id] gives it
const CARRY = { noGate: 'The next enemy that bars your way lets you pass.', gateIdle: 'The enemy in your next fight plays no card in round 1.', noHeal: 'You cannot be healed until you have won your next fight.', noDread: 'No Dread is added to your deck until you have left the next land you enter.' };
const carryWords = (S, id) => CARRY[id];
function gives(S, o, opt) { const veil = !!(opt && opt.veil), m = S.me, cn = id => (Fight.CARDS[id] || { name: id }).name, An = w => (/^[aeiou]/i.test(w) ? 'An ' : 'A ') + w, an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w, rar = t => RARITY[Math.max(0, Math.min(4, t || 0))];
  const span = t => !t ? 'Common to Rare' : t[0] === t[1] ? rar(t[0]) : `${rar(t[0])} to ${rar(t[1])}`, it = (k, text, more) => Object.assign({ k, text }, more);
  if (!o) return []; if (o.ware === 'card') return [it('card', `${cn(o.id)} joins your deck.`, { id: o.id, up: !!o.up, ed: o.ed })]; if (o.ware === 'gear') return read([['gear', o.id]]);
  function read(fx) { const l = [];
    for (const e of fx || []) { const [k, a, b, c, d] = e;
      switch (k) {
        case 'coin': if (a) l.push(a > 0 ? it(k, `You gain ${a} coin.`, { n: a }) : it(k, `You pay ${-a} coin.`, { n: a, bad: true })); break;
        case 'body': case 'heal': if (a) l.push(a > 0 ? it('body', `You heal ${a} Health.`, { n: a }) : it('body', `You lose ${-a} Health.`, { n: a, bad: true })); break;
        case 'max': if (a) l.push(a > 0 ? it(k, `Your maximum Health rises by ${a}, and you heal ${a} Health.`, { n: a }) : it(k, `Your maximum Health falls by ${-a}.`, { n: a, bad: true })); break;
        case 'nerve': if (a) l.push(a >= 9 ? it(k, 'All your Nerve is restored.', { n: a, full: true }) : a > 0 ? it(k, `You regain ${a} Nerve.`, { n: a }) : it(k, `You lose ${-a} Nerve.`, { n: a, bad: true })); break;
        case 'nerveMax': if (a) l.push(a > 0 ? it(k, `Your maximum Nerve rises by ${a}.`, { n: a }) : it(k, `Your maximum Nerve falls by ${-a}.`, { n: a, bad: true })); break;
        case 'attr': if (b) l.push(it(k, `Your ${ATTRS[a] || a} ${b > 0 ? 'rises' : 'falls'} by ${Math.abs(b)}.`, Object.assign({ id: a, n: b }, b < 0 ? { bad: true } : null))); break;
        case 'card': { const K = Fight.CARDS[a]; if (K) l.push(veil ? it(k, `${An(rar(K.tier))} card joins your deck.`, { tier: K.tier || 0 }) : it(k, `${K.name} joins your deck.`, { id: a, up: !!(b && b.up), ed: b && b.ed })); break; }
        case 'cards': { const ids = a && a.ids ? a.ids.filter(id => Fight.CARDS[id]) : null, n = ids ? ids.length : (a && a.n) || 3, type = a && a.type ? a.type + ' ' : ''; if (!n) break;
          if (ids && veil) l.push(it(k, n > 1 ? `You are offered ${n} cards. You may add 1 of them to your deck.` : 'You are offered 1 card. You may add it to your deck.', { n, tiers: ids.map(id => Fight.CARDS[id].tier || 0) }));
          else if (ids) l.push(it(k, n > 1 ? `You may add 1 of these ${n} cards to your deck.` : 'You may add this card to your deck.', { n, ids }));
          else l.push(it(k, n > 1 ? `You are offered ${n} ${type}cards (${span(a && a.tier)}). You may add 1 of them to your deck.` : `You are offered 1 ${type}card (${span(a && a.tier)}). You may add it to your deck.`, { n, tier: (a && a.tier) || [0, 2], type: (a && a.type) || null })); break; }
        case 'remove': { const n = (a && a.n) || 1, what = a && a.burden === 'only' ? plural(n, 'Burden') : `${n} ${a && a.school === 'wolf' ? 'Wolfskin ' : ''}${a && a.type ? a.type + ' ' : ''}card${n === 1 ? '' : 's'}`; l.push(it(k, `Choose ${what} in your deck. ${n === 1 ? 'It is' : 'They are'} removed for the rest of the run.`, { n, burden: a ? a.burden || false : false, type: (a && a.type) || null })); break; }
        case 'upgrade': { const n = (a && a.n) || 1, type = a && a.type ? a.type + ' ' : ''; l.push(it(k, a && a.random ? `${n} of your ${type}cards, chosen at random, ${n === 1 ? 'is' : 'are'} upgraded.` : `Choose ${n} of your ${type}cards. ${n === 1 ? 'It is' : 'They are'} upgraded${a && a.ed ? `, and ${n === 1 ? 'becomes a special edition' : 'become special editions'}: ${Editions.LIST[a.ed].name}. ${n === 1 ? 'It plays' : 'They play'} the same as without that look` : ''}.`, { n, type: (a && a.type) || null, random: !!(a && a.random), ed: a && a.ed })); break; }
        case 'edition': l.push(it(k, 'Choose 1 of your cards. It becomes a special edition: it looks different and plays the same.', { n: (a && a.n) || 1 })); break;
        case 'hold': l.push(it(k, 'Choose 1 of your cards. It is Held from now on.')); break;
        case 'burden': { const K = Fight.CARDS[a], n = b || 1; if (K) l.push(veil ? it(k, `${plural(n, 'Burden')} ${n === 1 ? 'is' : 'are'} added to your deck.`, { n, bad: true }) : it(k, `${n} ${K.name} ${n === 1 ? 'card is' : 'cards are'} added to your deck.`, { id: a, n, bad: true })); break; }
        case 'mend': { const what = a === 'any' ? 'Burden' : cn(a); l.push(it(k, b === 'all' ? `Every ${what} is removed from your deck.` : `${b || 1} ${what}${(b || 1) === 1 ? ' is' : 's are'} removed from your deck.`, { id: a, n: b || 1 })); break; }
        case 'gear': { const G = D.gear[a]; if (!G) break; const old = D.gear[swapOf(S, a).old] || null;
          l.push(veil ? it(k, `You get ${an(rar(G.tier))} piece of gear.`, { tier: G.tier || 0 }) : it(k, `You get ${G.name}. It goes into your ${SLOTS[G.slot] || G.slot} slot${old ? ` in place of ${old.name}` : ''}.`, { id: a })); break; }
        case 'gears': { const ids = a && a.ids ? a.ids.filter(id => D.gear[id]) : null, n = ids ? ids.length : (a && a.n) || 2, take = Math.min(n, (a && a.take) || 1), slot = a && a.slot && SLOTS[a.slot] ? ` for the ${SLOTS[a.slot]} slot` : ''; if (!n) break;
          const may = n === 1 ? 'You may take it.' : `You may take ${take === 1 ? '1' : 'up to ' + take} of them.`;
          if (ids && veil) l.push(it(k, `You are offered ${plural(n, 'piece')} of gear. ${may}`, { n, take, tiers: ids.map(id => D.gear[id].tier || 0) }));
          else if (ids) l.push(it(k, n === 1 ? 'You may take this piece of gear.' : `You may take ${take === 1 ? '1' : 'up to ' + take} of these ${n} pieces of gear.`, { n, take, ids }));
          else l.push(it(k, `You are offered ${plural(n, 'piece')} of gear${slot} (${span(a && a.tier)}). ${may}`, { n, take, tier: (a && a.tier) || [0, 2], slot: (a && a.slot) || null })); break; }
        case 'follower': { const G = D.followers[a]; if (!G) break; l.push(veil ? it(k, 'A follower joins you.') : it(k, m.followers.includes(a) ? `${G.name} is already with you.` : `${G.name} joins you as a follower.`, { id: a })); break; }
        case 'dismiss': if (m.followers.length) l.push(it(k, 'Choose 1 of your followers. That follower leaves you for good.', { bad: true })); break;
        case 'unfollow': l.push(it(k, `${(D.followers[a] || { name: a }).name} leaves you for good.`, { id: a, bad: true })); break;
        case 'trait': { const G = D.traits[a]; if (G) l.push(veil ? it(k, 'You gain a trait.') : it(k, `You gain the trait ${G.name}.`, { id: a })); break; }
        case 'untrait': l.push(it(k, `You lose the trait ${(D.traits[a] || { name: a }).name}.`, { id: a })); break;
        case 'school': l.push(it('schools', 'Choose 1 of 3 schools. ' + SCHOOLED(S))); break;
        case 'open': l.push(veil ? it('school', 'A new school opens to you. ' + SCHOOLED(S)) : it('school', `The school ${(D.schools[a] || { name: a }).name} opens to you. ${SCHOOLED(S)}`, { id: a })); break;
        case 'fight': { const L = law(S), o2 = b || {}, lvl = o2.lvl || 0; let foe = a === 'local' ? null : a; if (L.foe) foe = L.foe(S, { type: 'fight' }, foe); if (foe && !Fight.FOES[foe]) foe = null;
          const up = lvl > 0 ? ` The enemy is ${plural(lvl, 'level')} stronger than the others here.` : '', rules = Object.keys(o2.terms || {}).map(t => TERM_WORDS[t] && o2.terms[t] != null && o2.terms[t] !== false ? TERM_WORDS[t](o2.terms[t]) : null).filter(Boolean);
          if (!foe && L.empty) l.push(it(k, 'Nobody is left here to fight.', { foe: null, none: true, lvl: 0, rules: [], win: [] }));
          else l.push(it(k, (veil || !foe ? 'A fight against an enemy of this land.' : `A fight against ${Fight.FOES[foe].name}.`) + up, { foe: veil ? null : foe, lvl, rules: veil ? [] : rules, win: read(o2.win) })); break; }
        case 'chance': { const p = Math.round(a * 100); l.push(it(k, `A chance of ${p} in 100 for the first outcome. Otherwise the second.`, { p: a, yes: read(b), no: read(c) })); break; }
        case 'test': { const have = m.attr[a] || 0, pass = have >= b; l.push(it(k, `Tests ${ATTRS[a] || a} ${b}. You have ${have}, so you ${pass ? 'pass' : 'fail'}.`, { attr: a, n: b, pass, yes: read(c), no: read(d) })); break; }
        case 'pick': l.push(it(k, 'After that you choose 1 of these.', { options: a.map(x => ({ label: x.label, hint: x.hint || null, lack: x.off || lack(S, x), items: needs(S, x).concat(read(x.fx)) })) })); break;
        case 'carry': l.push(it(k, carryWords(S, a) || 'Something changes later in the run.', Object.assign({ id: a }, a === 'noHeal' ? { bad: true } : null))); break;
        case 'reveal': { const n = (a && a.n) || 1, far = (a && a.within) || 4, w = a && a.kind ? SITE_WORDS[a.kind] : null, some = n === 1 ? '1 unknown site' : `${n} unknown sites`, reach = `within ${plural(far, 'move')} of you`;
          l.push(it(k, a && a.level >= 3 ? `What ${some} ${reach} ${n === 1 ? 'holds' : 'hold'} is shown on the map.` : w ? `The nearest ${n === 1 ? w[0] : n + ' ' + w[1]} ${reach} ${n === 1 ? 'is' : 'are'} shown on the map.` : `The kind of ${some} ${reach} is shown on the map.`, { n, within: far, level: (a && a.level) || 2, kind: (a && a.kind) || null })); break; }
        case 'errand': l.push(Object.assign(it(k, errandSays(S, a, b)), { what: a, id: a === 'take' ? (b && b.id) || null : b }, a === 'break' ? { bad: true } : null)); break;
        case 'law': l.push(it(k, '', { id: a })); break;
        case 'say': case 'var': break;
        default: if (ALSO.words[k]) { l.push(...[].concat(ALSO.words[k](S, e) || [])); break; } /* EXPANSION 4E (added words) */ l.push(it('unknown', '', { id: k }));
      } }
    return l; }
  return needs(S, o).concat(read(o.fx), o.gives || []); }

// ---- sheets: an event, doors, a service ----
function serviceOffers(S, id) { const V = D.services[id]; return V.offers.filter(o => coHere(S, o)).map(o => { if (!o.ware) return Object.assign({}, o, { fx: settle(S, o.fx) });
    if (o.ware === 'gear') { const g = drawGear(S, { n: 1, tier: o.tier, slot: o.slot })[0]; return g ? { ware: 'gear', id: g, price: gearPrice(g), once: true } : null; }
    const c = drawCards(S, { n: 1, tier: o.tier, type: o.type, school: o.school })[0]; return c ? Object.assign({ ware: 'card', id: c.id, price: cardPrice(c), once: true }, c.ed ? { ed: c.ed } : null) : null; }).filter(Boolean).filter((o, i, all) => !o.ware || all.findIndex(x => x.ware === o.ware && x.id === o.id) === i); }
const eventModal = (e, from) => ({ kind: 'event', id: e.id, title: e.name, text: e.text || e.line, who: e.who || null, art: e.art || null, options: e.options, from: from || null });
// Opening a door does the one thing behind it at once, and the result is shown. A door whose price you cannot pay stays shut.
// If every door is shut to you, any choice (or none: j null) walks on past them.
function door(S, j) { const X = S.modal; if (!X || X.kind !== 'doors') return false; const ds = doorsOf(S); if (!ds.some(d => !doorLack(S, d))) { S.last = { sheet: 'door', id: null, option: null, door: null, label: null }; walkOn(S, X); advance(S); return true; }
  if (j == null && X.leave) { S.last = { sheet: 'door', id: null, option: null, door: null, label: null }; walkOn(S, X); advance(S); return true; }
  const d = j == null ? null : ds[j], o = d && doorOption(S, d); if (!o || lack(S, o)) return false; const e = o.event, out = setsOff(S, () => apply(S, o.fx, [])); if (S.over) return true;
  S.last = { sheet: 'door', id: d.id, option: d.opt, door: j, label: o.label || null };
  S.modal = { kind: 'result', title: e.name, text: o.text || '', who: e.who || null, from: X.title, did: o.label || null, door: true, out }; return true; }
// A choice that sets off a fight: the fight comes next. What already waited before the choice (the town you have just entered, a shop, somebody on the
// road) is put by in S.after, and comes back once the fight and all it brought are over. What the choice itself asks of you still comes before the fight.
const PLACES = new Set(['town', 'shop', 'board']), putBy = (S, f) => { const l = S.queue.filter(f); if (l.length) { S.queue = S.queue.filter(m => !l.includes(m)); S.after = (S.after || []).concat(l); } }, takeUp = S => { if (S.after) { S.queue.push(...S.after); delete S.after; } };
function setsOff(S, f) { const had = !!S.pending, was = S.queue.slice(), out = f(); if (!S.over && !had && S.pending) putBy(S, m => was.includes(m)); return out; }
function choose(S, j) { const X = S.modal; if (!X || X.kind !== 'event') return false; const o = X.options[j]; if (!o || o.off || lack(S, o)) return false; const out = setsOff(S, () => apply(S, o.fx, [])); S.last = { sheet: 'event', id: X.id || null, title: X.title, option: j, label: o.label || null }; if (S.over) return true;
  if (o.text || out.length) S.modal = { kind: 'result', title: X.title, text: o.text || '', who: X.who || null, from: X.from || null, did: o.label || null, out }; else advance(S); return true; }
function next(S) { const X = S.modal; if (!X || (X.kind !== 'result' && X.kind !== 'shop' && X.kind !== 'town' && X.kind !== 'board')) return false;
  if (X.kind === 'board') { S.last = { sheet: 'board', site: X.site, left: true }; if (X.town) S.queue.unshift(X.town); }
  if (X.kind === 'shop') { S.last = { sheet: 'service', service: X.service || null, left: true, offers: X.offers || null }; if (S.map && X.key) S.map.shops[X.key] = X.offers; if (X.town) S.queue.unshift(X.town); }   // on the map the site keeps its offers, and a service of a town leads back to the town
  if (X.kind === 'town') S.last = { sheet: 'town', site: X.site, left: true }; advance(S); return true; }

// a shop stays open while you buy. What a purchase sets off is shown first, and the shop comes back after it.
// The sheet keeps the offers of its service.
// Healing is sold once: an offer that restores Health cannot be taken again until the place has new offers (see “coming back”: after ERRANDS.anew won fights).
const heals = fx => (fx || []).some(e => e[0] === 'heal' || (e[0] === 'body' && e[1] > 0) || (e[0] === 'chance' && (heals(e[2]) || heals(e[3]))) || (e[0] === 'test' && (heals(e[3]) || heals(e[4]))) || (e[0] === 'pick' && e[1].some(o => heals(o.fx))));
const newVisit = offers => { for (const o of offers || []) delete o.taken; return offers; };
function offersOf(S) { const X = S.modal; if (!X || X.kind !== 'shop') return []; const L = law(S);
  return X.offers.map(o => { const p0 = L.price ? L.price(S, o.price || 0) : o.price || 0, p1 = S.map && X.town ? favourPrice(S, X.town.site, p0) : p0, price = coPrice(S, X, o, p1), fare = L.fare ? L.fare(S, price) : null;
    const off = o.used ? 'Already taken.' : o.ware === 'card' && fullOf(S, o.id) ? `Your deck holds ${Fight.CARDS[o.id].most} of this card, and it can hold no more.` : o.taken ? 'Taken: once per visit' : coShut(S, X) || (fare ? fare.off : S.me.coin < price ? `Costs ${price} coin.` : null) || lack(S, o) || idle(S, o.fx); return Object.assign({}, o, { price, fare: fare ? fare.label : null, off, perVisit: !o.ware && !o.once && heals(o.fx) }, price !== p0 ? { usual: p0 } : null, price !== p1 ? { why: coPriceWhy(S, X, o) } : null); }); }
// an offer that would do nothing: no card to upgrade, to remove or to hold, no burden to lift
function idle(S, fx) { const any = X => S.me.deck.some(c => fits(S, c, X)); for (const e of fx || []) { const a = e[1] || {};
    if (e[0] === 'upgrade' && !a.random && !any({ why: 'upgrade', type: a.type })) return 'No card of yours can be upgraded.'; if (e[0] === 'remove' && !any({ why: 'remove', burden: a.burden || false, type: a.type })) return a.burden === 'only' ? 'You have no Burden that can be removed.' : 'You have no card that can be removed.';
    if (e[0] === 'hold' && !any({ why: 'hold' })) return 'No card of yours can be Held.'; if (e[0] === 'edition' && !any({ why: 'edition' })) return 'Every card of yours is a special edition already.'; if (e[0] === 'mend' && !mendable(S, a).length) return a === 'any' ? 'You have no Burden in your deck.' : `You have no ${Fight.CARDS[a] ? Fight.CARDS[a].name : a} in your deck.`; } return null; }
function buy(S, j) { const X = S.modal, o = offersOf(S)[j]; if (!o || o.off) return false; const raw = X.offers[j], L = law(S), out = [];
  const fx = o.ware === 'card' ? [['card', o.id, o.ed ? { ed: o.ed } : undefined]] : o.ware === 'gear' ? [['gear', o.id]] : o.fx || [];
  if (L.fare) { S.modal = { kind: 'deck', why: 'fare', n: 1, tier: L.fare(S, o.price).tier, title: 'The fare', then: fx.concat([['law', 'paid', j]]), must: false }; S.queue.unshift(X); return true; }
  S.me.coin -= o.price; if (o.once || o.ware) raw.used = true; else { if (o.perVisit) raw.taken = true; raw.fx = settle(S, raw.fx, false, true); }   // what can be bought again is dealt afresh
  apply(S, fx, out); S.note = out; S.last = { sheet: 'service', service: X.service || null, offer: j, label: o.label || null, ware: o.ware || null, id: o.id || null, price: o.price }; if (S.over) return true;
  if (S.pending) { S.queue.push(X); advance(S); } else if (S.queue.length) { S.queue.push(X); S.modal = S.queue.shift(); } return true; }

// choosing from the deck: to remove, to upgrade, to hold, to pay with
// A card that comes with gear, a follower or a trait can be upgraded or made Held (it stays so while its source is carried). It cannot be removed or paid with.
function fits(S, c, X) { const K = Fight.def(c), burden = K.type === 'burden';
  if (X.why === 'upgrade') return upgradable(c) && (!X.type || K.type === X.type); if (X.why === 'hold') return !burden && !c.hold && !(K.traits || []).includes('held') && K.cost != null;
  if (X.why === 'edition') return Editions.may(c);
  if (c.bound || c.errand) return false;
  if (ALSO.fits[X.why]) return ALSO.fits[X.why](S, c, X);   // EXPANSION 4E (added line)
  if (X.why === 'remove') return (X.burden === 'only' ? burden : X.burden ? true : !burden) && (!X.type || K.type === X.type) && (!X.school || K.school === X.school);  /* school: WOLFSKIN B */ return !burden && (X.tier == null || K.tier >= X.tier) && (!X.type || K.type === X.type); }
function eligible(S, c) { const X = S.modal; return !!X && X.kind === 'deck' && fits(S, c, X); }
function pickCard(S, i) { const X = S.modal, m = S.me; if (!X || X.kind !== 'deck') return false; const out = [];
  if (i == null) { if (X.must && m.deck.some(c => eligible(S, c))) return false; S.last = { sheet: 'deck', why: X.why, id: null }; advance(S); return true; }
  const c = m.deck[i]; if (!c || !eligible(S, c)) return false;
  if (X.why === 'upgrade') { c.up = true; if (X.ed) c.ed = X.ed; out.push(Object.assign({ k: 'upgraded', id: c.id }, c.ed ? { ed: c.ed } : null)); } else if (X.why === 'edition') { c.ed = Editions.own(S, c, i); out.push({ k: 'edition', id: c.id, up: !!c.up, ed: c.ed }); } else if (X.why === 'hold') { c.hold = true; out.push({ k: 'held', id: c.id }); } else { m.deck.splice(i, 1); out.push({ k: 'lost', id: c.id, up: !!c.up }); }
  S.picked = { id: c.id, up: !!c.up }; X.n--; S.note = out; S.last = { sheet: 'deck', why: X.why, id: c.id }; if (X.n > 0 && m.deck.some(c => eligible(S, c))) return true; if (X.then) apply(S, X.then, out); if (!S.over) advance(S); return true; }
function takeCard(S, j) { const X = S.modal; if (!X || X.kind !== 'cards') return false; S.last = { sheet: 'cards', id: j != null && X.cards[j] ? X.cards[j].id : null }; if (j != null) { const c = X.cards[j]; if (!c) return false; if (X.price && S.me.coin < X.price) return false; S.me.deck.push(Object.assign({ id: c.id, up: c.up || undefined }, c.ed ? { ed: c.ed } : null)); S.stats.cards++; S.note = [Object.assign({ k: 'card', id: c.id, up: !!c.up }, c.ed ? { ed: c.ed } : null)]; if (X.then) apply(S, X.then, S.note);
    if (X.left > 1) { X.left--; X.cards.splice(j, 1); X.cards = X.cards.filter(k => !fullOf(S, k.id) && !clashes(S, Fight.CARDS[k.id])); if (X.cards.length) return true; } } advance(S); return true; }   // `left`: how many of them you may take
function takeGear(S, j) { const X = S.modal; if (!X || X.kind !== 'gear') return false; S.last = { sheet: 'gear', id: j != null && X.ids[j] ? X.ids[j] : null }; if (j != null) { if (!X.ids[j]) return false; S.note = []; equip(S, X.ids[j], S.note); X.ids.splice(j, 1); X.left = (X.left || 1) - 1; if (X.left > 0 && X.ids.length) return true; } advance(S); return true; }

// ---- a result, and the choices that follow it at once ----
// Run.choices(S): the choices of cards and of gear that stand under the result shown now, on the same sheet: the next one of each kind in the
// queue (past a card to pick or a second result, but not past a place or an event). Run.answer(S, q, j) takes the j-th thing of the q-th of them (j null: nothing of it). What you take is added to what the result
// says, and the sheet stays until every choice on it is answered. In the rules they remain sheets of their own, so a run can be saved in between.
const underResult = N => !!N && ((N.kind === 'cards' && !N.price && N.cards.length > 0 && N.cards.length <= 5) || (N.kind === 'gear' && N.ids.length > 0 && N.ids.length <= 3) || !!ALSO.sheets[N.kind]);
function choices(S) { const M = S && S.modal, out = []; if (!M || M.kind !== 'result' || S.pending || S.over) return out; for (const N of S.queue) { if (underResult(N)) { if (!out.some(x => x.kind === N.kind)) out.push(N); } else if (N.kind !== 'deck' && N.kind !== 'result') break; } return out; }
function answer(S, q, j) { const N = choices(S)[q], M = S && S.modal; if (!N) return false; const at = S.queue.indexOf(N);
  S.queue.splice(at, 1); S.queue.unshift(M); S.modal = N; if (j != null) S.note = []; const ok = (N.kind === 'cards' ? takeCard : N.kind === 'gear' ? takeGear : ALSO.sheets[N.kind])(S, j);
  if (S.modal === N) { S.queue.shift(); S.modal = M; S.queue.splice(at, 0, N); if (!ok) return false; }   // refused, or more may be taken from it
  if (j != null) M.out = (M.out || []).concat(S.note || []);
  for (const X of S.queue) if (X.kind === 'cards' && underResult(X)) X.cards = X.cards.filter(c => !fullOf(S, c.id)); S.queue = S.queue.filter(X => X.kind !== 'cards' || X.cards.length);   // the card just taken may have been offered again
  if (S.modal === M && !choices(S).length) advance(S); return true; }

// ---- fights ----
function termsFor(S, n, extra, foe) { const T = n.term ? D.terms.find(t => t.id === n.term) : null, t = Object.assign({}, T && T.terms, extra), L = law(S); if (n.type === 'boss') t.noYield = true;
  if (S.carry.gateIdle) { t.idle = Math.max(t.idle || 0, 1); delete S.carry.gateIdle; } if (L.terms) L.terms(S, n, t, foe); coTerms(S, n, t, foe); return t; }
const sought = n => !!(n.hunt || n.lead || n.deed || n.post || n.ordeal);   // a fight against somebody in particular (a pursuer, whoever a lead or an Ordeal is about): no law of the land puts another in their place. A rival of the road cannot be fought where the law does that (wanderers.js)
function openFight(S, n) { const L = law(S); let foe = n.foe === 'local' ? (S.map ? localFoe(S) : null) : n.foe; if (L.foe && !sought(n)) foe = L.foe(S, n, foe);
  if (n.type === 'gate' && S.carry.noGate) { delete S.carry.noGate; foe = null; }
  if (!foe || !Fight.FOES[foe]) { push(S, { kind: 'result', title: 'Nobody bars the way', text: (L.empty && L.empty(S, n)) || 'Nobody bars the way. There is no fight here.', out: [] }); return true; }
  const ask = L.before && L.before(S, n, foe); if (ask && !n.asked) { n.asked = true; S.pending = { n }; push(S, ask); return true; }
  S.ctx = Object.assign({ kind: n.type, term: n.term || null, win: n.win || null, deep: n.deep || 0 }, n.site != null ? { site: n.site, role: n.role || null, pays: n.pays || null } : n.pays ? { pays: n.pays } : null, n.errand != null ? { errand: n.errand } : null);   // of a site: what land.js says the fight pays
  Fight.begin(S, foe, n.lvl + (n.up || 0) + (n.type === 'boss' && L.bossUp ? L.bossUp(S) : 0), termsFor(S, n, n.terms, foe)); if (S.fight) { sawFace(S, foe); if (n.name) S.fight.foe.name = n.name; if (n.called) S.fight.foe.called = n.called; const ed = Editions.foe(S, foe, n.type === 'boss'); if (ed) S.fight.foe.ed = ed; } return true; }
// How full the purses are: every fight pays this part of what the tables say (land.js, gauntlet.js), and an errand that of its own.
const PURSE = { fight: .8, errand: .85 };
// ---- what an enemy you let go gives you (fight.js, A BROKEN ENEMY) ----
// It leaves at once, pays no coin, leaves no trophy, and never comes back. What it gives goes by who it is (foe.broken.spare, written in design/cards/tempers.js), and one that bargains gives more.
// lead: sites near you shown with what they hold · favour: with the realm you stand in · gear: a piece it leaves (one that bargains: 1 of 2) · tale: Renown · rest: Health and Nerve, because the fight is over
const SPARE = { cards: true, lead: { n: 2, more: 3, within: 8, level: 3 }, favour: 1, tale: 1, gear: { n: 1, more: 2 }, rest: { heal: .2, nerve: 1 } };
// Each of them answers { kind, icon, short (for the button), text (for its hover), give(S, out) }, or null where it would bring nothing: then a lead stands in for it, and then a rest.
const SPARES = {
  lead(S, F, good) { const M = S.map, W = worldOf(S); if (!M || !W || M.at == null) return null; const L = SPARE.lead, dark = [...within(W, M.at, L.within).keys()].filter(id => know(S, id) < L.level).length, n = Math.min(dark, good ? L.more : L.n); return n ? { icon: 'sight', short: `${plural(n, 'site')} shown`, text: `The enemy tells you what lies ahead: ${plural(n, 'site')} near you ${n === 1 ? 'is' : 'are'} shown on the map, with what ${n === 1 ? 'it holds' : 'they hold'}`, give: (S, out) => apply(S, [['reveal', { n, within: L.within, level: L.level }]], out) } : null; },
  favour(S) { const M = S.map, W = worldOf(S), R = M && W && M.at != null ? realmAt(W, M.at) : null; if (!R || favourNow(S, R.id) >= FAVOUR.max) return null; const [own, ...them] = favourKept(S, R), falls = them.filter(x => x.n < 0); return { icon: 'favour', short: `Favour [+${own.n}]`, text: `${R.name.replace(/^the /, 'The ')} hears of it: your **Favour** there [+${own.n}]${falls.length ? `, and with ${listOf(falls.map(x => x.name))} [-${FAVOUR.rival}]` : ''}`, give: (S, out) => moveFavour(S, R.id, SPARE.favour, out) }; },
  gear(S, F, good) { const f = F.foe, boss = (S.ctx || {}).kind === 'boss', n = good ? SPARE.gear.more : SPARE.gear.n, o = { n, tier: boss ? [1, band(S) === 'early' ? 2 : 3] : [1, band(S) === 'early' ? 1 : 2], title: `Left by ${(f.called || f.name).replace(/^The /, 'the ')}` }; return { icon: 'hand', short: n > 1 ? `1 of ${n} pieces of gear` : '1 piece of gear', text: n > 1 ? `The enemy leaves ${n} pieces of gear, and you may take 1 of them` : 'The enemy leaves a piece of gear, and you may take it', give: (S, out) => apply(S, [['gears', o]], out) }; },
  tale(S, F) { if (!api.fame || !S.map || S.map.at == null) return null; const f = F.foe, n = SPARE.tale; return { icon: 'renown', short: `Renown [+${n}]`, text: `The tale goes ahead of you: your Renown [+${n}]`, give: (S, out) => api.fame(S, n, `${f.called || f.name}, let go`, out) }; },
  rest(S) { const m = S.me, n = Math.min(m.max - m.body, Math.ceil(m.max * SPARE.rest.heal)), v = Math.min(SPARE.rest.nerve, m.nerveMax - m.nerve), l = [n > 0 && !S.carry.noHeal ? `**Health** [+${n}]` : null, v > 0 ? `**Nerve** [+${v}]` : null].filter(Boolean); return { icon: 'rest', short: l.join(', ') || 'Nothing', text: l.length ? `You catch your breath: ${l.join(' and ')}` : 'Your Health and Nerve are full, so you gain nothing more', give: (S, out) => apply(S, [].concat(n > 0 ? [['heal', n]] : [], v > 0 ? [['nerve', v]] : []), out) }; } };
function spareOf(S, F) { F = F || S.fight; if (!F) return null; const B = (Fight.FOES[F.foe.id] || {}).broken || { temper: 'bolts', spare: 'rest' }, good = B.temper === 'bargains'; for (const f of ALSO.spare) { const x = f(S, F, B.spare, good); if (x) return x; }
  for (const kind of [B.spare, 'lead', 'rest']) { const x = SPARES[kind](S, F, good); if (x) return Object.assign({ kind }, x); } return null; }
// The trophy that can be taken from the enemy under way, slain: { id, shown (it has shown its Signature card, without which there is none), leaves (whether this one has it to leave) }. Null where there is none to take.
// `leaves` was cast as the fight began (F.luck), so the screen can say before the last blow what the last blow brings.
function trophyOf(S, F, c) { const K = Fight.FOES[F.foe.id], T = K.trophy && Fight.CARDS[K.trophy], boss = c.kind === 'boss'; if (!T || c.kind === 'camp' || (law(S).pays === false && !boss) || S.me.deck.some(x => x.id === K.trophy) || (T.tier === 4 && (S.trophies || {})[K.trophy])) return null;
  const odds = c.pays ? c.pays.trophy : boss ? 1 : .5; return { id: K.trophy, shown: F.foe.showed.includes(K.signature), leaves: odds >= 1 || (F.luck || 0) < odds }; }
// What the fight under way pays, by how it ends: coin for a slain enemy, half of it for one that got away, what one that you let go gives, and the trophy that can be taken from it slain.
function stakes(S, F, c) { F = F || S.fight; c = c || S.ctx || {}; if (!F) return null; const f = F.foe, K = Fight.FOES[f.id], L = law(S), boss = c.kind === 'boss', coin = L.pays === false && !boss ? 0 : Math.round(PURSE.fight * (c.pays ? c.pays.coin[0] + c.pays.coin[1] * f.lvl : boss ? 22 + 4 * f.lvl : 11 + 2 * f.lvl)) + (S.map && api.deathsPays ? api.deathsPays(S) : 0);   // THE DEATHS (added): the League's new ruler pays for its roads
 
  const st = { breaksAt: Fight.breaksAt(f), coin, half: Math.ceil(coin / 2), yields: !!K.yields, trophy: trophyOf(S, F, c), spare: f.breakAt > 0 ? spareOf(S, F) : null }; for (const f of ALSO.stakes) f(S, F, c, st); return st; }   // ALSO.stakes: EXPANSION 4E (added words)
const FLEETING = id => /removed from your deck when (this|the) fight ends/.test((Fight.CARDS[id] || {}).text || '');
function fightOver(S) { const F = S.fight; if (!F || !F.done) return false; const how = F.done, c = S.ctx || {}, f = F.foe, K = Fight.FOES[f.id], L = law(S), out = [], m = S.me; S.fight = null; S.ctx = null; refresh(S);
  // A burden that says it is removed when the fight ends is removed from the deck of the run too, drawn or not: one that a site gave you
  // before the fight (a Dread from an event) weighs on that one fight, as its card says. (One added during a fight never stood in this deck.)
  m.deck = m.deck.filter(k => !FLEETING(k.id));
  S.stats.fights++; if (how === 'dead') { const by = f.called || f.name; die(S, `Killed by ${by.replace(/^The /, 'the ')}${S.map && landAt(S) ? (by.includes(', ') ? ', in ' : ' in ') + landAt(S).name : ''}.`); return true; }
  if (won(how)) { delete S.carry.noHeal; if (S.map && c.kind !== 'camp') { S.map.won++; clearedOne(S, f.id, out); grow(S, c.kind === 'boss' ? GROWTH.lord : GROWTH.fight); if (S.map.busy) S.map.busy.won = true; } } let title = f.called || f.name, text = '';
  if (how === 'yield') { const n = Math.ceil(m.coin / 2); m.coin -= n; text = K.yields || 'You yield.'; out.push({ say: 'You yielded. The enemy takes half your coin.' }, { k: 'coin', n: -n });
    if (S.map && c.site != null && S.map.busy) { S.map.busy.back = true; out.push({ say: 'You go back to the site you came from. The enemy stays at this site.' }); } }
  else if (how === 'left') text = F.through ? doorWords(S, F) : `${f.name} ${K.plural ? 'withdraw' : 'withdraws'}. Nobody has won this fight, and it pays nothing.`;
  else { const spared = how === 'broke' && !!F.spared; how === 'slain' ? S.stats.slain++ : S.stats.broke++; if (spared) { S.stats.spared = (S.stats.spared || 0) + 1; c.spared = true; }
    text = how === 'broke' && !spared ? `${f.name} ${K.plural ? 'get' : 'gets'} away.` : (c.errand == null && K.end && K.end[how]) || (how === 'slain' ? `${f.name} ${K.plural ? 'are' : 'is'} dead.` : `You let ${f.name.replace(/^The /, 'the ')} go.`);
    // Slain: all the coin, and the trophy. Got away: half the coin, and no trophy. Let go: what it gives you for that (spareOf), no coin, and no trophy.
    const boss = c.kind === 'boss', st = stakes(S, F, c), full = st.coin ? st.coin + Math.floor(rand(S) * 5) : 0, pay = spared ? 0 : how === 'broke' ? st.half ? Math.ceil(full / 2) : 0 /* EXPANSION 4E (added words) */ : full;
    if (spared) { out.push({ say: `The enemy pays no coin${S.map ? ', leaves no trophy, and never comes back' : ' and leaves no trophy'}.` }); const G = st.spare; if (G) G.give(S, out); }
    else if (how === 'broke') out.push({ say: `An enemy that gets away leaves ${pay ? 'half the coin and ' : ''}no trophy.` });
    // Coin the enemy took comes back only from a slain enemy.
    const back = how === 'slain' ? f.took || 0 : 0; if (f.took) out.push({ say: back ? `You take back the ${f.took} coin the enemy took from you.` : `The enemy keeps the ${f.took} coin it took from you.` });
    if (pay + back) apply(S, [['coin', pay + back]], out); const lit = Editions.blow(S, F, c); if (lit) out.push({ say: `${Fight.CARDS[lit.id].name} dealt the last blow. It is a special edition from now on: ${Editions.LIST[lit.ed].name}.` }, { k: 'edition', id: lit.id, up: !!lit.up, ed: lit.ed, blow: true }); const T = c.term && D.terms.find(t => t.id === c.term); if (T && T.win) apply(S, T.win, out); if (c.win) apply(S, c.win, out);
    if ((L.pays !== false || boss) && c.kind !== 'camp' && (!spared || SPARE.cards)) { const P = c.pays || null, way = P && P.cards && P.way ? ALSO.ways[P.way] : null, cards = way || (P && !P.cards) ? [] : drawCards(S, P ? { n: P.cards.n, tier: P.cards.tier, lift: P.cards.lift || 0 } : boss ? { tier: [1, 3], lift: 1 } : {}), tr = how === 'slain' && st.trophy && st.trophy.shown && st.trophy.leaves ? [Object.assign({ id: K.trophy, trophy: true }, f.ed ? { ed: f.ed } : null)] : [];   // the edition its Signature card carried
      if (tr.length && Fight.CARDS[K.trophy].tier === 4) (S.trophies = S.trophies || {})[K.trophy] = true;   // a mythic trophy is offered once in a run
      if (way) way(S, P); if (cards.length + tr.length) push(S, Object.assign({ kind: 'cards', title: way ? 'A trophy' : boss ? 'What the lord leaves' : 'Spoils', cards: cards.concat(tr) }, !way && P && P.cards && P.cards.take > 1 ? { left: P.cards.take } : null)); }
    if (boss) { S.stats.bosses++; push(S, { kind: 'gear', title: `Taken from ${(f.called || f.name).replace(/^The /, 'the ')}`, ids: drawGear(S, c.pays && c.pays.gear ? c.pays.gear : { n: 2, tier: [1, band(S) === 'early' ? 2 : 3] }) }); if (!S.g && (S.stats.bosses === 3 || (S.stats.bosses > 3 && S.stats.bosses % 6 === 0))) apply(S, [['school']], out); if (S.map) lordFalls(S); }
    else if (c.pays && c.pays.gear) push(S, Object.assign({ kind: 'gear', title: `Taken from ${(f.called || f.name).replace(/^The /, 'the ')}`, ids: drawGear(S, c.pays.gear) }, c.pays.gear.take > 1 ? { left: c.pays.gear.take } : null)); }
  if (c.errand != null && S.map) { if (won(how)) keepErrand(S, c.errand); else breakErrand(S, c.errand, how === 'yield' ? 'yield' : 'left', out); }   // a hunt: kept by a win, broken by any other end
  if (L.after) L.after(S, F, how, c, out); coAfter(S, F, how, c, out); for (const f of ALSO.after) f(S, F, how, c, out); if (S.over) return true;
  const first = Object.assign({ kind: 'result', title, text, how, who: K.fig || null, foe: f.id, out }, c.spared ? { spared: true } : null); if (S.modal) { S.queue.unshift(S.modal); S.modal = first; } else S.modal = first; return true; }

// ---- sheets by name: what a map, a camp or any other screen lays before the player ----
// Run.open(S, what) lays one sheet over whatever is shown. It asks for no map. It returns true if a sheet was laid.
//   { event: id or event, from }                              an event with its options
//   { doors: [door, or event id, ...], title, reveal, leave }  doors with 1 fixed result each. A door: Run.dealDoor(S, event, option). `leave`: the player may open none
//   { service: id, offers, title, line, who }                 a service. `offers` is the list its owner keeps (Run.serviceOffers(S, id) makes one). Opening it begins a new visit
//   { reward: fx, title, text, who }                          effects that happen now, shown as a result
//   { cards: [{ id }] or what to draw, title, price }         cards, to add 1 of them
//   { gear: [ids] or what to draw, title, take }              gear, to take `take` pieces of (1 if not said)
// Every choice the player then makes is written to S.last = { sheet, ... } by the call that makes it:
//   event { id, title, option, label } · door { id, option, door, label } · service { service, offer, label, ware, id, price } and, on leaving, { service, left, offers }
//   cards { id or null } · gear { id or null } · deck { why, id or null }
// All of it is over when S.modal, S.pending and S.fight are null again.
function open(S, what) { if (!S || S.over || !what) return false; const w = what;
  if (w.event) { const e = typeof w.event === 'string' ? eventById(w.event) : w.event; if (!e || !e.options) return false; push(S, recalled(S, e, Object.assign(eventModal(e, w.from), w.title ? { title: w.title } : null))); return true; }   /* recalled: EXPANSION 3A */
  if (w.doors) { const ds = asDoors(S, w.doors); if (!ds.length) return false; push(S, { kind: 'doors', title: w.title || 'Doors', ids: ds.map(d => d.id), doors: ds, reveal: !!w.reveal, leave: !!w.leave }); return true; }
  if (w.service) { const V = D.services[w.service]; if (!V) return false; push(S, { kind: 'shop', title: w.title || V.name || 'A service', line: w.line || V.line || '', who: w.who || V.who || null, service: w.service, offers: newVisit(w.offers || serviceOffers(S, w.service)) }); return true; }
  if (w.reward) { const out = apply(S, settle(S, w.reward), []); if (S.over) return true; const X = { kind: 'result', title: w.title || 'What you found', text: w.text || '', who: w.who || null, out }; if (S.modal) { S.queue.unshift(S.modal); S.modal = X; } else S.modal = X; return true; }
  if (w.cards) { const cards = Array.isArray(w.cards) ? w.cards.filter(c => c && Fight.CARDS[c.id]) : drawCards(S, w.cards); if (!cards.length) return false; push(S, Object.assign({ kind: 'cards', title: w.title || 'Something learned', cards }, w.price ? { price: w.price } : null)); return true; }
  if (w.gear) { const ids = Array.isArray(w.gear) ? w.gear.filter(id => D.gear[id]) : drawGear(S, w.gear); if (!ids.length) return false; push(S, Object.assign({ kind: 'gear', title: w.title || 'Something to carry', ids }, w.take > 1 ? { left: w.take } : null)); return true; }
  return false; }
// A fight begun by name: Run.fight(S, enemy, { lvl, kind: 'fight' | 'gate' | 'boss', terms, win }). `lvl` is the whole level of the enemy.
function fight(S, foe, o) { o = o || {}; if (!S || S.over || S.fight || !Fight.FOES[foe]) return false; return openFight(S, { type: o.kind || 'fight', foe, lvl: o.lvl != null ? o.lvl : levelNow(S), terms: o.terms, win: o.win, deep: o.deep || 0, asked: true }); }

// ---- moving on ----
function advance(S) { for (let guard = 0; guard < 40; guard++) { if (S.over) return; if (S.pending) putBy(S, m => m && PLACES.has(m.kind));   // a fight that was set off is fought before a place goes on
    S.modal = S.queue.shift() || null; if (S.modal) { if (S.modal.kind === 'cards' && S.modal.cards.some(c => fullOf(S, c.id))) { S.modal.cards = S.modal.cards.filter(c => !fullOf(S, c.id)); if (!S.modal.cards.length) continue; }   // two rewards in a row may have offered the same card
      if ((S.modal.kind === 'gear' && !S.modal.ids.length) || (S.modal.kind === 'deck' && !S.me.deck.some(c => eligible(S, c)))) continue; return; }
    const p = S.pending; if (!p) { if (S.map && S.map.busy) { siteStep(S); if (S.fight || S.modal) return; if (S.pending || S.map.busy) continue; } return; }   // the site you stand on goes on to its next step
    S.pending = null; if (p.n) openFight(S, p.n);   // the fight a law asked something about first
    else openFight(S, { type: (p.o && p.o.kind) || 'fight', foe: p.foe, lvl: levelNow(S), up: p.o.lvl || 0, terms: p.o.terms, win: p.o.win, deep: p.o.deep || 0, asked: true });   // the fight an option set off
    if (!S.fight && !S.pending) takeUp(S);   // nobody came to that fight
    if (S.fight || S.modal) return; } }

const opt = (label, hint, fx, text, more) => Object.assign({ label, hint, fx, text }, more);

// ======== the run on the map ========
// One continent, roamed site by site (MAP.md). It is handed in: Run.use({ world, land }). `world` is the run's
// world W, or a function that deals it from the run's seed ((seed, start) => World.deal(G, seed, { start })); `land` is land.js. The world is not in the saved
// game: S.map keeps the run's seed and the site where the run began, and the world is dealt from them again. A saved game is of version 5 (S.v): version 5 came with the living land (troubles, emptied sites; the end of this file), and a save of version 4 is not continued. One of version 1, from before
// there was a map, one of version 2, from before the lands had grades, and one of version 3, from before the roads (its sites have other numbers), cannot be played any more.
//   S.map = { run, start, at, from, day, moves, seen: { [site]: 0..4 }, done: { [site]: true }, lands: { [land]: { vars, entered, lordDown } },
//             shops: { [site:service]: offers }, told: { [site]: true }, busy, dealt, won, lords, grown, camps, slept: { [site]: nights }, errands, favour, boards }   (the last three: “errands and favour”, below)
//   busy is the site being resolved, { site, ... }, and null while the player is free to travel, to make camp, or to enter a town again.
// The calls: ways(S) · travel(S, site) · campPlan(S) · camp(S, nights) · visit(S) · shop(S, i) in a town · know(S, site) · sight(S, site) · strength(S) · levelOf(S, site) · world(S) · standing(S)
// Every enemy grows with what you have done, and with nothing else. What you deal with adds points, and `per` points are 1 level: a won fight, a won fight against a lord, and `other`
// for an event, a cache, or a crossing that came to no won fight. Days, steps, camps, services, and a fight against those who attack your camp add nothing. It never stops.
const GROWTH = { per: 12, fight: 3, lord: 8, other: 1, others: ['event', 'cache', 'crossing'] };
// A night in camp takes 1 day and heals a fifth of your maximum Health and 1 Nerve. `risk` is the chance in 100 that you are attacked in a night, by the grade of the land. It rises by `more`
// for every night you have camped at the same site before, in the whole run. What keeps watch (kit.watch: followers, gear) lowers it.
const CAMP = { days: 1, part: 5, nerve: 1, risk: [0, 10, 20, 30], more: 5, most: 90 };
// Coming back to a site (MAP.md, "Coming back"). Nothing changes because you leave. A town or a service has new offers in every period of the boards
// (ERRANDS.anew won fights). A site whose enemy you beat (`kinds`) is never held by that enemy again: after some days someone else may take it, and an enemy
// that broke and ran goes to ground at another site (the living land: troubles.js, and the block at the end of this file). Everything else that is dealt with is over for the run.
const RETURN = { kinds: ['fight', 'elite'] };
const BUY_OFF = { first: 20, more: 10 };          // the peace of the market: the price to skip a fight, and how much it rises each time
const FIGHTS = ['fight', 'elite', 'lord'];
// What the player knows of a site: 0 unseen, 1 a site is there, 2 its kind is known, 3 what it holds is known, 4 dealt with. It never goes down.
// Every rule that raises it is in this table, with its numbers and with the sentence the page shows for it.
const KNOW = {
  levels: ['You have not seen this site.', 'A site is here. You do not know what kind.', 'You know what kind of site this is.', 'You know what this site holds.', 'You have dealt with this site.'],
  near:     { level: 1, text: 'You see that a site lies at the end of each way that leads from where you stand.' },
  landmark: { within: 3, level: 2, kinds: ['town', 'crossing', 'lord'], text: 'Towns, crossings, and the seats of lords are seen from afar. You know the kind of each one that lies within 3 moves of you.' },
  arrive:   { level: 3, text: 'When you arrive at a site, you see what it holds. A door stays shut until you open it.' },
  village:  { n: 2, within: 4, level: 2, holds: 0, text: 'The first time you enter a village, it tells you the kind of 2 unknown sites within 4 moves of it.' },
  town:     { n: 4, within: 4, level: 2, holds: 0, text: 'The first time you enter a town, it tells you the kind of 4 unknown sites within 4 moves of it.' },
  city:     { n: 6, within: 4, level: 2, holds: 1, text: 'The first time you enter a city, it tells you the kind of 6 unknown sites within 4 moves of it, and what 1 of them holds.' },
  wits:     { per: 2, level: 2, first: FIGHTS, text: 'For every 2 points of Wits, you learn the kind of 1 unknown neighbouring site each time you arrive at a site. Fights are told first.' },
  lords:    { level: 3, nearest: 4, text: 'Some lords hold the same seat in every run. Every town of their realm knows them, and so do the 4 towns nearest to the seat. When you enter such a town, it tells you which seat it is, who holds it, and at what level.' },
  heath:    { land: 'heath', within: 2, level: 2, text: 'In open ground nothing hides. You know the kind of every site of a heath that lies within 2 moves of you.' },
  carried:  [{ gear: 'outriders-boots', within: 2, level: 2, text: 'With Outrider’s Boots you know the kind of every site within 2 moves of you.' }] };
const SITE_WORDS = { fight: ['enemy', 'enemies'], fights: ['enemy', 'enemies'], elite: ['stronger enemy', 'stronger enemies'], lord: ['seat of a lord', 'seats of lords'], event: ['event', 'events'], service: ['service', 'services'], town: ['town', 'towns'], cache: ['cache', 'caches'], crossing: ['crossing', 'crossings'],
  healer: ['healer', 'healers'], rest: ['place to rest', 'places to rest'], smith: ['smith', 'smiths'], trader: ['trader', 'traders'], trainer: ['trainer', 'trainers'], shrine: ['shrine', 'shrines'] };

// ---- the world of the run ----
const WORLDS = new Map(); let LANDDATA = null;
function worldOf(S) { const W = worldMade(S), M = S && S.map; if (W && (W.second || null) !== (M.laws || null)) W.second = M.laws || null; return W; }   // EXPANSION 3R (added line): the world knows which of its lands are under their second law (land.js reads it)
function worldMade(S) { const M = S && S.map, w = D.world; if (!M || !w) return null; if (typeof w !== 'function') return w; const key = M.run + ':' + (M.start == null ? '' : M.start); let W = WORLDS.get(key); if (!W) { W = w(M.run, M.start); WORLDS.clear(); WORLDS.set(key, W); } return W; }
const landData = () => LANDDATA || (LANDDATA = D.data || { places: D.places, foes: Fight.FOES, cards: Fight.CARDS, events: D.events, terms: D.terms, gear: D.gear, services: D.services, followers: D.followers, traits: D.traits, schools: D.schools, heroes: D.heroes });
const landOf = (W, id) => { const L = W.lands || [], l = L[id]; return l && l.id === id ? l : L.find(x => x && x.id === id) || null; };
const siteAt = S => worldOf(S).sites[S.map.at];
const landAt = S => { const W = worldOf(S); return W ? landOf(W, W.sites[S.map.at].land) : null; };
const landLaw = S => ruleOf(S, landAt(S));
// EXPANSION 3R begin: every kind of land has two laws. Which one holds in a land is dealt when the run begins, by the run's seed, and kept in S.map.laws: the ids of the lands under their second law. Of
// every kind that has more than one land, half are. A run saved before this has no such list, and all its lands keep the first law. A second law goes by the key <kind>-2, in LAND and among the symbols (kit.js).
const LAWS = { second: 'half' };   // 'half', or 'none' and 'all' for tests
const isSecond = (S, land) => !!(land && S && S.map && S.map.laws && S.map.laws.includes(land.id)), lawKey = (S, land) => land ? land.kind + (isSecond(S, land) ? '-2' : '') : null, ruleOf = (S, land) => (land && LAND[lawKey(S, land)]) || {};
function dealLaws(run, W) { if (LAWS.second === 'none') return []; const by = {}; for (const l of W.lands || []) if (l && D.places[l.kind] && D.places[l.kind].second && LAND[l.kind + '-2']) (by[l.kind] = by[l.kind] || []).push(l.id);
  return Object.keys(by).sort().flatMap((k, i) => { const lot = id => mix32(mix32(run, 61000 + i), id), l = by[k].slice().sort((a, b) => lot(a) - lot(b) || a - b); return LAWS.second === 'all' ? l : l.slice(0, Math.floor((l.length + lot(-1) % 2) / 2)); }).sort((a, b) => a - b); }
// the words of the law that holds in a land: its place as the data has it, with the second law laid over it where that one holds. L: { kind, second }, as sight() and standing() give it
const lawPlace = L => { const P = L && D.places[L.kind]; return P && L.second && P.second ? Object.assign({}, P, { twistFightElse: null }, P.second) : P || null; };
// EXPANSION 3R end
const landVars = S => { const l = landAt(S), v = l && S.map.lands[l.id]; return v ? v.vars : {}; };
const lawWords = key => { const two = /-2$/.test(key || ''), kind = two ? key.slice(0, -2) : key, P = two ? (D.places[kind] || {}).second : D.places[kind]; return P ? Object.assign({ kind, name: P.lawName || '', text: P.law || '', short: P.lawShort || P.law || '' }, two ? { second: true } : null) : null; };
const near = (W, id) => (W.sites[id].edges || []).map(k => { const e = W.edges[k]; return { site: e.a === id ? e.b : e.a, edge: k }; });
// every site within so many moves, with its distance, nearest first
function within(W, id, steps) { const d = new Map([[id, 0]]), q = [id]; for (let i = 0; i < q.length; i++) { const n = d.get(q[i]); if (n >= steps) continue; for (const nb of near(W, q[i])) if (!d.has(nb.site)) { d.set(nb.site, n + 1); q.push(nb.site); } } return d; }
const growth = S => S.map ? Math.floor((S.map.grown || 0) / GROWTH.per) : 0;       // how many levels every enemy has grown
function grow(S, n) { S.map.grown = (S.map.grown || 0) + n; }
const siteLevel = S => (siteAt(S).level || 0) + growth(S) + liveUp(S);                         // the level of where you stand, by the grade of its land: a fight an event sets off, the cards on offer, the pay
// EXPANSION 3R begin: which enemy a site holds goes by how far all enemies had grown when you learnt what it holds (land.js, the enemies of stage 1 fade out). S.map.fix, { site: levels grown }, keeps that, so a
// site you know never changes its enemy. A run saved before this keeps the enemies of the sites it knew.
function grownAt(S, site) { const M = S.map, f = M.fix && M.fix[site.id]; return f != null ? f : know(S, site.id) >= 3 ? undefined : growth(S); }
const fixAt = (S, id) => { const M = S.map; (M.fix = M.fix || {})[id] = growth(S); (M.fixF = M.fixF || {})[id] = (M.faces || []).length; };
// EXPANSION 3R end
// ==== EXPANSION 4R begin: new faces (land.js) ==== S.map.faces lists the enemies in the order you met them or learnt where they stand; S.map.fixF keeps, for each site, how long that list was when you learnt what the site
// holds, so that a site you know never changes its enemy. A run saved before this keeps the enemies of the sites it knew, and begins its list with the next one.
const FACES = { back: 30 };
const facesNow = S => S.map && S.map.faces ? S.map.faces.slice(-FACES.back) : [], facesAt = (S, site) => { const M = S.map, l = M.faces || [], n = M.fixF && M.fixF[site.id]; return n != null ? l.slice(Math.max(0, n - FACES.back), n) : know(S, site.id) >= 3 ? undefined : l.slice(-FACES.back); };
function sawFace(S, foe) { if (S.map && foe && Fight.FOES[foe] && Fight.FOES[foe].role !== 'boss') (S.map.faces = S.map.faces || []).push(foe); }
const freshOf = (S, ids) => D.land && D.land.fresh ? D.land.fresh(ids, facesNow(S)) : ids;
// ==== EXPANSION 4R end ====
const dealt = (S, site) => liveDeal(S, site, D.land.deal(worldOf(S), site, landData(), grownAt(S, site), facesAt(S, site)));              // what a site holds (land.js)
const foesOf = kind => { const K = D.land && D.land.kind(landData(), kind); return K ? K.fight.concat(K.elite).filter((f, i, l) => Fight.FOES[f] && l.indexOf(f) === i) : []; };   // the enemies of a kind of land, without its lords
const localFoe = S => { const l = landAt(S), F = l ? D.land.thin(worldOf(S), siteAt(S), landData(), foesOf(lawKey(S, l)), growth(S)) : []; return F.length ? pick(S, freshOf(S, F)) : null; };
const idleNow = S => !!S && !S.over && !S.modal && !S.fight && !S.pending && !(S.map && S.map.busy);

// ---- knowledge ----
const know = (S, id) => S.map.done[id] ? 4 : S.map.seen[id] || 0;
function learn(S, id, lvl) { const M = S.map; if ((M.seen[id] || 0) >= lvl) return false; const first = lvl >= 3 && !((M.seen[id] || 0) >= 3); if (first) fixAt(S, id); M.seen[id] = lvl; if (first && !M.done[id] && M.run != null && D.land) { const s = worldOf(S).sites[id]; if (s && (s.kind === 'fight' || s.kind === 'elite')) sawFace(S, dealt(S, s).foe); } return true; }
// ---- coming back ----
//   S.map.stock = { [site]: period }   the period (so many won fights: ERRANDS.anew) in which you last entered a town or a service: its offers are of that period
//   S.map.fled  = { [site]: won }      the won fights of the run when the enemy of a site broke and ran. Slain, it is not in here
const stockOf = M => M.stock || (M.stock = {}), fledOf = M => M.fled || (M.fled = {});   // a game saved before places remembered: nothing is new, and nobody comes back
const moreFights = n => `${n} more ${n === 1 ? 'fight' : 'fights'}`;
const untilNew = S => ERRANDS.anew - (S.map.won || 0) % ERRANDS.anew;                    // the fights still to win before towns and services have new offers
const changes = l => (l || []).some(o => o.ware || o.used || o.taken);                  // new offers would differ from these: there are wares, or something was taken
const siteShops = (M, id) => Object.keys(M.shops).filter(k => k.split(':')[0] === String(id));
const stockDue = (S, id) => siteShops(S.map, id).some(k => changes(S.map.shops[k]));
const stockNew = (S, id) => { const st = stockOf(S.map); return st[id] != null && st[id] !== period(S) && stockDue(S, id); };
// You enter a town or a service. In a new period its offers are dealt anew when they are next opened: shopSheet deals what is not there.
function freshen(S, id) { const M = S.map, st = stockOf(M), p = period(S); if (st[id] != null && st[id] !== p) for (const k of siteShops(M, id)) delete M.shops[k]; st[id] = p; }
// What is new at a town or a service at the moment you enter it, for its sheet: { board, shops: [the keys of its services with new offers] }, or null.
const newsAt = (S, id) => { const M = S.map, s = worldOf(S).sites[id], B = s.kind === 'town' && ERRANDS.boards ? (M.boards || {})[id] : null, st = stockOf(M), o = { board: !!B && B.p !== period(S), shops: st[id] != null && st[id] !== period(S) ? siteShops(M, id).filter(k => changes(M.shops[k])) : [] }; return o.board || o.shops.length ? o : null; };
const heldAgain = (S, id) => !!S.map.done[id] && liveHeld(S, id);   // the living land: somebody else has taken a site you emptied
const fledWords = (S, c, how) => !won(how) || !RETURN.kinds.includes(c.role) ? null : liveEnded(S, c, how);   // the living land: the site is emptied, and an enemy that broke goes to ground elsewhere
const STOCK_RULE = () => `A town or a service has new offers after every ${ERRANDS.anew} fights you win: new wares, and what you took once can be taken again.${ERRANDS.boards ? ' The boards of towns change at the same time.' : ''}\nLeaving and coming back changes nothing, and neither do the days.`;
// What a return to a site you have dealt with finds: { state, text, rule (for a hover, or null), n (the fights still to win before it changes, or null) }. Null for a site not dealt with.
//   state: 'over' nothing returns · 'open' a town or a service, as you left it · 'new' it has something new · 'quiet' emptied: someone else may take it · 'back' someone else holds it
function returnOf(S, id) { const W = worldOf(S), M = S && S.map, s = W && W.sites[id]; if (!s || !M || !M.done[id] || !D.land) return null; const k = s.kind, over = text => ({ state: 'over', text, rule: null, n: null });
  if (k === 'town' || k === 'service') { const fresh = stockNew(S, id), due = stockDue(S, id), B = k === 'town' && ERRANDS.boards ? (M.boards || {})[id] : null, board = !!B && B.p !== period(S), n = untilNew(S), what = s.sub === 'trader' ? 'wares' : 'offers';
    if (fresh || board) return { state: 'new', text: k === 'town' ? `New since your last visit: ${board ? 'the board' : ''}${board && fresh ? ' and ' : ''}${fresh ? 'the offers' : ''}.` : `New ${what} since your last visit.`, rule: STOCK_RULE(), n: 0 };
    return { state: 'open', text: k === 'town' && ERRANDS.boards ? `As you left it. A new board${due ? ' and new offers' : ''} after you win ${moreFights(n)}.` : due ? `As you left it. New ${what} after you win ${moreFights(n)}.` : 'As you left it.', rule: STOCK_RULE(), n: (k === 'town' && ERRANDS.boards) || due ? n : null }; }
  if (RETURN.kinds.includes(k)) return liveRet(S, id);   // the living land: an emptied site, and who has taken it
  return over(k === 'lord' ? 'The lord is beaten. This seat stays empty.' : k === 'cache' ? 'Emptied. Nothing is left here.' : k === 'crossing' ? 'Free to cross for the rest of the run.' : k === 'event' ? (s.sub === 'door' ? 'Opened. Nothing more waits here.' : 'Over. Nothing more happens here.') : ''); }
// The one line the sheet of the town or the service you stand in says of coming back: { text, rule, fresh }. With `key` (the key of an open service) it speaks of that
// service alone. What is new since your last visit, or else when there is something new. Null anywhere else.
function returnHere(S, key) { const W = worldOf(S), M = S && S.map, s = W && M && W.sites[M.at]; if (!s || (s.kind !== 'town' && s.kind !== 'service') || !D.land) return null;
  const b = M.busy && M.busy.site === s.id ? M.busy.news : null, n = untilNew(S), one = key || (s.kind === 'service' ? siteShops(M, s.id)[0] : null), wares = l => (l || []).some(o => o.ware), say = text => ({ text, rule: STOCK_RULE(), fresh: false });
  if (one) return b && b.shops.includes(one) ? { text: `New ${wares(M.shops[one]) ? 'wares' : 'offers'} since your last visit.`, rule: STOCK_RULE(), fresh: true } : say(wares(M.shops[one]) ? `New wares after you win ${moreFights(n)}.` : `What you take here is back after you win ${moreFights(n)}.`);
  return b ? { text: `New since your last visit: ${b.board ? 'the board' : ''}${b.board && b.shops.length ? ' and ' : ''}${b.shops.length ? 'the offers' : ''}.`, rule: STOCK_RULE(), fresh: true, board: b.board, shops: b.shops } : say(`New ${ERRANDS.boards ? 'errands and ' : ''}offers after you win ${moreFights(n)}.`); }
// The calls of the page, with what coming back adds to them. They are laid over the plain ones where the calls are listed (the end of this file).
// A fight at a site is over: the site keeps how it ended (siteStep reads it), and the sheet of a won fight says what a return finds (.ret).
function fightDone(S) { const c = S.ctx || {}, how = S.fight && S.fight.done, b = S.map && S.map.busy; if (!fightOver(S)) return false; if (S.over || !S.map || c.site == null) return true;
  if (b) b.how = how; const ret = fledWords(S, c, how), X = S.modal && S.modal.kind === 'result' && S.modal.how === how ? S.modal : null; if (ret && X) X.ret = ret; return true; }
// On the map a service keeps its offers until they are new: what was taken says when it is back, and every offer that heals is marked (heal).
function offersKept(S) { const X = S.modal, l = offersOf(S); if (!l.length) return l; const kept = !!(S.map && X.key), back = kept ? ` Back after you win ${moreFights(untilNew(S))}.` : '';
  return l.map((o, j) => { const raw = X.offers[j]; return Object.assign(o, { heal: !o.ware && heals(o.fx) }, kept && (raw.used || raw.taken) ? { off: raw.used && o.ware ? 'Bought.' : 'Taken.' + back } : null); }); }
const sightKept = (S, id) => { const o = sight(S, id); if (o) o.ret = returnOf(S, id); return o; }, standingKept = S => { const o = standing(S); if (o) o.ret = returnOf(S, o.site); return o; };
// what you see from where you stand: the rules `near`, `landmark`, `heath`, `carried`, and `wits`
function look(S) { const W = worldOf(S), M = S.map, K = KNOW, worn = Object.values(S.me.gear), far = Math.max(1, K.landmark.within, K.heath.within, ...K.carried.map(c => c.within));
  for (const [id, d] of within(W, M.at, far)) { const s = W.sites[id], land = landOf(W, s.land);
    if (d <= 1) learn(S, id, K.near.level);
    if (d <= K.landmark.within && (s.landmark || K.landmark.kinds.includes(s.kind))) learn(S, id, K.landmark.level);
    if (d <= K.heath.within && land && lawKey(S, land) === K.heath.land) learn(S, id, K.heath.level);
    for (const c of K.carried) if (d <= c.within && ((c.gear && worn.includes(c.gear)) || (c.follower && S.me.followers.includes(c.follower)))) learn(S, id, c.level); }
  const n = Math.floor((S.me.attr.wits || 0) / K.wits.per); if (n <= 0) return;
  const dark = shuffle(S, near(W, M.at).map(x => x.site).filter(id => know(S, id) < K.wits.level)); dark.sort((a, b) => K.wits.first.includes(W.sites[b].kind) - K.wits.first.includes(W.sites[a].kind));
  for (const id of dark.slice(0, n)) learn(S, id, K.wits.level); }
// The effect ['reveal', { n, within, level, kind }]: n sites within so many moves of you that you know less of are raised to `level` (2 their kind, 3 what they hold).
// With `kind` (a kind of site, a sort of service, or 'fights') the nearest of that kind are shown. Without it, any of them. Returns the sites, or null where there is no map.
function reveal(S, o) { o = o || {}; const M = S.map, W = worldOf(S); if (!M || !W) return null; const lvl = o.level || 2, k = o.kind || null, fit = s => !k || s.kind === k || s.sub === k || (k === 'fights' && FIGHTS.includes(s.kind));
  let ids = [...within(W, o.from != null ? o.from : M.at, o.within || 4).keys()].filter(id => know(S, id) < lvl && fit(W.sites[id])); if (!k) ids = shuffle(S, ids);
  ids = ids.slice(0, o.n || 1); for (const id of ids) learn(S, id, lvl); return ids; }
// The level of the enemy a site holds, as the fight begins: what land.js deals (the grade of the land, and more for a stronger enemy or a lord), how much all enemies have grown,
// and what the law of the land has added to its lord.
const foeLevel = (S, s, d) => { const land = landOf(worldOf(S), s.land), L = ruleOf(S, land), l = land && S.map.lands[land.id]; return (d.level || 0) + growth(S) + (s.kind === 'lord' && L.bossUp && l ? L.bossUp(S, l.vars) : 0); };

// ---- lords with a seat of their own ----
// W.lords, { [seat]: enemy }, comes from the map. Such a lord holds that seat in every run (land.js deals it there and nowhere else), and people know of it:
// every town of the seat's realm, and the KNOW.lords.nearest towns that lie the fewest moves from the seat.
const namedAt = (W, id) => { const f = (W.lords || {})[id]; return f && Fight.FOES[f] ? f : null; };
const TELLERS = new WeakMap();   // by the world: [{ seat, towns: Set }]
function tellers(W) { let T = TELLERS.get(W); if (T) return T; T = Object.keys(W.lords || {}).map(Number).filter(id => W.sites[id] && namedAt(W, id)).map(seat => { const at = W.sites[seat].realm, towns = new Set(); let n = 0;
    for (const id of within(W, seat, Infinity).keys()) { const s = W.sites[id]; if (s.kind === 'town' && (n++ < KNOW.lords.nearest || (at >= 0 && s.realm === at))) towns.add(id); } return { seat, towns }; }); TELLERS.set(W, T); return T; }
// the seats a town tells of, the nearest first, for the page: [{ site, name, land, foe, who, title, level, days, past, down }]. Days is the shortest way from the town, or null. Where every
// way leads through the seat of another lord, `past` names those seats
function lordsKnown(S, town) { const W = worldOf(S); if (!S.map || !W || !D.land) return []; return tellers(W).filter(t => t.towns.has(town)).map(({ seat }) => { const s = W.sites[seat], land = landOf(W, s.land), d = dealt(S, s), free = wayBetween(S, town, seat), way = free || wayBetween(S, town, seat, true), past = free || !way ? [] : way.sites.filter(i => i !== seat && heldSeat(S, W.sites[i])).map(i => W.sites[i].name || 'a seat'), E = Fight.FOES[d.foe], l = S.map.lands[s.land];
    return { site: seat, name: s.name || 'the seat', land: land ? land.name : null, foe: d.foe, who: E.fig || null, title: d.called || E.name, level: foeLevel(S, s, d), days: way ? way.days : null, past, down: !!S.map.done[seat] || !!(l && l.lordDown) }; }).sort((a, b) => (a.days == null) - (b.days == null) || a.days - b.days || a.site - b.site); }

// What the player knows of a site, for the map's panel. `holds` is what land.js deals there, once it is known. `named`: the seat of a lord who holds it in every run.
function sight(S, id) { const W = worldOf(S), M = S && S.map, s = W && W.sites[id]; if (!s) return null; const lvl = know(S, id), land = landOf(W, s.land), l = land && M.lands[land.id];
  const o = { site: id, level: lvl, here: id === M.at, done: !!M.done[id], way: ways(S).find(x => x.site === id) || null, kind: null, sub: null, name: null, holds: null, foeLevel: null,
    land: land ? { id: land.id, name: land.name, kind: land.kind, grade: D.land ? D.land.gradeOf(land) : 1, law: lawWords(lawKey(S, land)), second: isSecond(S, land), entered: l ? l.entered : 0, lordDown: !!(l && l.lordDown) } : null };
  if (lvl >= 2) { o.kind = s.kind; o.sub = s.sub || null; o.name = s.name || null; }
  if (lvl >= 3 && D.land) { o.holds = dealt(S, s); if (o.holds.foe) o.foeLevel = foeLevel(S, s, o.holds); if (s.kind === 'lord') o.named = !!namedAt(W, id); }
  o.errands = openErrands(S).filter(e => e.to === id || (e.at === id && (e.found || lvl >= 3)) || (!e.found && e.at != null && know(S, e.at) < 3 && errandMaybe(S, e).includes(id))).map(e => errandView(S, e)); o.favour = favourOf(S, id);
  const K = land && D.land && D.land.kind(landData(), lawKey(S, land)); o.people = K && !K.one ? D.land.people(W, s.realm, landData()) : [];   // the people of the realm (land.js), whom about 1 fight in 3 there is against
  return o; }

// ---- how strong enemies are, for the page ----
const GROWTH_RULE = `Enemies grow stronger with what you do. ${GROWTH.per} points are 1 level.\nA won fight gives ${GROWTH.fight} points, a beaten lord ${GROWTH.lord}. An event, a cache, or a crossing gives ${GROWTH.other}.\nWalking, camping, and buying give none.\nThe stronger the enemies grow, the more often a harder kind of enemy takes the place of a simple one.`;
// { levels: how many every enemy has grown, points, text, rule }
function strength(S) { const M = S && S.map; if (!M) return null; const n = growth(S); return { levels: n, points: M.grown || 0, text: n ? `All enemies are ${plural(n, 'level')} stronger than at the start.` : 'Enemies are as strong as at the start.', rule: GROWTH_RULE }; }
// What the level of the enemy at a site is made of: { level, parts: [{ n, why }] }. Null where no fight is known.
function levelOf(S, id) { const o = sight(S, id); if (!o || o.foeLevel == null) return null; const s = worldOf(S).sites[id], land = landOf(worldOf(S), s.land), base = s.level || 0, up = o.holds.up || 0, all = growth(S), more = o.foeLevel - base - up - all, G = D.land.GRADES[D.land.gradeOf(land)], hunt = o.errands.find(e => e.kind === 'hunt' && e.level != null);
  const parts = [{ n: all, why: 'from what you have done' }, { n: base, why: `from this land (${G})` }]; if (up) parts.push({ n: up, why: s.kind === 'lord' ? 'for a lord' : 'for a stronger enemy' }); if (more) parts.push({ n: more, why: 'from the levels of the mine you have won' }); if (hunt) parts.push({ n: hunt.level - o.foeLevel, why: 'for the enemy of your errand' });
  return { level: parts.reduce((t, p) => t + p.n, 0), parts }; }

// ---- days ----
// The days pass, and a promise whose last day is over is broken: told in `told`, if given, or on a sheet of its own.
function pass(S, n, told) { const M = S.map; M.day += n; if (ERRANDS.days) for (const e of (M.errands || []).filter(e => M.day > e.last)) breakErrand(S, e.id, 'late', told); }
const tally = S => { const M = S.map, l = landAt(S), kept = S.stats.kept || 0, broken = S.stats.unkept || 0; return { days: M.day, sites: M.dealt, lords: M.lords, moves: M.moves, camps: M.camps, kept, broken, land: l ? l.name : null, score: M.dealt * 3 + M.lords * 25 + kept * 10 + Math.floor(S.stats.coin / 10) }; };

// ---- setting out, moving, making camp ----
function setOut(S, start) { S.phase = 'map'; const M = S.map = { run: S.seed, tune: 2, folk: 5 /* EXPANSION 4D: was 3. WOLFSKIN B: was 4 */, start: start != null ? start : null, at: null, from: null, day: 0, moves: 0, seen: {}, done: {}, lands: {}, shops: {}, told: {}, busy: null, dealt: 0, won: 0, lords: 0, grown: 0, camps: 0, slept: {}, errands: [], favour: {}, boards: {} }, W = worldOf(S);
  if (!W || !W.sites || !D.land) throw new Error('A run on the map needs a world and land.js: Run.use({ world, land }).');
  M.at = W.start != null && typeof W.start === 'object' ? W.start.id : W.start; if (M.start == null) { M.start = M.at; if (typeof D.world === 'function') WORLDS.set(M.run + ':' + M.start, W); } M.laws = W.second = dealLaws(M.run, W);   // EXPANSION 3R: the laws of the lands are dealt
  M.done[M.at] = true; M.seen[M.at] = 4; enterLand(S, W.sites[M.at].land); look(S); return S; }
function enterLand(S, id) { const M = S.map, land = landOf(worldOf(S), id); if (!land) return; const L = ruleOf(S, land); let l = M.lands[id]; if (!l) { l = M.lands[id] = { vars: {}, entered: 0, lordDown: false }; if (L.init) L.init(S, l.vars, land); } l.entered++; if (L.enter) L.enter(S, l.vars, land); }
function leaveLand(S, id) { const M = S.map, land = landOf(worldOf(S), id), l = M.lands[id]; if (!land || !l) return; const L = ruleOf(S, land); if (L.leave) L.leave(S, l.vars, land);
  if (S.carry.noDread === 1) delete S.carry.noDread; else if (S.carry.noDread) S.carry.noDread = 1; }   // no Dread: it holds through the next land you enter, then ends
function move(S, to) { const M = S.map, W = worldOf(S), a = W.sites[M.at].land, b = W.sites[to].land; if (a !== b) leaveLand(S, a); M.at = to; if (a !== b) enterLand(S, b); }
// The ways that lead from where you stand: the neighbouring site, the way and its days, and what you know of the site.
function ways(S) { const W = worldOf(S), M = S && S.map; if (!W || !M) return []; return near(W, M.at).map(({ site, edge }) => { const e = W.edges[edge], s = W.sites[site], k = know(S, site);
    return { site, edge, way: e.kind || 'road', days: daysOf(S, e), known: k, kind: k >= 2 ? s.kind : null, sub: k >= 2 ? s.sub || null : null, name: k >= 2 ? s.name || null : null, done: !!M.done[site], land: s.land }; }); }
// You go to a neighbouring site. The days of the way pass, you see what can be seen from there, and what the site holds is laid before you.
function travel(S, id) { const M = S && S.map; if (!M || !idleNow(S)) return false; const w = ways(S).find(x => x.site === id); if (!w) return false; const out = [], knew = know(S, id) >= 3;
  pass(S, w.days); M.from = M.at; M.moves++; S.note = out; move(S, id); coMoved(S, w, out); learn(S, id, 2); look(S);
  // Arriving anew changes nothing at a site. What was taken there comes back with its new offers (freshen), not with a new visit.
  const kept = errandsArrive(S, id);                                                                   // a promise that ends here is kept, or what was lost is found, before the site's own business
  if (M.done[id] && heldAgain(S, id)) { M.busy = { site: id, knew: true }; if (kept) M.busy.kept = true; if (!S.modal) siteStep(S); return true; }   // somebody else holds a site you emptied: the fight begins as at any site held by enemies
  if (M.done[id]) return true;                                                                         // dealt with: you pass freely. A town or a service is entered again with visit()
  M.busy = { site: id, knew }; if (kept) M.busy.kept = true; if (!S.modal) siteStep(S); return true; }
// ---- camp ----
// On a site you have dealt with you may make camp for as many nights as you choose, until you are healed. Each night may bring an attack, which ends the camp. There is no camp in a town.
const campOff = S => !S || !S.map ? 'There is no map.' : !idleNow(S) ? 'You cannot make camp now.' : coNoCamp(S) ? coNoCamp(S) : siteAt(S).kind === 'town' && !liveGone(S) ? 'You cannot camp in a town. Here you heal at an inn or a healer.' : !S.map.done[S.map.at] ? 'You can make camp only on a site you have dealt with.' : !campNights(S) ? (S.carry.noHeal ? carryWords(S, 'noHeal') : 'Your Health and Nerve are full.') : null;
const nightly = S => S.carry.noHeal ? 0 : Math.ceil(S.me.max / CAMP.part) + (S.me.kit.camp || 0) + (api.nightHeal ? api.nightHeal(S) : 0);          // the Health a night heals (nightHeal: THE REALMS)
const campNights = S => { const m = S.me, a = nightly(S); return Math.max(a ? Math.ceil((m.max - m.body) / a) : 0, Math.ceil((m.nerveMax - m.nerve) / CAMP.nerve)); };   // the nights until Health and Nerve are full
const raiders = S => { const L = law(S), ids = D.land.raiders(worldOf(S), siteAt(S), landData(), growth(S)); return L.foe ? [L.foe(S, { type: 'camp' }, ids[0])].filter(Boolean) : ids; };   // who may attack a camp here: nobody in a hall whose one enemy is slain
const sleptAt = S => (S.map.slept && S.map.slept[S.map.at]) || 0;
// the chance in 100 of an attack in the next night here, after `more` nights beside those camped already
function nightRisk(S, more) { if (!raiders(S).length) return 0; return Math.max(0, Math.min(CAMP.most, CAMP.risk[D.land.gradeOf(landAt(S))] + CAMP.more * (sleptAt(S) + (more || 0)) - (S.me.kit.watch || 0) + (S.me.kit.lure || 0))); }
// The choice a camp is, for the page: { off, heal, watch: [{ name, n }], risk (the first night, in 100), slept, why, nights: [{ n, days, body, nerve, risk, chance (that you are attacked before the end, in 100), late: [errands whose last day passes] }] }.
function campPlan(S) { const off = campOff(S); if (off) return { off, nights: [] }; const m = S.me, a = nightly(S), N = campNights(S), nights = []; let safe = 1;
  for (let n = 1; n <= N; n++) { const risk = nightRisk(S, n - 1); safe *= 1 - risk / 100; nights.push({ n, days: n * CAMP.days, body: Math.min(m.max, m.body + a * n), nerve: Math.min(m.nerveMax, m.nerve + CAMP.nerve * n), risk, chance: 100 * (1 - safe), late: openErrands(S).filter(e => ERRANDS.days && S.map.day + n * CAMP.days > e.last).map(e => errandView(S, e).title) }); }
  const watch = Object.values(m.gear).map(id => D.gear[id]).concat(m.followers.map(id => D.followers[id]), m.traits.map(id => D.traits[id])).filter(x => x && x.kit && x.kit.watch).map(x => ({ name: x.name, n: x.kit.watch }));
  return { off: null, heal: a, risk: nightRisk(S), slept: sleptAt(S), watch, nights, noHeal: S.carry.noHeal ? carryWords(S, 'noHeal') : null,
    why: !raiders(S).length ? 'Nobody is left here to attack you.' : `Each night takes 1 day and heals ${a} Health and ${CAMP.nerve} Nerve.\nAn attack ends the camp. You keep what you have healed until then. The fight pays only a little coin.\nThe risk is ${CAMP.risk[1]}% a night in a Quiet land, ${CAMP.risk[2]}% in a Dangerous land, and ${CAMP.risk[3]}% in a Deadly land. It rises by ${CAMP.more}% with every night at the same site.` }; }
// You camp for so many nights, or until you are healed. All of it is told on one sheet. If you are attacked, the fight begins when the sheet is closed.
function camp(S, nights) { if (campOff(S)) return false; const M = S.map, m = S.me, N = campNights(S), n = Math.max(1, Math.min(N, nights == null ? N : nights | 0)), was = { body: m.body, nerve: m.nerve }, told = [], lost = []; let k = 0, foe = null; if (!M.slept) M.slept = {};
  while (k < n && !foe) { const risk = nightRisk(S), by = raiders(S); k++; M.slept[M.at] = sleptAt(S) + 1; pass(S, CAMP.days, lost); if (risk > 0 && rand(S) * 100 < risk) { foe = pick(S, freshOf(S, by)); break; } heal(S, nightly(S), []); m.nerve = Math.min(m.nerveMax, m.nerve + CAMP.nerve); coNight(S, lost); }
  M.camps++; if (m.body > was.body) told.push({ k: 'body', n: m.body - was.body }); if (m.nerve > was.nerve) told.push({ k: 'nerve', n: m.nerve - was.nerve }); const E = foe ? Fight.FOES[foe] : null, slept = foe ? k - 1 : k;
  if (foe) S.pending = { n: { type: 'camp', foe, lvl: levelNow(S), pays: D.land.pays('camp', 0, D.land.gradeOf(landAt(S))), asked: true } };
  push(S, { kind: 'result', camp: true, how: foe ? 'attacked' : 'rested', title: foe ? 'Your camp is attacked' : 'You break camp', who: foe ? E.fig || null : null, foe, nights: k,
    text: foe ? `${E.name} ${E.plural ? 'attack' : 'attacks'} you in ${k === 1 ? 'the first night' : `night ${k} of ${n}`}. ${slept ? `You camped for ${plural(slept, 'night')} before that.` : 'You healed nothing.'} The fight begins when you go on.` : `You camped for ${plural(k, 'night')}. Nobody attacked you.`, out: told.concat(lost) }); return true; }
// A town or a service you have dealt with can be entered again while you stand on it, and so can a door you left shut. What is sold once comes back with the new offers of the place (see “coming back”), not by leaving and arriving.
// A site you stand on that is not dealt with holds a door you left shut: you may go to the door again.
const visitOff = S => { if (!S || !S.map || !idleNow(S)) return 'You cannot enter now.'; const s = siteAt(S); return S.map.done[s.id] && s.kind !== 'town' && s.kind !== 'service' ? 'There is nothing to enter here.' : null; };
function visit(S) { if (visitOff(S)) return false; S.map.busy = { site: S.map.at, again: true }; siteStep(S); return true; }
// In a town: open one of its services. Leaving the service leads back to the town.
function shop(S, i) { const X = S.modal; if (!S.map || !X || X.kind !== 'town') return false; const s = X.shops[i]; if (!s || !D.services[s.id]) return false; S.modal = Object.assign(shopSheet(S, X.site, s), { town: X }); return true; }
// For tests and the development page: you stand on a site at once, and no days pass. With `meetIt`, what the site holds is laid before you as on arrival.
function jump(S, id, meetIt) { const M = S && S.map, W = worldOf(S); if (!M || !W || !W.sites[id] || !idleNow(S)) return false; M.from = M.at; move(S, id); learn(S, id, 2); look(S); if (meetIt) { const kept = errandsArrive(S, id); if (!M.done[id]) { M.busy = { site: id, knew: false }; if (kept) M.busy.kept = true; if (!S.modal) siteStep(S); } } return true; }
// Where you stand, for the page: the site, its land and law, and what you may do there.
function standing(S) { const M = S && S.map, W = worldOf(S); if (!M || !W) return null; const s = W.sites[M.at], land = landOf(W, s.land), l = land && M.lands[land.id];
  return { site: s.id, kind: s.kind, sub: s.sub || null, name: s.name || null, done: !!M.done[s.id], busy: !!M.busy, land: land ? { id: land.id, name: land.name, kind: land.kind, law: lawWords(lawKey(S, land)), second: isSecond(S, land), vars: l ? l.vars : {}, entered: l ? l.entered : 0, lordDown: !!(l && l.lordDown) } : null, level: siteLevel(S), campOff: campOff(S), visitOff: visitOff(S), again: visitOff(S) ? null : !M.done[s.id] ? 'door' : s.kind }; }

// ---- a site, resolved step by step. Each step may lay a sheet or begin a fight; advance() comes back here when that is over. ----
const fightItem = (S, d) => { const E = Fight.FOES[d.foe]; return { k: 'fight', foe: d.foe, lvl: 0, rules: [], win: [], text: `A fight against ${E ? E.name : 'the enemy'}.` }; };
function shopSheet(S, site, s) { const M = S.map, key = site + ':' + s.id; if (!M.shops[key]) M.shops[key] = serviceOffers(S, s.id); return { kind: 'shop', title: s.name || D.services[s.id].name, line: s.line || D.services[s.id].line || '', who: s.who || D.services[s.id].who || null, service: s.id, key, offers: M.shops[key] }; }
// an event of a site or a town: a choice with all its options, or one door with its one option, to open or to leave
function layEvent(S, d, from, site) { const e = d.event ? eventById(d.event) : null; if (!e) return false;
  if (d.option != null && d.door) { const note = {}, door = Object.assign({}, d.door, { fx: settle(S, d.door.fx, true, false, note) }); if (note.foul) door.foul = true;
    push(S, { kind: 'doors', title: from || e.name, ids: [door.id], doors: [door], reveal: !!((site && S.map.busy && S.map.busy.knew) || S.me.kit.doors), leave: true, site: !!site }); }
  else push(S, recalled(S, e, Object.assign(eventModal(e, from), { options: d.options || e.options })));   // recalled: EXPANSION 3A
  return true; }
// what a town has told, in words: 'You are told the kind of 4 sites: 2 enemies, 1 cache, and 1 healer.'
function toldWords(S, told) { if (!told.length) return 'Nobody here knows of a site that you do not know already.'; const W = worldOf(S), n = {}, key = s => s.kind === 'service' && SITE_WORDS[s.sub] ? s.sub : s.kind; for (const t of told) { const k = key(W.sites[t.site]); n[k] = (n[k] || 0) + 1; }
  const parts = Object.keys(n).map(k => `${n[k]} ${SITE_WORDS[k] ? SITE_WORDS[k][n[k] === 1 ? 0 : 1] : n[k] === 1 ? 'site' : 'sites'}`), deep = told.filter(t => t.level >= 3).length, all = parts.length > 2 ? parts.slice(0, -1).join(', ') + ', and ' + parts[parts.length - 1] : parts.join(' and ');
  return `You are told the kind of ${plural(told.length, 'site')}: ${all}. ${told.length === 1 ? 'It is' : 'They are'} shown on the map.${deep ? ` You are also told what ${deep} of them ${deep === 1 ? 'holds' : 'hold'}.` : ''}`; }
// Before the fight against the lord of a land you stand at the gate of the seat, and you see who holds it and at what level. You may still turn back.
function gate(S, site, foe, d, b) { const E = Fight.FOES[foe];
  push(S, { kind: 'event', gate: true, from: b.kept ? 'Your errand ends at the gate' : 'At the gate', title: site.name || 'The seat of a lord', who: E.fig || null, foe, text: `This seat is held by ${(d.called || E.name).replace(/^The /, 'the ')}, at level ${foeLevel(S, site, d)}. If you go in, the fight against the lord of this land begins, and you cannot yield to the lord of a land. You may turn back at the gate.`,
    options: [opt('Turn back', 'You go back to the site you came from. No more days pass.', [['law', 'back']], ''), opt('Go in', null, [], '', { gives: [fightItem(S, { foe })] })] }); }
const nobody = (S, title) => push(S, { kind: 'result', title: title || 'Nobody is here', text: 'Nobody is here, and nothing happens.', out: [] });
function meet(S, site, b) { const M = S.map, id = site.id, k = site.kind, L = law(S), l = M.lands[site.land], d = dealt(S, site), land = landAt(S);
  if (k === 'town' || k === 'service') { const news = newsAt(S, id); if (news) b.news = news; freshen(S, id); }   // coming back: in a new period of won fights, new offers. The sheet says what is new (returnHere)
  const hunt = k === 'fight' ? openErrands(S).find(e => ERRANDS.kinds[e.kind].keep === 'win' && e.to === id) : null;
  if (hunt) { learn(S, id, 3); b.fight = true; b.hunt = hunt.id; return; }   // the enemy of a hunt: no price buys this fight off
  if (FIGHTS.includes(k)) { learn(S, id, 3); if (k === 'lord' && l && l.lordDown) return push(S, { kind: 'result', title: site.name || 'An empty seat', text: 'The lord of this land is beaten. Nobody holds this seat.', out: [] });
    b.fight = true; const price = k === 'fight' && L.buyOff ? L.buyOff(S) : null, foe = L.foe ? L.foe(S, { type: 'fight' }, d.foe) : d.foe, E = Fight.FOES[foe];
    if (k === 'lord' && E) return gate(S, site, foe, d, b);
    if (price != null && E && S.me.coin >= price) push(S, { kind: 'event', from: land.name, title: lawWords(lawKey(S, land)).name, who: E.fig || null, foe, text: `${E.name} ${E.plural ? 'bar' : 'bars'} your way. Under the law of this land you may pay ${price} coin, and the enemy lets you pass. The price rises by ${BUY_OFF.more} coin each time you pay it in this land.`, options: [
      opt(`Pay ${price} coin`, 'You do not fight. This site pays no coin and no cards.', [['coin', -price], ['law', 'bought']], 'The coin is counted, and you are waved through.', { need: { coin: price } }), opt('Fight', null, [], '', { gives: [fightItem(S, { foe })] })] });
    return; }
  if (k === 'crossing') { learn(S, id, 3); b.fight = true; const foe = L.foe ? L.foe(S, { type: 'gate' }, d.foe) : d.foe, E = Fight.FOES[foe];
    if (d.toll && E && !coToll(S, d)) push(S, { kind: 'event', from: 'A crossing', title: d.title || 'A crossing', who: d.who || E.fig || null, foe: d.foe, text: `A toll of ${d.toll.coin} coin is asked here. You pay it once, and the crossing is free for the rest of the run. You may fight ${E.name} instead, or turn back.`, options: [
      opt('Pay the toll', null, [['coin', -d.toll.coin], ['law', 'pass']], 'You pay, and you cross.', { need: { coin: d.toll.coin } }), opt(`Fight ${E.name}`, null, [], '', { gives: [fightItem(S, { foe })] }),
      opt('Turn back', 'You go back to the site you came from. No more days pass.', [['law', 'back']], '')] });
    return; }
  if (k === 'event') { if (d.option == null) learn(S, id, 3); if (!layEvent(S, d, land ? land.name : null, true)) nobody(S, d.title); return; }
  if (k === 'service') { learn(S, id, 3); const s = (d.shops || [])[0]; if (s && D.services[s.id]) push(S, shopSheet(S, id, s)); else nobody(S, d.title); return; }
  if (k === 'town') { learn(S, id, 3); for (const t of tellers(worldOf(S))) if (t.towns.has(id)) learn(S, t.seat, KNOW.lords.level); const size = KNOW[d.sub] ? d.sub : 'village', r = KNOW[size]; let told = [];
    const first = !b.again && !M.told[id]; if (first) { M.told[id] = true; const ids = reveal(S, { n: r.n, within: r.within, level: r.level, from: id }); ids.slice(0, r.holds).forEach(x => learn(S, x, 3)); told = coTown(S, id, r, b, ids.map((x, i) => ({ site: x, level: i < r.holds ? 3 : r.level }))); if (d.event) layEvent(S, d, site.name || d.title, false); }
    boardOf(S, id); push(S, { kind: 'town', title: site.name || d.title || 'A town', size, site: id, line: d.holds || '', shops: (d.shops || []).filter(s => D.services[s.id]), told, first, said: first ? toldWords(S, told) + (b.co ? ' ' + b.co : '') : 'This town has told you what it knows.', rule: r.text }); return; }
  if (k === 'cache') { learn(S, id, 3); if (d.cache && d.cache.fx) open(S, { reward: d.cache.fx, title: d.title || 'A cache', text: d.holds || '' }); return; } }
function siteFight(S, site, d, b) { const e = b && b.hunt != null ? errandById(S, b.hunt) : null, h = e && Fight.FOES[e.foe] ? e : null;   // a hunt: the enemy it names, so many levels stronger, under the name the errand gave
  return openFight(S, Object.assign({ type: d.role === 'boss' ? 'boss' : d.role === 'guard' ? 'gate' : 'fight', role: site.kind, foe: h ? h.foe : d.foe, lvl: (d.level || 0) + growth(S) + (h ? ERRANDS.kinds[h.kind].up || 0 : 0), term: h ? null : d.term || null, pays: d.pays || null, site: site.id, called: h ? null : d.called || null }, h ? { errand: h.id, name: h.band ? h.band[0].toUpperCase() + h.band.slice(1) : null } : null)); }
function siteStep(S) { const M = S.map, b = M.busy; if (!b) return; const site = worldOf(S).sites[b.site], id = site.id, L = law(S);
  if (b.back) { M.busy = null; if (M.from != null && M.from !== M.at) { const to = M.from; M.from = null; move(S, to); } return; }      // you yielded or turned back: you stand where you came from, and the site is as it was
  if (!b.met) { b.met = true; meet(S, site, b); if (S.modal || S.fight || S.pending) return; }
  if (b.fight && !b.free && !b.begun) { b.begun = true; siteFight(S, site, dealt(S, site), b); if (S.modal || S.fight || S.pending) return; }
  if (b.left) { M.busy = null; return; }                                                                                              // a door left shut: you may come back to it
  if (RETURN.kinds.includes(site.kind) && b.begun && !b.noted) { b.noted = true; if (S.ctx && S.ctx.site === id) fledWords(S, S.ctx, b.how); }   // the living land: a won fight empties the site, if the end of the fight has not said so already
  if (!M.done[id]) { M.done[id] = true; M.seen[id] = 4; M.dealt++; if (!b.won && GROWTH.others.includes(site.kind)) grow(S, GROWTH.other); if (L.went && !b.fight) { L.went(S, site); if (S.modal) return; } }
  if (b.lord && !b.parted) { b.parted = true; const land = landAt(S), P = land && lawPlace({ kind: land.kind, second: isSecond(S, land) }), X = L.parting ? L.parting(S) : null; if (X) { push(S, Object.assign({ kind: 'event', title: (P && P.parting && P.parting.name) || 'The lord is beaten', parting: true }, X)); return; } }
  if (b.lord && !b.seated && api.seatAsk) { b.seated = true; if (api.seatAsk(S)) return; }   // THE REALMS (added line): the seat is empty, and you say who gets the land (realms.js)
  M.busy = null; }
// the lord of the land you stand in is beaten: the land's parting choice is owed, and no seat of this land is held any more
function lordFalls(S) { const M = S.map, land = landAt(S), l = land && M.lands[land.id]; if (!l || l.lordDown) return; l.lordDown = true; M.lords++; if (M.busy) M.busy.lord = true; }
const walkOn = (S, X) => { if (S.map && S.map.busy && X.site) S.map.busy.left = true; };
// deeds every land knows, for the effect ['law', deed]
const DEEDS = { pass(S) { if (S.map.busy) S.map.busy.free = true; }, back(S) { if (S.map.busy) S.map.busy.back = true; } };

// ---- the laws of the lands: what each of the twelve changes ----
// The counters of a land (vars) are kept for the whole run in S.map.lands and are not reset when you leave and come back.
// The fight at the seat of the land's lord is n.type 'boss', the guard of a crossing is 'gate', every other fight is 'fight'.
// Hooks: init(S, v, land) once in a run · enter(S, v) and leave(S, v) each time the border is crossed · terms(S, n, t) · foe · before · after(S, F, how, c, out)
//        went(S, site) when a site that is not a fight is dealt with · parting(S) once, when the lord is beaten · buyOff(S) · fare · pays · empty · bossUp · do { deeds }
const won = how => how === 'slain' || how === 'broke';
const LAND = {
  'market-town': { init(S, v) { v.bought = 0; }, buyOff: S => BUY_OFF.first + BUY_OFF.more * (landVars(S).bought || 0),
    terms(S, n, t) { if (n.type === 'boss') { if (landVars(S).bought) t.foeGuard = 14; else t.breakMore = 7; } },
    parting(S) { return { text: 'The lord of the market is beaten, and the market is closing. 3 things from the stalls are offered once more, each at half its price.', options: [opt('See what is left', 'A shop opens with 3 things at half price.', [['law', 'closing']], ''), opt('Walk on', null, [], 'The shutters come down behind you.')] }; },
    do: { bought(S) { const v = landVars(S); v.bought = (v.bought || 0) + 1; if (S.map.busy) S.map.busy.free = true; },
      closing(S) { const g = drawGear(S, { n: 1, tier: [0, 2] })[0], c = drawCards(S, { n: 2 }), offers = c.map(x => ({ ware: 'card', id: x.id, price: Math.ceil(cardPrice(x) / 2), once: true })).concat(g ? [{ ware: 'gear', id: g, price: Math.ceil(gearPrice(g) / 2), once: true }] : []);
        push(S, { kind: 'shop', title: 'The closing bell', line: 'Each thing here costs half its usual price.', offers }); } } },
  // Answered in kind: each of your attacks deals EDGE more damage, and each attack card you play costs you COST Health (fight.js: terms.edge, terms.penance).
  // The lord is under the same law, and pays more for it. A run saved under the earlier law of this land (stations) keeps what it counted in vars: nothing reads it.
  'pilgrim-road': { edge: 3, cost: 1, lordCost: 3,
    terms(S, n, t) { const L = LAND['pilgrim-road']; t.edge = (t.edge || 0) + L.edge; t.penance = L.cost; if (L.once) t.penanceOnce = true; if (n.type === 'boss') { t.extraHit = (t.extraHit || 0) + L.edge; t.foePenance = L.lordCost; } },
    parting(S) { return { text: 'The lord of the road is beaten. You may keep the vigil: a night awake on the stones before the shrine.', options: [opt('Keep the vigil', 'You cannot be healed until you have won your next fight.', [['upgrade', { n: 1 }], ['carry', 'noHeal', true]], 'Cold, and long, and you are better for it.'), opt('Sleep', null, [], 'You sleep like the dead, which is a kind of prayer.')] }; } },
  'old-road': { init(S, v) { v.piles = null; v.guard = 0; }, leave(S, v) { v.piles = null; v.guard = 0; },
    terms(S, n, t) { const v = landVars(S); if (v.piles) t.piles = v.piles; if (v.guard) t.guard = v.guard; },
    before(S, n) { const v = landVars(S), k = v.piles ? v.piles.spent.length : 0; return n.type === 'boss' && k ? { kind: 'event', title: 'The last milestone', text: `${plural(k, 'card')} of yours ${k === 1 ? 'is' : 'are'} set aside and ${k === 1 ? 'is' : 'are'} not in your deck for the fight against the lord of this land. You can stop to gather your deck. The enemy attacks you while you do.`,
      options: [opt('Gather the deck', 'Every card of yours is back in your deck for this fight.', [['body', -10], ['law', 'gather']], 'You take it on the shoulder, and have every card again.'), opt('March on', null, [], 'With what the road has left you.')] } : null; },
    after(S, F) { const v = landVars(S), ids = l => l.map(c => ({ id: c.id, up: c.up })); v.piles = { draw: ids(F.draw), discard: ids(F.discard.concat(F.hand)), spent: ids(F.spent) }; v.guard = Math.min(15, F.me.guard); },
    parting(S) { const a = drawCards(S, { n: 1, tier: [0, 0] }), b = drawCards(S, { n: 1, tier: [1, 1] }), c = drawCards(S, { n: 3, tier: [0, 1] }).filter(x => ![a[0], b[0]].some(y => y && y.id === x.id)).slice(0, 1), cards = a.concat(b, c);
      return { text: `Under the last milestone travellers leave the cards they are tired of carrying. ${plural(cards.length, 'card')} lie there. You may leave 1 card of your own for good and take 1 of them.`, options: [opt('Leave a card and take one', 'A Burden cannot be left here.', [['law', 'swap', cards]], '', { need: { card: {} },
        gives: [{ k: 'remove', n: 1, burden: false, type: null, text: 'Choose 1 card in your deck. It stays here for the rest of the run.' }, { k: 'cards', n: cards.length, ids: cards.map(x => x.id), text: `Then you may add 1 of these ${cards.length} cards to your deck.` }] }), opt('Leave it be', null, [], 'Somebody else’s luck.')] }; },
    do: { gather(S) { landVars(S).piles = null; }, swap(S, out, cards) { cards = cards || drawCards(S, { n: 3, tier: [0, 1] }); push(S, { kind: 'deck', why: 'leave', n: 1, title: 'Leave one under the stone', must: false, then: [['law', 'took', cards]] }); }, took(S, out, cards) { push(S, { kind: 'cards', title: 'Under the milestone', cards }); } } },
  // Nothing where it was: every round 1 card in your hand costs 1 Effort less and 1 other costs 1 more (fight.js: terms.drift). Against the lord 2 cards cost more.
  // A run saved under the earlier law of this land may hold 2 attributes exchanged (vars.swap): they change back once, when the land is entered or left.
  'standing-stones': { enter(S, v) { LAND['standing-stones'].back(S, v); }, leave(S, v) { LAND['standing-stones'].back(S, v); },
    back(S, v) { if (!v || !v.swap) return; const [x, y] = v.swap, a = S.me.attr, t = a[x] || 0; a[x] = a[y] || 0; a[y] = t; v.swap = null; refresh(S); },
    terms(S, n, t) { t.drift = n.type === 'boss' ? 2 : 1; },
    parting(S) { const a = S.me.attr, K = Object.keys(ATTRS), val = k => a[k] || 0, hi = K.reduce((b, k) => val(k) > val(b) ? k : b, K[0]), lo = K.filter(k => k !== hi && val(k) >= 1).reduce((b, k) => b == null || val(k) < val(b) ? k : b, null); if (lo == null) return null;
      return { text: 'The lord of the stones is beaten. As you step out of the ring, it would move one thing more in you, from where you have least to where you have most.', options: [opt('Let the ring move it', null, [['attr', hi, 1], ['attr', lo, -1]], 'Something in you is not where it was.'), opt('Step out as you came', null, [], 'The stones let you. They have time.')] }; },
    do: { swap(S, out, x, y) { const a = S.me.attr, t = a[x] || 0; a[x] = a[y] || 0; a[y] = t; landVars(S).swap = [x, y]; refresh(S); coRoom(S, out); }, keep(S) { landVars(S).swap = null; } } },
  heath: { terms(S, n, t) { t.foeGuard = (t.foeGuard || 0) + 6; if (n.type === 'boss') t.foresee = 3; },
    parting(S) { return { text: 'The lord of the heath is beaten, and night comes on. Nothing hides on the heath, and that includes you.', options: [opt('Sleep', null, [['heal', 8], ['nerve', 9]], 'Gorse roots burn slow. You wake before the fire is out.'), opt('Walk through the night', null, [['carry', 'gateIdle', true]], 'You come upon your next enemy before the watch is set.')] }; } },
  ferry: { init(S, v) { v.fares = []; }, pays: true,
    fare(S, price) { const tier = price <= 12 ? 0 : price <= 25 ? 1 : 2, ok = S.me.deck.some(c => !c.bound && Fight.def(c).type !== 'burden' && Fight.def(c).tier >= tier); return { tier, label: ['A card of yours', 'An Uncommon card or better', 'A Rare card or better'][tier], off: ok ? null : `Costs ${['a card', 'an Uncommon card or better', 'a Rare card or better'][tier]}.` }; },
    terms(S, n, t) { const v = landVars(S); if (n.type === 'boss' && v.fares && v.fares.length) t.deck = v.fares.map(c => c.id).filter(id => Fight.CARDS[id] && Fight.CARDS[id].fx); },
    parting(S) { const v = landVars(S); if (!v.fares.length) return { text: 'You paid no card as a fare in this land, so the ferryman’s chest stays shut.', options: [opt('Walk on', null, [], 'The chest is already back under the thwart.')] };
      const mine = v.fares.slice(-2).map(c => ({ id: c.id, up: c.up })), rare = drawCards(S, { n: 1, tier: [2, 2], school: 'open' }), more = drawCards(S, { n: 2, tier: [0, 1] }), cards = mine.concat(rare, more).filter((c, i, all) => all.findIndex(x => x.id === c.id) === i);
      return { text: 'The ferryman’s chest holds every card taken as a fare. The last cards you paid are on top.', options: [opt('Take one card from the chest', null, [['law', 'chest', cards]], '', { gives: [{ k: 'cards', n: cards.length, ids: cards.map(c => c.id), ups: cards.map(c => !!c.up), text: `You may add 1 of these ${cards.length} cards to your deck.` }] }), opt('Leave it shut', null, [], 'Few do.')] }; },
    do: { paid(S, out, a, b) { const j = b != null ? b : a, v = landVars(S), X = S.queue.find(m => m && m.kind === 'shop'), o = X && X.offers && X.offers[j]; if (v.fares && S.picked) v.fares.push(S.picked); if (!o) return; if (o.once || o.ware) o.used = true; else { if (heals(o.fx)) o.taken = true; o.fx = settle(S, o.fx, false, true); } },
      chest(S, out, cards) { if (cards && cards.length) push(S, { kind: 'cards', title: 'The ferryman’s chest', cards }); } } },
  garrison: { terms(S, n, t) { t.maxPlays = 3; t.roundGuard = 5; if (n.type === 'boss') t.allyHits = 4; },
    parting(S) { const n = (S.me.attr.presence || 0) >= 4 ? 4 : 3; return { text: `The lord of the garrison is beaten, and what was his is shared by lot. 6 lots go into a helmet. 2 give a choice of gear, 2 give 10 coin each, and 2 are blank. You draw ${n} of them. With Presence 4 or more you draw 4.`, options: [opt('Draw', null, [['law', 'lots', n]], 'The helmet goes round.')] }; },
    do: { lots(S, out, n) { for (const x of shuffle(S, ['gear', 'gear', 'coin', 'coin', 'blank', 'blank']).slice(0, n)) { if (x === 'coin') apply(S, [['coin', 10]], out); else if (x === 'gear') apply(S, [['gears', { n: 2, tier: [0, 2], title: 'Your lot' }]], out); else out.push({ say: 'A blank lot. It gives nothing.' }); } } } },
  'fallen-hall': { init(S, v, land) { const K = Fight.FOES['revenant-knight'], body = 90 + (K ? K.body[1] : 8) * ((land.level || 0) + growth(S)); Object.assign(v, { body, max: body, hex: 0, fear: 0, met: 0, down: false }); }, pays: false,
    foe(S, n, foe) { return landVars(S).down ? null : Fight.FOES['revenant-knight'] ? 'revenant-knight' : foe; }, empty: () => 'The Revenant Knight is slain. There is no fight here.',
    terms(S, n, t, foe) { if (sought(n) && foe !== 'revenant-knight') return; const v = landVars(S); Object.assign(t, { body: v.body, max: v.max, hex: v.hex, fear: v.fear, noBreak: true, noYield: true }); if (n.type !== 'boss') t.leaveAfter = 3; },
    after(S, F, how, c, out) { const v = landVars(S), f = F.foe; if (f.id !== 'revenant-knight' || v.down) return; if (c.kind !== 'camp') v.met++; v.body = Math.max(1, f.body); v.hex = f.hex; v.fear = f.fear; if (how !== 'slain') return;
      v.down = true; apply(S, [['coin', (12 + 2 * f.lvl) * (c.kind === 'boss' ? Math.max(0, v.met - 1) : v.met)]], out); if (c.kind === 'boss') return;
      out.push({ say: `The Revenant Knight is slain. You are paid for all ${plural(v.met, 'fight')} against this enemy at once.` }); push(S, { kind: 'cards', title: 'Spoils', cards: drawCards(S, { tier: [1, 3], lift: 1 }) });
      S.stats.bosses++; if (S.stats.bosses === 3 || (S.stats.bosses > 3 && S.stats.bosses % 6 === 0)) apply(S, [['school']], out); lordFalls(S); },
    parting(S) { const can = (S.me.attr.will || 0) >= 3 || S.me.followers.some(f => /pilgrim|priest/.test(f)); return { text: 'The Revenant Knight is down. You can give him rest, or take his armour.', options: [
      opt('Say the words that relieve a sentry', 'Needs Will 3, or The Pilgrim or The Hedge-Priest as a follower.', [['mend', 'dread', 'all'], ['carry', 'noDread', true]], 'He lets go of the watch. So does something in you.', { off: can ? null : 'Needs Will 3, or The Pilgrim or The Hedge-Priest as a follower.' }),
      opt('Strip him', null, [['gears', { n: 2, tier: [2, 2], slot: 'body', title: 'His harness' }], ['burden', 'guilt', 1]], 'It comes off in pieces, and so does something of yours.', { foul: true }), opt('Leave him as he lies', null, [], 'You close the door. It does not stay closed.')] }; } },
  battlefield: { terms(S, n, t) { t.noBreak = true; t.noYield = true; if (n.type === 'boss') t.foeHeal = 5; },
    after(S, F, how, c, out) { if (how === 'slain' && c.kind !== 'boss' && c.kind !== 'camp') apply(S, [['gears', { n: 2, tier: [0, 1], title: 'From the fallen' }]], out); },
    parting(S) { const ids = drawGear(S, { n: 2, tier: [1, 1] }).concat(drawGear(S, { n: 1, tier: [2, 2] })); return { text: 'Nobody holds the field now, and good harness lies on the dead. Each piece you take replaces what you carry in its slot.', options: [
      opt('Arm yourself', null, [['law', 'harness', ids]], '', { gives: ids.length ? [{ k: 'gears', n: ids.length, take: Math.min(3, ids.length), ids, text: `You may take up to ${Math.min(3, ids.length)} of these ${plural(ids.length, 'piece')} of gear.` }] : [] }), opt('Leave the dead their own', null, [], 'The crows do not thank you.')] }; },
    do: { harness(S, out, ids) { ids = ids || drawGear(S, { n: 2, tier: [1, 1] }).concat(drawGear(S, { n: 1, tier: [2, 2] })); push(S, { kind: 'gear', title: 'The victor’s harness', ids: ids.slice(), left: 3 }); } } },
  mine: { init(S, v) { v.deepest = 0; }, pay: [8, 16, 32],
    terms(S, n, t) { if (n.type === 'boss' && !S.me.kit.light) t.hidden = true; }, bossUp: (S, v) => (v || landVars(S)).deepest || 0,
    after(S, F, how, c, out) { const v = landVars(S), pay = LAND.mine.pay, at = c.deep || 0; if (!won(how)) return; if (at) { v.deepest = Math.max(v.deepest || 0, at); out.push({ say: `You have won on level ${at} of the mine. The seam pays you ${pay[at - 1]} coin.` }); apply(S, [['coin', pay[at - 1]]], out); }
      if (c.kind === 'boss' || c.kind === 'camp' || (!at && c.site == null) || at >= 3) return;
      push(S, { kind: 'event', title: 'Deeper', text: `You may go down 1 level. That is 1 more fight at once, with no rest before it, against an enemy ${plural(at + 1, 'level')} stronger than the others of this land.`, options: [
        opt('Go down', `Level ${at + 1} of 3.`, [['law', 'down', at + 1]], 'The air gets warmer. That is not a comfort.', { gives: [{ k: 'fight', foe: null, lvl: at + 1, rules: [], text: `A fight against an enemy of this land. The enemy is ${plural(at + 1, 'level')} stronger than the others of this land.`, win: [{ k: 'coin', n: pay[at], text: `The seam pays you ${pay[at]} coin.` }] }] }), opt('Turn back', null, [], 'You have seen enough dark for one day.')] }); },
    parting(S) { const v = landVars(S), last = v.deepest ? LAND.mine.pay[v.deepest - 1] : 0; if (!last) return { text: 'You went down no level of the mine, so the assayer has no ore of yours to work.', options: [opt('Walk on', null, [], 'Daylight is free.')] };
      return { text: `The assayer will work the ore of your deepest level into gear. It costs you the ${last} coin that level paid.`, options: [opt('Have it worked', null, [['coin', -last], ['gears', { n: 2, tier: [2, 2], title: 'Worked from the seam' }]], 'It is still warm when it is handed over.', { need: { coin: last } }), opt('Keep the coin', null, [], 'Counted twice, by both of you.')] }; },
    do: { down(S, out, lvl) { S.pending = { foe: 'local', o: { lvl, deep: lvl } }; } } },
  'ice-road': { init(S, v) { v.hand = []; }, terms(S, n, t) { t.keepHand = true; t.hand = n.type === 'boss' ? 2 : 3; if (n.type === 'boss') t.startHand = landVars(S).hand || []; },
    after(S, F) { landVars(S).hand = F.hand.map(c => c.id); },
    parting(S) { return { text: 'The lord of the ice is beaten. A fire burns on the shore, and your hands come back to you slowly.', options: [opt('Thaw by the fire', 'The card you choose is Held in every fight from now on.', [['heal', 6], ['hold']], 'Your fingers close properly again.'), opt('Keep walking', null, [], 'The cold walks with you a while yet.')] }; } },
  catacomb: { init(S, v) { v.wake = 0; }, terms(S, n, t) { const w = Math.floor((landVars(S).wake || 0) / 3); if (w) { t.extraBody = 12 * w; t.extraHit = 2 * w; } if (n.type === 'boss') t.curseHeals = 4; },
    after(S, F, how, c, out) { const v = landVars(S), was = Math.floor((v.wake || 0) / 3); v.wake = (v.wake || 0) + (F.heavies || 0); if (Math.floor(v.wake / 3) > was) out.push({ say: 'Another of the dead has risen. Every enemy you meet in this land from now on has 12 more Health and deals 2 more damage with each attack.' }); },
    parting(S) { return { text: 'You come up holding a bone of the saint, and three buyers are waiting.', options: [opt('The Bishop’s man', null, [['mend', 'any', 2]], 'He takes it in a silk cloth and does not look at you again.', { need: { burden: 'any' } }), opt('The relic-thief', null, [['coin', 40]], 'He counts it out quickly. He has another buyer already.', { foul: true }),
      opt('The hooded one', null, [['cards', { n: 2, tier: [2, 2], type: 'curse', school: 'any', title: 'What the hooded one gives' }]], 'She does not say what she wants it for.'), opt('Keep it', null, [['max', 3]], 'All three will remember.')] }; } },
};
// EXPANSION 3R begin: the second law of each kind of land. The hooks are those above. What acts inside a fight is a term of the fight (fight.js, "the second laws of the lands"); the words are in data/x3r.js.
// The choice after the lord is beaten is that of the first law where it does not speak of what the first law counted.
{ const same = kind => { const L = LAND[kind], o = {}; if (L.parting) o.parting = L.parting; if (L.do) o.do = L.do; return o; }, boss = n => n.type === 'boss';
  Object.assign(LAND, {
    'market-town-2': Object.assign(same('market-town'), { terms(S, n, t) { t.crowd = [3, boss(n) ? 10 : 5, 5]; } }),
    'pilgrim-road-2': Object.assign(same('pilgrim-road'), { terms(S, n, t) { t.hours = [3, boss(n) ? 8 : 5]; } }),
    // the count of your fights here says whose surprise the next one is: an even count is yours
    'old-road-2': Object.assign(same('old-road'), { init(S, v) { v.fought = 0; }, terms(S, n, t) { const yours = !((landVars(S).fought || 0) % 2); if (boss(n)) t.slowed = [1, 2]; else if (yours) t.idle = Math.max(t.idle || 0, 1); else t.slowed = [2, 2]; }, after(S, F, how, c) { if (c.kind !== 'boss') { const v = landVars(S); v.fought = (v.fought || 0) + 1; } } }),
    'standing-stones-2': Object.assign(same('standing-stones'), { terms(S, n, t) { t.answer = boss(n) ? 1 : 2; } }),
    'heath-2': Object.assign(same('heath'), { terms(S, n, t) { t.bare = boss(n) ? 3 : 2; } }),
    'ferry-2': { terms(S, n, t) { t.water = [3, boss(n) ? 4 : 2]; },
      parting(S) { const cards = drawCards(S, { n: 3, tier: [1, 2] }); return { text: 'The lord of the crossing is beaten, and the water goes down. It has left a boat on its side in the mud, with somebody’s baggage under it.', options: [opt('Dig out the baggage', null, [['cards', { ids: cards.map(c => c.id) /* EXPANSION 6a: the ids were cards, and the choice gave nothing */, n: 3, tier: [1, 2], title: 'From under the boat' }]], 'It is wet through, but the ink held.'), opt('Sell the boat', null, [['coin', 30]], 'A man comes for it with a mule. He does not ask whose it was.'), opt('Sit in the dry', null, [['heal', 10]], 'You take your boots off for the first time in days.')] }; } },
    'garrison-2': Object.assign(same('garrison'), { terms(S, n, t) { t.watch = boss(n) ? 2 : 1; if (boss(n)) t.slowed = [-1, 0]; },
      after(S, F, how, c, out) { if (!won(how) || c.kind === 'boss' || c.kind === 'camp' || c.site == null) return; const worn = Object.keys(S.me.gear).filter(s => S.me.gear[s]), ids = []; if (!worn.length) { out.push({ say: 'You carry no gear, so you have nothing to trade with the watch.' }); return; }
        for (let i = 0, l = shuffle(S, worn.slice()); i < 12 && ids.length < 3; i++) { const g = drawGear(S, { n: 3, tier: [0, 2], slot: l[i % l.length] }).find(g => !ids.includes(g)); if (g) ids.push(g); } if (ids.length) apply(S, [['gears', { n: ids.length, ids, title: 'The watch changes its gear' }]], out); } }),
    'fallen-hall-2': Object.assign({}, { parting: LAND['fallen-hall'].parting }, { terms(S, n, t) { if (!boss(n)) t.rise = [1 / 4, 1 / 4]; } }),
    'battlefield-2': Object.assign(same('battlefield'), { terms(S, n, t) { t.wall = [12, boss(n) ? 3 : 2]; } }),
    'mine-2': { terms(S, n, t) { t.air = [6, boss(n) ? 6 : 8]; if (!boss(n)) t.leaveAfter = Math.min(6, t.leaveAfter || 6); },
      parting(S) { return { text: 'The lord of the mine is beaten. Your lamp burns low and blue, and there is still silver lying at the face.', options: [opt('Go back for the silver', null, [['body', -10], ['coin', 45]], 'You carry it out with your sleeve over your mouth.', { need: { body: 11 } }), opt('Climb out', null, [['heal', 8], ['nerve', 1]], 'The first breath outside is worth something too.')] }; } },
    'ice-road-2': Object.assign(same('ice-road'), { terms(S, n, t) { t.ice = boss(n) ? [5, 12, 6] : [5, 12]; } }),
    'catacomb-2': Object.assign(same('catacomb'), { terms(S, n, t) { t.hunger = [3, boss(n) ? 5 : 3]; } }) }); }
// what a second law says at this moment, as lawNow says it for the first
function lawNow2(S) { const st = S && S.map ? standing(S) : null, L = st && st.land, P = lawPlace(L); if (!P || !P.lawName) return null; const v = L.vars || {}, F = S.fight, c = S.ctx || {}, on = !!(F && S.ctx), boss = on && c.kind === 'boss', t = on ? F.terms || {} : {}, tally = [];
  let fight = P.lawFight || null, lord = boss ? P.twistFight || null : null; const every = h => F ? h - F.round % h : 0;
  switch (L.kind) {
    case 'market-town': if (on) tally.push({ label: 'Coin paid to you', n: F.crowdPaid || 0 }); break;
    case 'pilgrim-road': if (on && t.hours) { const n = every(t.hours[0]); tally.push(n === t.hours[0] ? { label: 'The bell is rung this round', n: F.round } : { label: 'Rounds until the bell', n }); } if (boss) fight = null; break;
    case 'old-road': if (boss) fight = null; else if (on) fight = t.slowed ? 'The enemy surprises you: [2] **Effort** and [2] cards less in round 1. In your next fight here you surprise the enemy.' : 'You surprise the enemy: no card of the enemy does anything in round 1. In your next fight here the enemy surprises you.'; else fight = (v.fought || 0) % 2 ? 'In your next fight here, the enemy surprises you.' : 'In your next fight here, you surprise the enemy.'; if (!on) tally.push({ label: 'Fights here so far', n: v.fought || 0 }); break;
    case 'standing-stones': if (boss) fight = null; break;
    case 'heath': case 'fallen-hall': if (boss) fight = null; break;
    case 'mine': if (boss) fight = null; if (on) tally.push({ label: 'Round', n: F.round, of: 6 }); break;
    case 'ice-road': if (on) tally.push({ label: 'Cracks', n: F.cracks || 0, of: 5 }); break;
  }
  const keys = {}; if (on) { try { ruleOf(S, landAt(S)).terms(S, { type: boss ? 'boss' : 'fight' }, keys); } catch (e) { /* as in lawNow */ } if (L.kind === 'old-road') Object.assign(keys, { idle: 1, slowed: 1 }); }
  return { keys: Object.keys(keys), kind: L.kind, icon: 'law-' + L.kind + '-2', name: P.lawName, land: L.name, short: P.lawShort || '', text: P.law || '', twist: P.twist || '', fight, lord, tally, lordDown: !!L.lordDown, boss }; }
// EXPANSION 3R end
// ---- the law of the land as the page shows it ----
// lawNow(S): what the law of the land you stand in says at this moment, on the map and in a fight. Null where no land has a law.
//   { kind, icon, name, land, short, text, twist, fight, lord, tally, lordDown }
//   fight: what the law does in the fight under way, in one line (on the map: in every fight of this land). Null where it does nothing in a fight.
//   lord:  the clause of the lord of the land, in the fight against him: in one line. Null in every other fight, and where the clause does nothing.
//   tally: the counts the law keeps, each { label, n, of, unit, note, bar }: Wake, the Health the Revenant Knight has left, the level of the mine, the price of the market.
// The lines come from data/places.js (lawFight, twistFight, twistFightElse). Only a line with a number that moves is put together here.
const LORD_ALONE = { 'ice-road': true, 'standing-stones': true, 'fallen-hall': true };   // here the lord's clause changes the law itself: it stands in its place
function lawNow(S) { const st = S && S.map ? standing(S) : null, L = st && st.land, P = L && D.places[L.kind]; if (!P || !P.lawName) return null;
  const v = L.vars || {}, F = S.fight, c = S.ctx || {}, on = !!(F && S.ctx), boss = on && c.kind === 'boss', t = on ? F.terms || {} : {}, tally = [], many = (n, w) => `[${n}] ${w}${n === 1 ? '' : 's'}`;
  let fight = P.lawFight || null, lord = boss ? P.twistFight || null : null;
  switch (L.kind) {
    case 'market-town': if (boss) lord = v.bought ? P.twistFight : P.twistFightElse || null; if (!on && !L.lordDown) tally.push({ label: 'The price to skip your next fight here', n: LAND['market-town'].buyOff(S), unit: 'coin', note: `It rises by ${BUY_OFF.more} coin each time you pay.` }); break;
    case 'pilgrim-road': if (on) tally.push({ label: 'Health you paid', n: F.penance || 0 }); break;
    case 'old-road': if (on) tally.push({ label: 'Guard you brought in', n: t.guard || 0 }); else { tally.push({ label: 'Guard kept for your next fight here', n: v.guard || 0, of: 15 }); if (v.piles) tally.push({ label: 'Draw pile', n: v.piles.draw.length, unit: 'cards' }, { label: 'Discard pile', n: v.piles.discard.length, unit: 'cards' }, { label: 'Set aside', n: v.piles.spent.length, unit: 'cards' }); }
      if (!on && !v.piles) fight = P.lawFight; break;
    case 'ferry': if (boss && !t.deck) lord = null; if (!on && v.fares && v.fares.length) tally.push({ label: 'Cards you paid as fares', n: v.fares.length, note: 'The lord of this land plays them against you.' }); break;
    case 'fallen-hall': { const knight = on && F.foe.id === 'revenant-knight';
      if (on && !knight) { fight = null; lord = null; } else if (on && !boss) tally.push({ label: 'Round', n: Math.min(F.round, t.leaveAfter || 3), of: t.leaveAfter || 3, note: 'Then the knight withdraws.' });
      if (!on) { if (v.down) { fight = null; tally.push({ label: 'The Revenant Knight is slain', n: 0, of: v.max || 0, bar: true, unit: 'Health' }); } else tally.push({ label: 'Health the Revenant Knight has left', n: v.body, of: v.max, bar: true }, { label: 'Fights against him so far', n: v.met || 0 }); } break; }
    case 'mine': { const pay = LAND.mine.pay, deep = on ? c.deep || 0 : 0, up = v.deepest || 0;
      if (deep) { fight = `You are ${many(deep, 'level')} down. The enemy is ${many(deep, 'level')} stronger. Winning pays [${pay[deep - 1]}] **coin** at once.`; tally.push({ label: 'Level', n: deep, of: 3 }); }
      if (boss) lord = [up ? `The lord is ${many(up, 'level')} stronger for the levels you won below.` : null, t.hidden ? P.twistFight : null].filter(Boolean).join(' ') || null;
      if (!on) tally.push({ label: 'Deepest level you have won on', n: up, of: 3, note: up && !L.lordDown ? `The lord of this land is ${up === 1 ? '1 level' : up + ' levels'} stronger for it.` : null }); break; }
    case 'catacomb': { const w = (v.wake || 0) + (on ? F.heavies || 0 : 0), step = Math.floor((v.wake || 0) / 3), next = (Math.floor(w / 3) + 1) * 3;
      tally.push({ label: 'Wake', n: w, of: next, now: step ? `Every enemy here has ${12 * step} more Health and deals ${2 * step} more damage.` : null, note: `At ${next} Wake every enemy ${on ? 'after this one' : 'here'} gains ${step ? 'another ' : ''}12 Health and 2 damage.` }); break; }
  }
  if (boss && lord && LORD_ALONE[L.kind]) fight = null;
  const keys = {}; if (on && LAND[L.kind] && LAND[L.kind].terms) { try { LAND[L.kind].terms(S, { type: boss ? 'boss' : 'fight' }, keys); } catch (e) { /* a law that needs more than this to say its terms */ } }
  return { keys: Object.keys(keys), kind: L.kind, icon: 'law-' + L.kind, name: P.lawName, land: L.name, short: P.lawShort || '', text: P.law || '', twist: P.twist || '', fight, lord, tally, lordDown: !!L.lordDown, boss }; }

// ======== errands and favour ========
// An errand is a promise (MAP.md, “Errands and favour”). A town asks for something to be done at a place on the map by a day. While you hold the
// promise, the card A Promise lies in your deck. Kept, the card becomes a card of your choice. Broken, it becomes a Broken Oath.
//   S.map.errands = [errand]                  the promises you hold: each is the offer it was, with `took` (the day you promised) and `last` (its last day)
//   S.map.favour  = { [realm id]: -3..3 }     how each realm regards you. A realm that is not in it stands at 0
//   S.map.boards  = { [town site]: { p, offers } }   the board of a town as it was dealt in the period p (a period is so many won fights: ERRANDS.anew)
// An offer has one shape, whoever makes it. A town's board makes them now; an event or a lord can hand one to the effect ['errand', 'take', offer]:
//   { id, kind, by (the site of the giver), realm (whose favour it moves, or null), to (the site to reach, or null), land, at (find: the site that
//     holds what is lost, which the player is not told), among (find: the 3 sites marked on the map, of which `at` is one), days (the shortest way when it was offered, for a
//     find the shortest way over all 3), lvl, coin, tier (1 Uncommon, 2 Rare, or
//     null: it pays no card), and what its kind adds: thing, news, foe, band, lost }
// Where your favour is −2 or less, a board holds 1 errand, without coin and without a card. It is the way back (B.amends, dealt when it is first asked for).
// The kinds are rows of ERRANDS.kinds: the words, how the target is picked (target: which sites, how many moves away, and how many days the shortest way may take), what keeps the promise (keep: 'arrive', 'win', or 'choose'),
// how much time is given (slack: so many times the days of the shortest way, and ERRANDS.rest days on top, for 2 nights in camp), and what is paid (pay). A new kind is a new row, as long as it is kept in one of those three ways.
// The calls: errands(S) · board(S) from a town's sheet · boardOf(S, town) · take(S, j) on the board · giveUp(S, id) · favourOf(S, site) · wayTo(S, site)
const ERRANDS = { limit: 3,                       // the promises you can hold at a time
  boards: false,                                  // whether towns have a board of errands. They have none since the Ordeal drives a run (ordeal.js): what is promised now is asked by people, as a price or on the road. run.test.js sets it for the tests of the board
  days: false,                                    // whether a promise has a last day. It has none: A Promise lies in your deck until you keep it or give it up, and that is what presses
  long: 13,                                       // an errand whose shortest way took 13 days or more when it was offered pays a Rare card. A shorter one pays an Uncommon card
  rest: 2,                                        // days given on top of the slack: 2 nights in camp
  anew: 3,                                        // a board is dealt anew after so many won fights
  far: { chance: .2, moves: [5, 20], days: [13, 24] },   // so many offers are of a long way, whatever their kind, where such a way can be found. These pay the Rare cards
  amends: ['carry', 'word'],                      // the kinds of the 1 errand a board holds where your favour is low
  card: 'promise', broken: 'broken',              // the card you carry, and what it becomes when the promise is broken (the engine's own Broken Oath)
  board: { village: 2, town: 3, city: 4 },        // how many errands a board holds
  kinds: {
    carry: { name: 'Carry', weight: 3, slack: 1.7, pay: { base: 10, day: 1.5, level: 2 }, keep: 'arrive', target: { named: ['town', 'lord', 'crossing'], moves: [2, 9], days: [4, 12] },
      title: 'A load for {to}', line: 'Take {thing} to {to}.', kept: 'You hand over {thing} at {to}.',
      thing: ['a sealed chest', 'a cask of lamp oil', 'a bale of dyed cloth', 'a crate of nails', 'a sack of seed corn', 'a bundle of letters', 'a bell for the chapel'] },
    word: { name: 'Bring word', weight: 2, slack: 1.4, pay: { base: 8, day: 2.5, level: 2 }, keep: 'arrive', target: { named: ['lord'], lands: ['garrison'], moves: [2, 8], days: [3, 10] },
      title: 'Word for {to}', line: 'Bring word of {news} to {to}.', kept: 'You bring word of {news} to {to}.',
      news: ['riders on the border', 'a fever in the wells', 'a levy that did not muster', 'a bridge the thaw will take', 'a death in the hall', 'a fire in the granary'] },
    hunt: { name: 'Hunt', weight: 3, slack: 1.75, pay: { base: 14, day: 1.5, level: 3 }, keep: 'win', up: 1, target: { fight: true, near: true, moves: [2, 6], days: [2, 9] },
      title: 'A price on {band}', line: '{Band} {has} been seen at a site in {land}. Go there and win the fight.', kept: '{Band} {is} beaten.',
      // A hunted enemy is called by a name that fits what it is: a man, a woman, a band, a child, the dead, a beast (`as`). In a pattern {m} is a man's name, {w} a woman's,
      // {c} a child's, {by} a byname, {b} a band, {beast} what the country calls a beast. The name is in the sound of the realm the site lies in (`sounds`, after
      // design/world/NAMES.md, section 0), or in the sound after the bar where the enemy brings its own: the Church's people, the crews from over the water, and
      // knights, officers, and the barrow dead, who are named in the high tongue everywhere. `own` lists the enemies that are hunted under their own name:
      // those that have one, and those nobody would give one. run.test.js holds every enemy of every kind of land against the two lists.
      bynames: ['the Lame', 'Red-Hand', 'the Quiet', 'Half-Ear', 'the Tall', 'Blackthumb', 'the Younger', 'No-Coat', 'the Crow', 'One-Eye', 'the Grey', 'Nine-Fingers', 'the Deaf', 'Bent-Back', 'Cold-Hands', 'Two-Coats', 'the Short', 'Split-Lip', 'the Elder', 'the Patient'],
      bands: ['Men', 'Dogs', 'Lot', 'Brothers', 'Crows', 'Kin', 'Company', 'Hounds'],
      beasts: { boar: ['Old Tusk', 'Split-Ear', 'Blackhide', 'Widow-Maker', 'One-Eye', 'Lame-Foot'], hart: ['Old Crown', 'Twelve-Tine', 'White-Flank', 'Split-Ear', 'Grey-Muzzle'], 'the-pack': ['Three-Toes', 'Bobtail', 'Old Grey', 'Long-Tooth', 'One-Eye', 'Lame-Foot'] },
      sounds: [['Sevar', 'east'], ['Valosse', 'west'], ['Varsk', 'north'], ['Aldricmark', 'high'], ['Hendreth', 'hill'], ['Thessane', 'church'], ['Barrow', 'high'], ['Reaver', 'sea']],
      stock: { north: { m: ['Garrek', 'Yrsek', 'Raggar', 'Tormask', 'Veskorn', 'Drengar', 'Eldrek', 'Harrask', 'Morrask', 'Rundek', 'Skorgar', 'Durek', 'Ulgorn', 'Vigar'], w: ['Morka', 'Svenka', 'Tulva', 'Uska', 'Vorna', 'Skolva', 'Harka', 'Skava', 'Hrefka', 'Tholga'] }, sea: { m: ['Lodmund', 'Narfi', 'Sigvald', 'Thorgil', 'Grimolf', 'Skuli', 'Brusi', 'Holti', 'Vermund', 'Ospak', 'Sorli', 'Vigfus', 'Ulfkel', 'Eindri'], w: ['Arnora', 'Gyda', 'Hildur', 'Sigrun', 'Alfdis', 'Brynja', 'Hervor', 'Unnur', 'Vedis', 'Steinvor'] }, hill: { m: ['Menneth', 'Porthern', 'Ressock', 'Vellock', 'Mornoss', 'Tolgern', 'Dunneck', 'Garloss', 'Kelnock'], w: ['Mereth', 'Derreth', 'Lanneth', 'Morweth', 'Ysoss', 'Briseth', 'Keloss', 'Lowenneth', 'Sidweth', 'Bryleth'] }, high: { m: ['Beornstan', 'Burghelm', 'Eadhelm', 'Ealdwulf', 'Eanhelm', 'Cenhelm', 'Cenred', 'Ceolstan', 'Ceolnoth', 'Dunwulf', 'Ecgstan', 'Wigred', 'Tidstan', 'Ordhelm'], w: ['Leofgyth', 'Sigeflaed', 'Cuthgyth', 'Hereflaed', 'Wulfgyth', 'Eadburh', 'Ealhswith', 'Hildgyth', 'Leofflaed', 'Ordgyth'] }, east: { m: ['Luvran', 'Hadsel', 'Tolran', 'Benvel', 'Tosrel', 'Lumden', 'Bravan', 'Cosmel', 'Dunvan', 'Elsren', 'Fosden', 'Imren', 'Pasren', 'Tulven'], w: ['Venra', 'Albra', 'Lamsa', 'Dorisa', 'Hadela', 'Turela', 'Tibela', 'Dunela', 'Murisa', 'Tolisa'] }, west: { m: ['Vaurent', 'Aimace', 'Joursent', 'Lanvace', 'Brissent', 'Arnent', 'Belvace', 'Albrent', 'Bastace', 'Cormace', 'Destrent', 'Elmace', 'Hautace', 'Jusvent'], w: ['Vidane', 'Melosse', 'Gilosse', 'Havrane', 'Luvesse', 'Sevane', 'Amblesse', 'Druvesse', 'Elmosse', 'Fabresse'] }, church: { m: ['Melitan', 'Nicoran', 'Onesan', 'Philan', 'Rufinan', 'Theoran', 'Urbian', 'Victran', 'Zenoran', 'Dionan', 'Eusan', 'Gelasan', 'Linoran', 'Marcelan'], w: ['Laodere', 'Kedris', 'Galis', 'Lystris', 'Sevine', 'Thessere', 'Clemine', 'Ephere', 'Orrine', 'Sidris'] } },
      as: { knifeman: '{m} {by}', footpad: '{m} {by}', 'relic-thief': '{m} {by}', falsepilgrim: '{m} {by}', pitfighter: '{m} {by}', deserter: '{m} {by}', thresher: '{m} {by}', poacher: '{m} {by}', fletcher: '{m} {by}', 'charcoal-burner': '{m} {by}', wildman: '{m} {by}', 'siege-wright': '{m} {by}', kinsman: '{m} {by}|sea', lostsoldier: '{m} {by}|high', champion: '{m} {by}|high', sergeant: '{m} {by}|high', preacher: 'Brother {m}|church', confessor: 'Father {m}|church', canonsman: 'the Canon’s man {m}|church', summoner: '{m} the Summoner|church', leper: '{m} the Leper', sineater: '{m} the Sin-Eater|hill', fevered: '{m} the Fevered', madhermit: '{m} the Hermit', duellist: '{w} {by}', hedgewitch: '{w} {by}', greysister: 'Sister {w}|church', cutpurses: '{w} and her brother', taxfarmer: 'the tax farmer {m} and his guard', beggars: '{m}’s Boys', tollmen: '{m}’s {b}', bailiffs: '{m}’s {b}', resurrection: '{m}’s {b}', levy: '{m}’s {b}', 'cult-acolytes': '{m}’s {b}', 'men-at-arms': '{m}’s {b}', crossbowmen: '{m}’s {b}', halberdiers: '{m}’s {b}', reavers: '{m}’s {b}|sea', flagellants: 'Brother {m}’s flagellants|church', plaguecart: '{m}’s cart', changeling: 'the child they called {c}', drowned: '{m} the Drowned', icebound: '{m} the Ice-Bound', hangedmen: '{m} and the men hanged with him|high', wight: 'the wight of King {m}|high', fenlights: '{m}’s Lanterns', boar: 'the boar {beast}', stonebull: 'the bull {beast}', hart: 'the hart {beast}', 'the-pack': '{beast} and the pack' },
      own: ['crows', 'lampreys', 'ratking', 'weirthing', 'icebell', 'knocker', 'revenant-knight', 'grave-bride', 'ceolwulf', 'fingerkeeper', 'wychelm', 'hildeth'] },
    find: { name: 'Find', weight: 2, slack: 1.4, pay: { base: 14, day: 1.5, level: 2 }, keep: 'choose', target: { hidden: ['event', 'cache'], among: 3, near: true, days: [4, 12] },
      title: '{Lost}, lost in {land}', line: '{story} Find {it}.', kept: '{Lost} goes back to {by}.',
      // what is lost, and the choice when it is found. One option keeps the promise. Every other one breaks it, for what it gives:
      // coin (so many times the errand's own coin), gear to choose from, or maximum Health.
      lost: {
        box: { name: 'a strongbox', it: 'it', story: 'A strongbox fell from a cart in {land}.', found: 'The strongbox lies in a ditch where the cart went over. The lock has held.',
          options: [{ label: 'Send it back unopened', keep: true, text: 'A carter takes it back for a penny, and your name with it.' },
            { label: 'Break it open', foul: true, coin: 2.5, text: 'The lock gives at the third blow.' }] },
        kin: { name: 'a son of the town', it: 'him', story: 'A son of {by} went into {land} and has not come back.', found: 'He is alive, and thinner, and he does not want to go home. He offers you what he took from the house if you say you never saw him.',
          options: [{ label: 'Send him home', keep: true, text: 'He goes. He does not thank you.' },
            { label: 'Take what he offers', gear: { n: 2, tier: [1, 1], title: 'What he took from the house' }, text: 'You never saw him.' }] },
        relic: { name: 'a reliquary', it: 'it', story: 'A reliquary was stolen from the church of {by} and carried into {land}.', found: 'The thieves are gone. The reliquary lies here, wrapped in a cloak.',
          options: [{ label: 'Send it back to its church', keep: true, text: 'A priest on the road takes it, and writes down your name.' },
            { label: 'Sell it', foul: true, coin: 2, text: 'A man who asks no questions pays in old coin.' },
            { label: 'Keep it', max: 3, text: 'You carry it under your shirt.' }] } } } } };
// Favour: how a realm regards you. A realm can have rivals (W.realms[].rivals, written by hand in make-world.js). When your favour with it rises, your favour with
// each rival falls by `rival`, but never below `floor` in this way: only a broken promise goes lower, so that nobody meets the bad mark for a promise kept.
// It rises by 1 for so many fights won in the realm's lands (`wins`), against anybody but its own people: whoever clears its roads is spoken well of there. S.map.cleared = { [realm]: the fights since the last rise }.
const FAVOUR = { wins: 4, min: -3, max: 3, good: 2, bad: -2, cheaper: 15, dearer: 25, more: 1, rival: 1, floor: -1 };
const errandKeys = S => { const M = S.map; if (!M.errands) M.errands = []; if (!M.favour) M.favour = {}; if (!M.boards) M.boards = {}; return M; };   // a game saved before there were errands
const openErrands = S => (S && S.map && S.map.errands) || [];
const errandById = (S, id) => openErrands(S).find(e => e.id === id) || null;
const period = S => Math.floor((S.map.won || 0) / ERRANDS.anew);
const signed = n => n > 0 ? '+' + n : n < 0 ? '\u2212' + -n : '0';

// ---- favour ----
const realmAt = (W, site) => { const s = W.sites[site], id = s ? s.realm : null, L = W.realms || []; return id == null || id < 0 ? null : (L[id] && L[id].id === id ? L[id] : L.find(r => r && r.id === id)) || null; };
// The name a hunted enemy is called by (ERRANDS.kinds.hunt.as), or null where it is hunted under its own. `one` draws from a list with the board's own dice.
function huntName(K, foe, realm, one) { const raw = (K.as || {})[foe]; if (!raw) return null; const [pat, own] = raw.split('|'), at = (K.sounds || []).find(x => realm && realm.name && realm.name.includes(x[0])), st = K.stock[own || (at ? at[1] : 'high')] || K.stock.high;
  return pat.replace(/\{(\w+)\}/g, (_, k) => k === 'm' ? one(st.m) : k === 'w' ? one(st.w) : k === 'c' ? one(st.m.concat(st.w)) : k === 'by' ? one(K.bynames) : k === 'b' ? one(K.bands) : k === 'beast' ? one((K.beasts || {})[foe] || ['Old Grey']) : ''); }
const realmById = (W, id) => { const L = W.realms || []; return id == null || id < 0 ? null : (L[id] && L[id].id === id ? L[id] : L.find(r => r && r.id === id)) || null; };
// the days given for an errand taken at a site: enough for the shortest way, for some steps aside, and for a camp
const timeFor = (S, e, from) => Math.max(1, Math.ceil(errandDays(S, e, from) * ERRANDS.kinds[e.kind].slack)) + (ERRANDS.rest || 0);
const favourNow = (S, realm) => (S.map.favour && S.map.favour[realm]) || 0;
const favourSet = (S, realm, n) => { errandKeys(S).favour[realm] = Math.max(FAVOUR.min, Math.min(FAVOUR.max, n)); };
const rivalsOf = (W, R) => (R && R.rivals || []).map(id => realmById(W, id)).filter(Boolean);
// What a promise kept for a realm does to your favour, by how it stands now: [{ realm, name, n, now (what it would be) }], the realm first, then its rivals. n is 0 where nothing moves.
function favourKept(S, R) { const was = favourNow(S, R.id), n = Math.min(FAVOUR.max, was + 1) - was; return [{ realm: R.id, name: R.name, n, now: was + n }].concat(n ? rivalsOf(worldOf(S), R).map(o => { const f = favourNow(S, o.id), to = Math.min(f, Math.max(FAVOUR.floor, f - FAVOUR.rival)); return { realm: o.id, name: o.name, n: to - f, now: to }; }) : []); }
const listOf = l => l.length < 2 ? l.join('') : l.length === 2 ? l[0] + ' and ' + l[1] : l.slice(0, -1).join(', ') + ', and ' + l[l.length - 1];
// the same in sentences
function favourKeptSays(S, R) { const [own, ...them] = favourKept(S, R), falls = them.filter(x => x.n < 0), stays = them.filter(x => !x.n); if (!own.n) return `Your favour with ${own.name} is already ${signed(own.now)} and does not rise further.`;
  return `Your favour with ${own.name} rises by 1.${falls.length ? ` Your favour with ${listOf(falls.map(x => x.name))} falls by ${FAVOUR.rival}${falls.length > 1 ? ' each' : ''}.` : ''}${stays.length ? ` Your favour with ${listOf(stays.map(x => x.name))} does not fall further.` : ''}`; }
// Your favour with a realm rises or falls, and what moves with it. Lays in `out` what the page shows: { k: 'favour', realm, name, n, now, text }, the realm first, then each rival whose favour fell.
function moveFavour(S, realm, n, out) { const W = worldOf(S), R = realmById(W, realm); if (!R || !n) return; const was = favourNow(S, realm), others = n > 0 ? favourKept(S, R).slice(1).filter(x => x.n) : []; favourSet(S, realm, was + n); const now = favourNow(S, realm); if (now > was) coNamed(S, out);
  const text = now === was ? `Your favour with ${R.name} is already ${signed(now)}. It cannot ${n > 0 ? 'rise' : 'fall'} further.` : `Your favour with ${R.name} ${n > 0 ? 'rises' : 'falls'} by ${Math.abs(now - was)}. It is now ${signed(now)}.`;
  out.push(Object.assign({ k: 'favour', realm, name: R.name, n: now - was, now, text }, n < 0 ? { bad: true } : null));
  for (const x of others) { favourSet(S, x.realm, x.now); out.push({ k: 'favour', realm: x.realm, name: x.name, n: x.n, now: x.now, rival: realm, bad: true, text: `Your favour with ${x.name} falls by ${-x.n}, because it is a rival of ${R.name}. It is now ${signed(x.now)}.` }); }
  if (api.realmsFavour) api.realmsFavour(S, realm, n); }   // THE REALMS (added line): at Favour −2 there is a price on you (realms.js)
// a fight won in the lands of a realm against anybody but its own people: every FAVOUR.wins of them, your Favour there rises by 1
const clearedNow = (S, realm) => ((S.map && S.map.cleared) || {})[realm] || 0;
function clearedOne(S, foe, out) { const W = worldOf(S), R = W && realmAt(W, S.map.at); if (!R || (D.land && D.land.people(W, R.id, landData()).includes(foe)) || favourNow(S, R.id) >= FAVOUR.max) return; const C = S.map.cleared || (S.map.cleared = {}); C[R.id] = (C[R.id] || 0) + 1; if (C[R.id] < FAVOUR.wins) return; delete C[R.id]; out.push({ say: `You won ${FAVOUR.wins} fights in ${R.name}.` }); moveFavour(S, R.id, 1, out); }
// what a service in a town costs you, by your favour with the town's realm
const favourDoes = (S, realm) => api.favourStruck && api.favourStruck(S, realm) ? 0 : favourNow(S, realm);   // THE DEATHS (added line): where a new ruler had the books burned, Favour changes no price and no board (deaths.js)
function favourPrice(S, site, price) { const R = realmAt(worldOf(S), site), n = R ? favourDoes(S, R.id) : 0; if (!price) return price; return n >= FAVOUR.good ? Math.ceil(price * (100 - FAVOUR.cheaper) / 100) : n <= FAVOUR.bad ? Math.ceil(price * (100 + FAVOUR.dearer) / 100) : price; }
const FAVOUR_WORDS = { rule: `Favour is how a realm regards you, from ${signed(FAVOUR.min)} to ${signed(FAVOUR.max)}. It begins at 0. It rises by 1 for every ${FAVOUR.wins} fights you win in that realm against anybody but its own people, and when you keep a promise made there. It falls by 1 when you break one.`,
  rivals: l => `${l.length > 1 ? 'Its rivals are' : 'Its rival is'} ${listOf(l.map(x => x.name))}. When your favour with this realm rises, your favour with ${l.length > 1 ? 'each rival' : 'its rival'} falls by ${FAVOUR.rival}. When your favour with ${l.length > 1 ? 'one of them' : 'its rival'} rises, your favour with this realm falls by ${FAVOUR.rival}. This never takes your favour below ${signed(FAVOUR.floor)}.`,
  get good() { return `At ${signed(FAVOUR.good)} or more, services in the towns of that realm cost you ${FAVOUR.cheaper}% less${ERRANDS.boards ? `, and the boards of those towns hold ${FAVOUR.more} more errand` : ''}.`; },
  get bad() { return `At ${signed(FAVOUR.bad)} or less, services in the towns of that realm cost you ${FAVOUR.dearer}% more${ERRANDS.boards ? ', and the boards of those towns hold only 1 errand for you. It pays no coin and no card' : ''}.`; } };
// Your favour with the realm a site lies in, for the page: null in a land of no realm.
function favourOf(S, site) { const W = worldOf(S), M = S && S.map; if (!W || !M) return null; const R = realmAt(W, site != null ? site : M.at); if (!R) return null; const n = favourNow(S, R.id), does = favourDoes(S, R.id), good = does >= FAVOUR.good, bad = does <= FAVOUR.bad, rivals = rivalsOf(W, R);
  return { realm: R.id, name: R.name, ruler: R.ruler || null, n, mark: signed(n), good, bad, rivals: rivals.map(x => ({ realm: x.id, name: x.name, n: favourNow(S, x.id), mark: signed(favourNow(S, x.id)) })), line: `Favour with ${R.name}: ${signed(n)}`,
    now: good ? `Now: services in the towns of this realm cost you ${FAVOUR.cheaper}% less${ERRANDS.boards ? `, and the boards of those towns hold ${FAVOUR.more} more errand` : ''}.` : bad ? `Now: services in the towns of this realm cost you ${FAVOUR.dearer}% more${ERRANDS.boards ? ', and the boards of those towns hold only 1 errand for you. It pays no coin and no card' : ''}.` : does !== n ? `Now: it changes no price${ERRANDS.boards ? ' and no board' : ''} here, and nobody pays for your head. The books are burned.` : 'Now: it changes nothing.',   // THE DEATHS (added): `does`
    rules: [FAVOUR_WORDS.rule].concat(n < FAVOUR.max ? [`Fights in this realm until it rises: ${FAVOUR.wins - clearedNow(S, R.id)}.`] : [], rivals.length ? [FAVOUR_WORDS.rivals(rivals)] : [], FAVOUR_WORDS.good, FAVOUR_WORDS.bad) }; }

// ---- the shortest way: the fewest days, as World.route reckons them, but never through the seat of a lord who still holds it ----
// At such a seat you fight or you turn back at the gate, so no errand is reckoned through one. A seat may be the end of a way. A lord beaten opens the way through.
const REACH = new WeakMap();   // by the world's list of ways: from a site and the seats that are free, the days to every site and the way back
const heldSeat = (S, s) => s.kind === 'lord' && !S.map.done[s.id] && !((S.map.lands[s.land] || {}).lordDown);
function reckon(S, from, through) { const W = worldOf(S), M = S.map; let C = REACH.get(W.edges); if (!C) REACH.set(W.edges, C = { seats: W.sites.filter(s => s.kind === 'lord'), m: new Map() });
  const held = new Set(through ? [] : C.seats.filter(s => heldSeat(S, s)).map(s => s.id)), key = through ? from + ':*' : from + ':' + C.seats.filter(s => !held.has(s.id)).map(s => s.id).join(','); let X = C.m.get(key); if (X) return X; if (C.m.size > 48) C.m.clear();
  const N = W.sites.length, d = new Float64Array(N).fill(1e9), via = new Int32Array(N).fill(-1), by = new Int32Array(N).fill(-1), hk = [0], hv = [from]; d[from] = 0; void M;
  const put = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
  const take = () => { const k0 = hk[0], v0 = hv[0], k = hk.pop(), v = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; } return [k0, v0]; };
  while (hk.length) { const [k, v] = take(); if (k > d[v] || (v !== from && held.has(v))) continue; for (const ei of W.sites[v].edges || []) { const e = W.edges[ei], u = e.a === v ? e.b : e.a, c = k + (e.days || 1); if (c < d[u]) { d[u] = c; via[u] = v; by[u] = ei; put(c, u); } } }
  X = { d, via, by }; C.m.set(key, X); return X; }
// the shortest way between two sites: { days, moves, sites: [from … to], edges: [the ways, in order] }, or null where no way leads. `through`: the seats of lords do not stop it
function wayBetween(S, from, to, through) { const W = worldOf(S), X = reckon(S, from, through); if (to == null || !W.sites[to] || X.d[to] >= 1e9) return null; const sites = [to], edges = []; for (let v = to; v !== from; v = X.via[v]) { edges.push(X.by[v]); sites.push(X.via[v]); } return { days: X.d[to], moves: edges.length, sites: sites.reverse(), edges: edges.reverse() }; }
const landsNear = (W, id) => { const out = [id], land = landOf(W, id); for (const s of land ? land.sites : []) for (const nb of near(W, s)) { const l = W.sites[nb.site].land; if (!out.includes(l)) out.push(l); } return out; };

// ---- the words of an errand ----
const siteWord = (W, s) => s.kind === 'town' ? ({ village: 'a village', town: 'a town', city: 'a city' }[s.sub] || 'a town') : s.kind === 'lord' ? 'the seat of a lord' : s.kind === 'crossing' ? ({ bridge: 'a bridge', ford: 'a ford', ferry: 'a ferry', pass: 'a pass' }[s.sub] || 'a crossing') : 'a site';
function errandWords(S, e) { const W = worldOf(S), K = ERRANDS.kinds[e.kind], C = K.lost ? K.lost[e.lost] : null, to = e.to != null ? W.sites[e.to] : null, land = landOf(W, e.land), by = W.sites[e.by], E = e.foe ? Fight.FOES[e.foe] : null, many = !!(E && (E.plural || E.band));
  const v = { to: to ? to.name || 'that site' : '', land: land ? land.name : 'that land', by: by && by.name ? by.name : 'the town', thing: K.thing ? K.thing[(e.thing || 0) % K.thing.length] : '', news: K.news ? K.news[(e.news || 0) % K.news.length] : '',
    band: e.band || (E ? E.name : 'The enemy').replace(/^The /, 'the '), has: many ? 'have' : 'has', is: many ? 'are' : 'is', lost: C ? C.name : '', it: C ? C.it : 'it' };
  const fill = t => String(t || '').replace(/\{(\w+)\}/g, (_, k) => { const low = k.charAt(0).toLowerCase() + k.slice(1), x = v[low] != null ? String(v[low]) : ''; return k === low ? x : x.charAt(0).toUpperCase() + x.slice(1); });
  v.story = C ? fill(C.story) : ''; return { kind: K.name, title: fill(K.title), line: fill(K.line), kept: fill(K.kept), found: C ? fill(C.found) : '', lost: C ? C.name : null }; }
// the shortest way from a site over all of these sites, in the order that is soonest: { days, moves, sites, edges }, or null where one of them cannot be reached
function wayOver(S, from, ids) { let best = null; const go = (at, left, days, order) => { if (best && days >= best.days) return; if (!left.length) { best = { days, order }; return; } const X = reckon(S, at); for (const id of left) if (X.d[id] < 1e9) go(id, left.filter(x => x !== id), days + X.d[id], order.concat(id)); };
  go(from, ids.filter(id => id !== from), 0, []); if (!best) return null; const o = { days: best.days, moves: 0, sites: [from], edges: [] }; let at = from; for (const id of best.order) { const w = wayBetween(S, at, id); o.sites.push(...w.sites.slice(1)); o.edges.push(...w.edges); o.moves += w.moves; at = id; } return o; }
// the days an errand is reckoned by, from a site: the shortest way to the site it names, or for what is lost, over all the sites that can hold it
function errandDays(S, e, from) { const w = e.to != null ? wayBetween(S, from, e.to) : wayOver(S, from, e.among || []); return w ? w.days : 0; }
// the sites that can still hold what is lost, as far as the player knows: one you have been to, or whose holding you know, is out unless it is the one
function errandMaybe(S, e) { const M = S.map; return (e.among || []).filter(id => id === e.at || (!M.done[id] && id !== M.at && know(S, id) < 3)); }
// An errand as the page shows it, offered or held: every number and every sentence.
function errandView(S, e) { const W = worldOf(S), M = S.map, K = ERRANDS.kinds[e.kind], w = errandWords(S, e), held = e.took != null, R = realmById(W, e.realm), land = landOf(W, e.land), X = reckon(S, M.at), to = e.to != null ? W.sites[e.to] : null;
  let shown = e.to != null ? e.to : e.found || know(S, e.at) >= 3 ? e.at : null, maybe = null, near = null; if (shown == null) { maybe = errandMaybe(S, e); if (maybe.length === 1) { shown = maybe[0]; maybe = null; } else for (const id of maybe) if (X.d[id] < 1e9 && (near == null || X.d[id] < near)) near = X.d[id]; }
  const way = shown != null ? wayBetween(S, M.at, shown) : wayOver(S, M.at, maybe), among = maybe ? maybe.length : 0;
  const last = !ERRANDS.days ? null : held ? e.last : M.day + timeFor(S, e, M.at) + coSlack(S), left = last == null ? null : last - M.day, need = way ? way.days : null, lvl = to && K.keep === 'win' ? (dealt(S, to).level || 0) + growth(S) + (K.up || 0) : null, E = e.foe ? Fight.FOES[e.foe] : null;
  const seat = !!to && heldSeat(S, to), landName = land ? land.name : 'that land';
  const told = api.landHook ? api.landHook.errandTells(S) : 0, kept = (R ? ' ' + favourKeptSays(S, R) : '') + (told ? ` Your Renown rises by ${told}.` : ''), lost = R ? ` Your favour with ${R.name} falls by 1.` : '', dayWord = n => n === 1 ? '1 day is' : `${n} days are`;
  const says = { where: to && to.name ? `${to.name}, ${siteWord(W, to)} in ${landName}.` : shown != null ? `A site in ${landName}. It is marked on the map.` : `1 of ${among} sites in ${landName}. ${held ? 'They are' : 'They will be'} marked on the map.`,
    day: last == null ? 'It has no last day. A Promise lies in your deck until you keep the promise or give it up.' : held ? (left > 0 ? `The last day is day ${last}. ${dayWord(left)} left.` : `The last day is day ${last}. That is today.`) : `If you promise it today, the last day is day ${last}. That is ${plural(left, 'day')} from today.`,
    way: !way ? 'No way leads there from where you stand.' : shown == null ? `The shortest way over all ${among} sites takes ${plural(way.days, 'day')} from where you stand. The nearest of them is ${plural(near, 'day')} away.` : way.days ? `The shortest way from where you stand takes ${plural(way.days, 'day')}.` : 'You stand on this site.',
    reward: e.tier == null ? `This errand pays no coin and no card. When you keep the promise, A Promise is removed from your deck.${kept}` : `When you keep the promise, you gain ${e.coin} coin, and A Promise becomes 1 of 3 ${RARITY[e.tier]} cards of your choice.${kept}`,
    broken: `If ${last == null ? '' : 'the last day passes, or if '}you give the errand up, A Promise becomes a Broken Oath.${lost}`,
    more: K.keep === 'arrive' ? `The promise is kept when you arrive at ${to && to.name ? to.name : 'that site'}.${seat ? ' A lord holds this seat. Your errand ends at the gate, and you may turn back there.' : to && to.kind === 'crossing' && !M.done[to.id] ? ' The crossing then asks its toll of you, or its guard bars your way, as for any traveller.' : ''}`
      : K.keep === 'win' ? `The enemy is ${E ? E.name : 'an enemy of that land'}, at level ${lvl}. That is ${plural(K.up || 0, 'level')} stronger than the other enemies of that site. The promise is kept when you win this fight. If you yield, the promise is broken.`
      : shown != null ? 'You know which site holds it. When you arrive there, you choose what to do with what you find.' : `It is at 1 of these ${among} sites. You are not told which. A site is out of the search when you have been there, or when you know what it holds. When you find it, you choose what to do with it.`,
    late: last != null && need != null && need > left ? (shown != null ? 'The shortest way takes more days than are left.' : 'The shortest way over all of these sites takes more days than are left.') : null };
  return { id: e.id, kind: e.kind, name: K.name, title: w.title, line: w.line, held, by: { site: e.by, name: (W.sites[e.by] || {}).name || null }, realm: R ? { id: R.id, name: R.name } : null, favours: R ? favourKept(S, R) : [], tells: told, to: to ? { site: to.id, name: to.name || null, kind: to.kind, sub: to.sub || null } : null,
    land: land ? { id: land.id, name: land.name } : null, shown, hidden: shown == null, found: !!e.found, took: held ? e.took : null, last, left, need, can: need == null ? null : last == null || need <= left, way, near, maybe, coin: e.coin, tier: e.tier, rarity: e.tier == null ? null : RARITY[e.tier], pays: e.tier != null, level: lvl, foe: e.foe || null, band: e.band || null, lost: w.lost, says }; }

// ---- the board of a town ----
// Dealt from the run's seed, the town, and the period, by dice of its own: the same three give the same board, whatever else the run has drawn.
const mix32 = (a, b) => { let h = (Math.imul(a | 0, 0x9E3779B1) ^ Math.imul((b | 0) + 0x7F4A7C15, 0x85EBCA6B)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0xC2B2AE35) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
const dice = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function dealOffer(S, town, kind, r, X, offers, far) { const W = worldOf(S), M = S.map, K = ERRANDS.kinds[kind], T = far ? Object.assign({}, K.target, { days: ERRANDS.far.days }, K.target.moves ? { moves: ERRANDS.far.moves } : null) : K.target, here = W.sites[town], one = l => l[Math.floor(r() * l.length)], all = offers.concat(openErrands(S));
  const taken = new Set(all.map(o => o.to != null ? o.to : o.at)), nearL = T.near ? landsNear(W, here.land) : null, [dLo, dHi] = T.days || [1, 1e8], realm = realmAt(W, town), o = { id: null, kind, by: town, realm: realm ? realm.id : null, to: null, land: null, days: 0, lvl: 0, coin: 0, tier: 1 };
  if (T.named) { const [lo, hi] = T.moves, l = []; for (const [id, mv] of within(W, town, hi)) { const s = W.sites[id], land = landOf(W, s.land); if (mv < lo || !s.name || taken.has(id) || X.d[id] < dLo || X.d[id] > dHi) continue; if (T.named.includes(s.kind) || (T.lands && land && T.lands.includes(land.kind))) l.push(id); }
    if (!l.length) return null; o.to = one(l); if (K.thing) o.thing = Math.floor(r() * K.thing.length); if (K.news) o.news = Math.floor(r() * K.news.length); }
  else if (T.fight) { const [lo, hi] = T.moves, l = []; for (const [id, mv] of within(W, town, hi)) { const s = W.sites[id], land = landOf(W, s.land); if (mv < lo || s.kind !== 'fight' || M.done[id] || taken.has(id) || X.d[id] < dLo || X.d[id] > dHi || !nearL.includes(s.land) || !land || ruleOf(S, land).foe || !foesOf(lawKey(S, land)).length) continue; l.push(id); }
    if (!l.length) return null; o.to = one(l); const land = landOf(W, W.sites[o.to].land); o.foe = one(freshOf(S, D.land.thin(W, W.sites[o.to], landData(), foesOf(lawKey(S, land)), growth(S)))); o.band = huntName(K, o.foe, realmAt(W, o.to), one); }
  else if (T.hidden) { const used = id => know(S, id) >= 3 || id === M.at || taken.has(id), l = nearL.filter(id => !all.some(q => q.kind === kind && q.land === id)).flatMap(id => { const land = landOf(W, id), L = land ? land.sites.filter(x => T.hidden.includes(W.sites[x].kind) && !used(x) && X.d[x] < 1e9) : []; return L.length >= T.among ? L.map(x => ({ x, L, id })) : []; });
    for (let n = 0; n < 12 && l.length; n++) { const c = l.splice(Math.floor(r() * l.length), 1)[0], a = W.sites[c.x], far2 = x => (W.sites[x].x - a.x) ** 2 + (W.sites[x].y - a.y) ** 2, among = c.L.slice().sort((x, y) => far2(x) - far2(y) || x - y).slice(0, T.among).sort((x, y) => x - y), d = errandDays(S, { among }, town); if (d < dLo || d > dHi) continue;
      o.among = among; o.at = one(among); o.land = c.id; o.lost = one(Object.keys(K.lost)); break; }   // sites that lie close together, and it is at any one of them
    if (o.at == null) return null; }
  else return null;
  const t = W.sites[o.to != null ? o.to : o.at]; if (o.land == null) o.land = t.land; o.lvl = (t.level || 0) + growth(S); o.days = errandDays(S, o, town);
  o.coin = Math.round(PURSE.errand * (K.pay.base + K.pay.day * o.days + K.pay.level * o.lvl)); o.tier = o.days >= ERRANDS.long ? 2 : 1; return o; }
function dealBoard(S, town) { const W = worldOf(S), M = S.map, s = W.sites[town], n = (ERRANDS.board[s.sub] || ERRANDS.board.village) + FAVOUR.more, p = period(S), r = dice(mix32(mix32(M.run, town), p)), X = reckon(S, town), kinds = Object.keys(ERRANDS.kinds), offers = [];
  for (let i = 0; i < n; i++) { const left = kinds.slice(), order = []; while (left.length) { let t = 0; for (const k of left) t += ERRANDS.kinds[k].weight || 1; let x = r() * t, j = 0; for (; j < left.length - 1; j++) { x -= ERRANDS.kinds[left[j]].weight || 1; if (x < 0) break; } order.push(left.splice(j, 1)[0]); }
    const had = k => offers.filter(o => o.kind === k).length; order.sort((a, b) => had(a) - had(b)); const far = r() < ERRANDS.far.chance;   // a kind the board does not hold yet comes first
    for (const k of order) { const o = (far && dealOffer(S, town, k, r, X, offers, true)) || dealOffer(S, town, k, r, X, offers); if (o) { o.id = `${town}.${p}.${i}`; offers.push(o); break; } } }
  return offers; }
// the 1 errand of a board where your favour is low: no coin and no card, and your favour rises when it is kept. By dice of its own, and never a long way.
function dealAmends(S, town, p) { const r = dice(mix32(mix32(S.map.run, town), p + 5077)), X = reckon(S, town), kinds = ERRANDS.amends.slice(); if (r() < .5) kinds.reverse(); for (const k of kinds.concat(Object.keys(ERRANDS.kinds).filter(k => !kinds.includes(k) && ERRANDS.kinds[k].keep !== 'choose'))) { const o = dealOffer(S, town, k, r, X, []); if (o) return Object.assign(o, { id: `${town}.${p}.a`, coin: 0, tier: null }); } return null; }
// the offers of a board as they are laid now, in the order they are shown: the 1 errand of low favour, or as many of those dealt as the town asks
function laidOn(S, s) { const M = S.map, p = period(S), f = favourOf(S, s.id); let B = M.boards[s.id]; if (!B || B.p !== p) B = M.boards[s.id] = { p, offers: dealBoard(S, s.id) };
  if (f && f.bad) { if (B.amends === undefined) B.amends = dealAmends(S, s.id, p); return B.amends ? [B.amends] : []; }
  return B.offers.slice(0, (ERRANDS.board[s.sub] || ERRANDS.board.village) + (f && f.good ? FAVOUR.more : 0)); }
// why an offer cannot be taken now, in a sentence, or null
function offerOff(S, o) { const M = S.map; if (o.taken) return errandById(S, o.id) ? 'You have promised this.' : 'This errand is no longer offered.'; if ((o.to != null && ERRANDS.kinds[o.kind].keep === 'win' && M.done[o.to]) || (o.at != null && M.done[o.at])) return 'This errand is no longer offered.';
  if (openErrands(S).length >= ERRANDS.limit) return `You hold ${plural(ERRANDS.limit, 'promise')}. You cannot hold more at a time.`; return null; }
// The board of a town, for the page: { site, name, n, low (your favour is −2 or less: 1 errand without pay), held, limit, favour, changes (the fights you must still win before it is dealt anew), text, offers: [view + { j, off }] }. Null where there is no town.
function boardOf(S, town) { const W = worldOf(S), M = S && S.map; if (!W || !M) return null; const s = W.sites[town != null ? town : M.at]; if (!ERRANDS.boards || !s || s.kind !== 'town') return null; errandKeys(S);
  const f = favourOf(S, s.id), low = !!(f && f.bad), name = s.name || 'this town', changes = ERRANDS.anew - (M.won || 0) % ERRANDS.anew, held = M.errands.length, offers = laidOn(S, s).map((o, j) => Object.assign(errandView(S, o), { j, off: offerOff(S, o) }));
  return { site: s.id, name, size: s.sub || 'village', n: low ? 1 : (ERRANDS.board[s.sub] || ERRANDS.board.village) + (f && f.good ? FAVOUR.more : 0), low, held, limit: ERRANDS.limit, favour: f, changes, offers,
    text: `${offers.length ? `${name} asks ${plural(offers.length, 'errand')} of you.` : `${name} asks nothing of you now.`} The board changes after you win ${changes} more ${changes === 1 ? 'fight' : 'fights'}.${low ? ` It holds only 1 errand, without pay, because your favour with ${f.name} is ${f.mark}. If you keep that promise, your favour rises by 1.` : f && f.good ? ` It holds ${FAVOUR.more} more errand, because your favour with ${f.name} is ${f.mark}.` : ''}`,
    rule: `An errand taken is a promise. The card A Promise is added to your deck and stays there until the promise is kept or broken. You can hold ${plural(ERRANDS.limit, 'promise')} at a time. You hold ${held}.` }; }
// From a town's sheet: its board. Leaving the board leads back to the town.
function board(S) { const X = S && S.modal; if (!S || !S.map || !X || X.kind !== 'town' || !boardOf(S, X.site)) return false; S.modal = { kind: 'board', site: X.site, title: X.title, town: X }; return true; }
// On the board: you take the errand j, and it is a promise.
function take(S, j) { const X = S && S.modal; if (!X || X.kind !== 'board') return false; const B = boardOf(S, X.site), v = B && B.offers[j]; if (!v || v.off) return false; const raw = laidOn(S, worldOf(S).sites[X.site])[j]; if (!takeErrand(S, raw)) return false; raw.taken = true;
  S.last = { sheet: 'board', site: X.site, offer: j, id: raw.id, kind: raw.kind }; return true; }

// ---- a promise made, kept, and broken ----
function takeErrand(S, o, out) { if (!S.map || !o || !ERRANDS.kinds[o.kind]) return false; const M = errandKeys(S), K = ERRANDS.kinds[o.kind]; if (M.errands.length >= ERRANDS.limit || (o.id != null && M.errands.some(e => e.id === o.id))) return false;
  const e = JSON.parse(JSON.stringify(o)); delete e.taken; if (e.id == null) e.id = `x${M.day}.${M.moves}.${M.errands.length}`; e.took = M.day; if (ERRANDS.days) e.last = M.day + timeFor(S, e, M.at) + coSlack(S);
  M.errands.push(e); S.me.deck.push({ id: ERRANDS.card, errand: e.id }); if (e.to != null) learn(S, e.to, K.keep === 'win' ? 3 : 2); for (const id of e.among || []) learn(S, id, 1); if (out) out.push({ k: 'burden', id: ERRANDS.card, n: 1 }); return true; }
// What is lost is found: the choice is laid. It stays open in a saved game like any other sheet.
function foundErrand(S, e) { const K = ERRANDS.kinds[e.kind], C = K.lost[e.lost], w = errandWords(S, e); e.found = true;
  const gain = o => [].concat(o.coin ? [['coin', Math.round(e.coin * o.coin)]] : [], o.gear ? [['gears', Object.assign({}, o.gear)]] : [], o.max ? [['max', o.max]] : []);
  push(S, { kind: 'event', from: `Your errand: ${w.title}`, title: `You have found ${C.name}`, text: w.found, errand: e.id,
    options: C.options.map(o => o.keep ? opt(o.label, null, [['errand', 'keep', e.id]], o.text) : opt(o.label, null, gain(o).concat([['errand', 'break', e.id, 'chosen']]), o.text, o.foul ? { foul: true } : null)) }); }
// You arrive at a site: a promise that ends here is kept, and what was lost here is found. Returns whether a promise was kept. At the seat of a lord who still holds it, the errand ends at the gate.
function errandsArrive(S, id) { let kept = false;
  for (const e of openErrands(S).slice()) { const K = ERRANDS.kinds[e.kind]; if (K.keep === 'arrive' && e.to === id) kept = keepErrand(S, e.id) || kept; else if (K.keep === 'choose' && e.at === id) foundErrand(S, e); }
  return kept; }
function keepErrand(S, id) { const M = S.map, i = openErrands(S).findIndex(e => e.id === id); if (i < 0) return false; const e = M.errands[i], w = errandWords(S, e), m = S.me, out = []; M.errands.splice(i, 1);
  const k = m.deck.findIndex(c => c.id === ERRANDS.card && c.errand === id); if (k >= 0) m.deck.splice(k, 1);
  if (e.coin) apply(S, [['coin', e.coin]], out); moveFavour(S, e.realm, 1, out); if (api.landHook) api.landHook.errandKept(S, out); S.stats.kept = (S.stats.kept || 0) + 1;
  let cards = e.tier == null ? [] : drawCards(S, { n: 3, tier: [e.tier, e.tier] }); if (e.tier != null && cards.length < 3) cards = drawCards(S, { n: 3, tier: [Math.max(0, e.tier - 1), e.tier] });
  if (cards.length) push(S, { kind: 'cards', title: 'A promise kept', label: cards.length > 1 ? `A Promise becomes 1 of these ${cards.length} cards. Choose 1, or none.` : 'A Promise becomes this card, if you take it.', text: `${w.kept} The promise is kept: ${w.title}.`, out, cards, kept: id });
  else push(S, { kind: 'result', title: 'A promise kept', text: `${w.kept} The promise is kept: ${w.title}. A Promise is removed from your deck.`, out, kept: id });
  return true; }
const BROKEN = { late: e => `Day ${e.last} has passed.`, given: () => 'You gave the errand up.', yield: () => 'You yielded.', left: () => 'The fight ended, and you did not win it.', chosen: () => '' };
// A promise is broken. With `out` (a fight's result, a choice's result) it is told there. Otherwise it has a sheet of its own.
function breakErrand(S, id, why, out) { const M = S.map, i = openErrands(S).findIndex(e => e.id === id); if (i < 0) return false; const e = M.errands[i], w = errandWords(S, e), m = S.me, l = []; M.errands.splice(i, 1);
  const c = m.deck.find(c => c.id === ERRANDS.card && c.errand === id); if (c) { c.id = ERRANDS.broken; delete c.errand; delete c.up; delete c.hold; delete c.at; c.from = `You broke a promise: ${w.title}.`; } else m.deck.push({ id: ERRANDS.broken, from: `You broke a promise: ${w.title}.` });
  l.push({ k: 'turned', id: ERRANDS.broken, was: ERRANDS.card, text: 'A Promise in your deck has become a Broken Oath.' }); moveFavour(S, e.realm, -1, l); S.stats.unkept = (S.stats.unkept || 0) + 1;
  const lead = (BROKEN[why] || BROKEN.chosen)(e), text = `${lead ? lead + ' ' : ''}The promise is broken: ${w.title}.`;
  if (out) { out.push({ say: text }); for (const x of l) out.push(x); return true; }
  push(S, { kind: 'result', title: 'A promise broken', text, out: l, broke: id }); return true; }
// what the effect ['errand', what, x] does, in a sentence (for gives)
function errandSays(S, what, x) { const e = what === 'take' ? x : S.map ? errandById(S, x) : null, R = e && S.map ? realmById(worldOf(S), e.realm) : null, kept = R ? ' ' + favourKeptSays(S, R) : '';
  if (what === 'keep') return e && e.tier == null ? `The promise is kept. A Promise is removed from your deck.${kept}` : e ? `The promise is kept. You gain ${e.coin} coin, and A Promise becomes 1 of 3 ${RARITY[e.tier]} cards of your choice.${kept}` : 'A promise is kept. A Promise in your deck becomes a card of your choice.';
  if (what === 'break') return `The promise is broken. A Promise in your deck becomes a Broken Oath.${R ? ` Your favour with ${R.name} falls by 1.` : ''}`;
  return `You make a promise. The card A Promise is added to your deck. You can hold ${plural(ERRANDS.limit, 'promise')} at a time.`; }
// In the journal: you give an errand up. The promise is broken.
const giveUpOff = (S, id) => !S || !S.map ? 'There is no map.' : !idleNow(S) ? 'You cannot give an errand up now.' : !errandById(S, id) ? 'You do not hold this promise.' : null;
function giveUp(S, id) { if (giveUpOff(S, id)) return false; S.last = { sheet: 'journal', id, gaveUp: true }; return breakErrand(S, id, 'given'); }
// The journal, for the page: the promises you hold, and how many you kept and broke.
function errands(S) { const M = S && S.map; if (!M || !worldOf(S)) return null; errandKeys(S); return { limit: ERRANDS.limit, long: ERRANDS.long, held: M.errands.map(e => errandView(S, e)), kept: S.stats.kept || 0, broken: S.stats.unkept || 0,
  rule: `You can hold ${plural(ERRANDS.limit, 'promise')} at a time. An errand pays a Rare card if its shortest way took ${ERRANDS.long} days or more when it was offered. A shorter one pays an Uncommon card.`, way: WAY_RULE }; }
const WAY_RULE = 'The shortest way is the way of the fewest days that does not pass the seat of a lord who still holds it.';

// ---- the company: what the followers and gear of the second round do outside a fight ----
// Their data is in data/sheet.js (“the second company”), the reasons in design/world/more-company.md. Each rule is a small function named for what it answers, and the lines above call each
// at one place: refresh (coKit) · room (kit.room) · equip (stow, swapped) · apply (coNoDread, coBurden, coJoined, coLeaves) · gives (swapOf) · offersOf (coPrice, coShut, coPriceWhy) · termsFor (coTerms)
// · fightOver (coAfter) · ways (daysOf) · travel (coMoved) · camp (coNoCamp, coNight, kit.camp, kit.lure) · layEvent (kit.doors) · meet (coToll, coTown) · moveFavour (coNamed) · errands (coSlack).
// What a thing remembers of the run is kept in S.me.co[id]: { won (fights won with it), work (the smith’s upgrades), towns (places entered with it), grown }. S.me.co.$ is the run’s own.
const ROUGH = ['path', 'ford', 'pass'], MULE = 'pack2'; SLOTS[MULE] = 'Mule';       // the Pack Mule carries a second piece of the Pack slot. The slot is there only while the Mule is
KNOW.carried.push({ follower: 'raven', within: 2, level: 2, text: 'With The Raven you know the kind of every site within 2 moves of you.' }, { gear: 'road-book', within: 3, level: 2, text: 'With the Road-Book you know the kind of every site within 3 moves of you.' });
const co = (S, id) => { const m = S.me; if (!m.co) m.co = {}; return m.co[id] || (m.co[id] = {}); };
const things = S => Object.values(S.me.gear).map(id => D.gear[id]).concat(S.me.followers.map(id => D.followers[id])).filter(Boolean);   // every piece you carry and every follower with you
const isFollower = G => D.followers[G.id] === G;
const withYou = (S, G) => isFollower(G) ? S.me.followers.includes(G.id) : Object.values(S.me.gear).includes(G.id);
const carrying = G => isFollower(G) ? `${G.name} is with you.` : `You carry ${G.name}.`;
const sortHere = X => D.land && X && X.service ? D.land.sortOf(landData(), X.service) : null;   // the sort of the service whose sheet is open: healer, rest, smith, trader, trainer, shrine
const guiltNow = S => S.me.deck.filter(c => c.id === 'guilt').length;
// refresh: the kit that holds only under a condition (`when`)
function coKit(S, add) { const m = S.me; for (const G of things(S)) { const w = G.when; if (w && (!w.followers || m.followers.length >= w.followers) && (!w.burden || m.deck.some(c => c.id === w.burden))) add(w.kit); } }
// the slots a character has now, and what taking a piece would cost: { old (the piece left behind), slot (where the new piece goes), moved (the piece that goes to the Mule) }
const loadSlot = S => S.me.followers.some(f => (D.followers[f] || {}).slot === MULE) ? MULE : null;
const slotsOf = S => Object.keys(SLOTS).filter(s => s !== MULE || !!(S && S.me && (loadSlot(S) || S.me.gear[MULE])));
function swapOf(S, id) { const m = S.me, G = D.gear[id]; if (!G || Object.values(m.gear).includes(id)) return { old: null, slot: G ? G.slot : null }; const here = m.gear[G.slot] || null;
  return G.slot === 'pack' && here && loadSlot(S) ? { old: m.gear[MULE] || null, slot: G.slot, moved: here } : { old: here, slot: G.slot }; }
function stow(S, G) { const m = S.me; if (m.gear[MULE] === G.id) { if (m.gear.pack) m.gear[MULE] = m.gear.pack; else delete m.gear[MULE]; return null; } const w = swapOf(S, G.id); if (w.moved) m.gear[MULE] = w.moved; return w.old; }
// a piece is gone for good: used up, broken, taken, or run off with
function loseGear(S, id, out) { const m = S.me, s = Object.keys(m.gear).find(k => m.gear[k] === id); if (!s) return false; delete m.gear[s]; refresh(S); out.push({ k: 'dropped', id }); coRoom(S, out); return true; }
function coRoom(S, out) { if (room(S) < 0 && S.me.followers.some(f => !D.followers[f].stays)) { out.push({ say: 'You can no longer lead so many followers.' }); apply(S, [['dismiss']], out); } }
// equip: a piece was taken in place of another
function swapped(S, id, old, out) { if (old && old !== id) for (const G of things(S)) if (G.buys) { out.push({ say: `${G.name} buys ${D.gear[old].name} from you for ${G.buys} in 100 of its price.` }); apply(S, [['coin', Math.floor(gearPrice(old) * G.buys / 100)]], out); } coRoom(S, out); coSees(S, id); }
const coSees = (S, id) => { if (S.map && worldOf(S) && KNOW.carried.some(c => c.gear === id || c.follower === id)) look(S); };   // what a thing lets you know of the sites around you is known as soon as you have it
// apply: Dread that is not added, Guilt that is, a follower who joins, a follower who is to leave (false: this one stays)
const coNoDread = S => !S.fight && !!S.me.kit.noDread;
function coBurden(S, id, out) { if (id === 'guilt') coGuilt(S, out); }
function coGuilt(S, out) { const m = S.me;
  for (const f of m.followers.slice()) if ((D.followers[f].leaves || []).includes('guilt') && m.followers.includes(f)) { out.push({ say: `${D.followers[f].name} leaves you, because Guilt was added to your deck.` }); apply(S, [['unfollow', f]], out); }
  for (const id of Object.values(m.gear)) if ((D.gear[id].lost || []).includes('guilt')) { out.push({ say: `${D.gear[id].name} breaks, because Guilt was added to your deck.` }); loseGear(S, id, out); } }
function coJoined(S, id, out) { const G = D.followers[id], m = S.me, me = co(S, id); me.won = 0; me.towns = 0; me.work = 0; delete me.grown;
  const foe = m.followers.find(f => f !== id && (D.followers[f].drives || []).includes(id)); if (foe) { out.push({ say: `${G.name} does not stay near ${D.followers[foe].name}.` }); apply(S, [['unfollow', id]], out); return; }
  for (const f of m.followers.slice()) if (f !== id && ((G.shuns || []).includes(f) || (G.drives || []).includes(f) || (D.followers[f].shuns || []).includes(id))) { out.push({ say: `${D.followers[f].name} does not travel with ${G.name}.` }); apply(S, [['unfollow', f]], out); }
  const T = G.takesIn; if (T && m.followers.includes(T.who)) { out.push({ say: `${G.name} takes ${D.followers[T.who].name} in, and is paid for it.` }); apply(S, [['unfollow', T.who], ['coin', T.coin]], out); }
  if (G.loan) apply(S, [['coin', G.loan.coin], ['burden', 'debt', G.loan.debt, `You took the coin that ${G.name} lent you.`]], out);
  if (G.favour && S.map) { const R = realmAt(worldOf(S), S.map.at); if (R) moveFavour(S, R.id, G.favour, out); } else if (G.favour && S.g && api.X6 && api.X6.favour) api.X6.favour(S, G.favour, out); /* EXPANSION 6a */ coSees(S, id); }
function coLeaves(S, id, out) { const G = D.followers[id], m = S.me; if (!G || !m.followers.includes(id)) return true; if (G.stays) { out.push({ say: `${G.name} does not leave you.` }); return false; }
  if (G.slot && m.gear[G.slot]) { out.push({ say: `${D.gear[m.gear[G.slot]].name} goes with ${G.name}.` }, { k: 'dropped', id: m.gear[G.slot] }); delete m.gear[G.slot]; } return true; }
// offersOf: what changes a price (in 100), and a sort of service that sells you nothing
function priceShift(S, X, o) { const sort = sortHere(X), l = []; for (const G of things(S)) { const k = G.kit || {}, n = (k.price || 0) + (o.ware === 'gear' ? k.gearPrice || 0 : 0) + ((G.sorts || {})[sort] || 0); if (n) l.push({ name: G.name, n }); } return l; }
function coPrice(S, X, o, price) { if (!price) return price; const n = priceShift(S, X, o).reduce((t, x) => t + x.n, 0); return n ? Math.max(1, Math.ceil(price * (100 + Math.max(-75, n)) / 100)) : price; }
const coPriceWhy = (S, X, o) => priceShift(S, X, o).map(x => `${x.name}: this price ${signed(x.n)}%`).join('\n');
// an offer that stands in one of `some` such places: a follower to hire is a person and not a ware, and not every inn has an alewife to spare. Drawn anew whenever the place lays out new offers
const coHere = (S, o) => !o.some || rand(S) * o.some < 1;
function coShut(S, X) { const sort = sortHere(X), G = sort ? things(S).find(G => (G.refuses || []).includes(sort)) : null; return G ? `${carrying(G)} Nothing is sold to you here.` : null; }
// termsFor: the terms a thing lays on every fight (`terms`), and on a fight against the lord of a land (`lordTerms`). Numbers are added, except that the longest `idle` and `foresee` hold.
// A higher breaking point is for an enemy that has one: an enemy that never breaks (a lord, the dead) still never does.
function coTerms(S, n, t, foe) { if (things(S).some(G => G.when && G.when.burden)) refresh(S); co(S, '$').guilt = guiltNow(S);
  for (const G of things(S)) for (const T of [G.terms, n.type === 'boss' ? G.lordTerms : null]) for (const k in T || {}) if (k !== 'breakMore' || (Fight.FOES[foe] || {}).breakAt) t[k] = typeof T[k] !== 'number' ? T[k] : k === 'idle' || k === 'foresee' ? Math.max(t[k] || 0, T[k]) : (t[k] || 0) + T[k]; }
// fightOver: everything that answers the end of a fight, in this order: Guilt, a yield, low Health, a win, what is eaten or used up, a debt paid off
function coAfter(S, F, how, c, out) { const m = S.me, body = m.body;
  if (guiltNow(S) > (co(S, '$').guilt || 0)) coGuilt(S, out);
  if (how === 'yield') coYield(S, out);
  for (const f of m.followers.slice()) { const G = D.followers[f], w = G.low; if (!w || body > w.at || !m.followers.includes(f)) continue; out.push({ say: `${G.name} leaves you, because the fight ended with your Health at ${w.at} or less.` }); apply(S, [['unfollow', f]].concat(w.coin ? [['coin', -w.coin]] : []), out); }
  if (won(how)) coWon(S, F, how, c, out);
  for (const G of things(S)) { if (!withYou(S, G)) continue;
    if (G.bread && body <= G.bread.at && !S.carry.noHeal) { out.push({ say: `You eat ${G.name}, because the fight ended with your Health at ${G.bread.at} or less.` }); heal(S, G.bread.heal, out); loseGear(S, G.id, out); }
    else if (G.spent && (F.spent || []).some(x => x.id === G.spent)) { out.push({ say: `${G.name} is used up.` }); loseGear(S, G.id, out); }
    else if (G.loan && !m.deck.some(x => x.id === 'debt')) { out.push({ say: `${G.name} leaves you, because no Debt is left in your deck.` }); apply(S, [['unfollow', G.id]], out); } } }
function coYield(S, out) { const m = S.me, took = out[1] && out[1].k === 'coin' ? -out[1].n : 0, P = things(S).filter(G => G.decoy).sort((a, b) => a.decoy.coin - b.decoy.coin)[0];
  if (P && took > P.decoy.coin) { m.coin += took - P.decoy.coin; out[1].n = -P.decoy.coin; out[0] = { say: P.decoy.coin ? `You yielded. The enemy takes ${P.decoy.coin} coin and no more, because you carry ${P.name}.` : `You yielded. The enemy takes no coin, because you carry ${P.name}.` }; if (P.decoy.gone) loseGear(S, P.id, out); }
  for (const G of things(S)) { if (!withYou(S, G)) continue;
    if (isFollower(G) && (G.leaves || []).includes('yield')) { out.push({ say: `${G.name} leaves you, because you yielded.` }); apply(S, [['unfollow', G.id]].concat(G.takes ? [['coin', -G.takes]] : []), out); }
    else if (!isFollower(G) && (G.lost || []).includes('yield')) { out.push({ say: `${G.name} is taken from you, because you yielded.` }); loseGear(S, G.id, out); }
    else if (G.sings && G.sings.shame) apply(S, [['burden', 'shame', G.sings.shame, `You yielded, and ${G.name} sang of it in every house.`]], out); } }
function coWon(S, F, how, c, out) { const m = S.me, f = F.foe, lord = c.kind === 'boss', free = m.followers.some(x => D.followers[x].noWages);
  if (Fight.FOES[f.id].yields && !(F.terms && F.terms.noYield) && !(F.pw && F.pw.noYield) && mendable(S, 'shame').length) mend(S, 'shame', 'all', out);   // Shame: “removed when you next win a fight in which you could have yielded”
  for (const G of things(S)) { if (!withYou(S, G)) continue; const id = G.id, me = co(S, id), k = G.kit || {}; me.won = (me.won || 0) + 1; const nth = n => me.won % n === 0;
    if (k.spoils) { out.push({ say: `${G.name} takes ${-k.spoils} coin.` }); apply(S, [['coin', k.spoils]], out); }
    if (G.mends && mendable(S, G.mends).length) mend(S, G.mends, 1, out);
    if (G.grows && !me.grown && ((G.grows.by === 'lord' && lord) || (G.grows.by === 'won' && me.won >= G.grows.n))) coGrow(S, G, out);
    if (G.gifts && nth(G.gifts.every) && m.followers.length) { out.push({ say: `${G.name}: you give ${G.gifts.coin} coin to each follower with you.` }); apply(S, [['coin', -G.gifts.coin * m.followers.length]], out); }
    if (G.interest && nth(G.interest.every)) { out.push({ say: `${G.name}: the interest has fallen due.` }); apply(S, [['burden', 'debt', G.interest.debt, `The interest on ${G.name} fell due.`]], out); }
    if (G.wage && nth(G.wage.every) && !free) push(S, wageSheet(S, G));
    if (G.work && nth(G.work.every) && m.deck.some(upgradable)) push(S, workSheet(S, G));
    if (G.eats && nth(G.eats.every)) { if (m.deck.length <= G.eats.floor) { out.push({ say: `${G.name} finds too little in your deck, and eats of you.` }); apply(S, [['max', G.eats.max]], out); } else push(S, { kind: 'deck', why: 'remove', n: 1, burden: true, must: true, title: `${G.name} eats 1 card` }); }
    if (G.payout && lord) { out.push({ say: `The lord of this land is beaten. The house of ${G.name} pays for him, and he goes home.` }); apply(S, [['coin', G.payout], ['unfollow', id]], out); } }
  if (lord && how === 'slain') { const got = co(S, '$').prizes || (co(S, '$').prizes = {}), from = (f.called || f.name).replace(/^The /, 'the ');
    for (const id of Object.keys(D.gear)) if (D.gear[id].of === f.id && !got[id] && !Object.values(m.gear).includes(id)) { got[id] = true; push(S, { kind: 'gear', title: `Only ${from} carried this`, ids: [id] }); }
    for (const id of Object.keys(D.followers)) { const G = D.followers[id]; if (G.of !== f.id || got[id] || m.followers.includes(id)) continue; got[id] = true;
      push(S, { kind: 'event', title: G.name, from: `Left by ${from}`, text: `${f.name} ${Fight.FOES[f.id].plural ? 'are' : 'is'} slain. ${G.name} stays where the enemy fell, and may join you as a follower.`, options: [opt(`Take ${G.name}`, `${G.name} joins you`, [['follower', id]], '', { need: { room: true } }), opt('Leave it', null, [], '')] }); } } }
function coGrow(S, G, out) { const c = S.me.deck.find(x => x.bound === 'follower:' + G.id && upgradable(x)); co(S, G.id).grown = true; if (!c) return false; c.up = true; out.push({ say: `${G.name} has learned on the road with you.` }, { k: 'upgraded', id: c.id }); return true; }
// the sheets that ask: a wage or fodder (pay, or the follower leaves), and the work of a smith (pay, or not now)
function wageSheet(S, G) { const w = G.wage, fodder = w.what === 'fodder';
  return { kind: 'event', title: G.name, from: fodder ? 'Fodder' : 'The wage', text: fodder ? `${G.name} needs fodder: ${w.coin} coin. If you do not pay, ${G.name} is sold for ${w.sold} coin.` : `${G.name} asks the wage: ${w.coin} coin. If you do not pay, ${G.name} leaves you for good.`,
    options: [opt(`Pay ${w.coin} coin`, `**Coin** [-${w.coin}]`, [['coin', -w.coin]], '', { need: { coin: w.coin } }), opt(fodder ? `Sell ${G.name}` : 'Do not pay', `${G.name} leaves you${w.sold ? `\n**Coin** [+${w.sold}]` : ''}`, [['unfollow', G.id]].concat(w.sold ? [['coin', w.sold]] : []), '')] }; }
function workSheet(S, G) { const w = G.work, done = co(S, G.id).work || 0;
  return { kind: 'event', title: G.name, from: 'Work at the fire', text: `${G.name} will upgrade 1 card of your choice for ${w.coin} coin. He has done so ${done} of ${w.times} times. After the last time he leaves you, and you may take 1 of ${w.gears.n} pieces of gear he made.`,
    options: [opt(`Pay ${w.coin} coin`, `**Coin** [-${w.coin}]\n**Upgrade** 1 card of your choice`, [['coin', -w.coin], ['upgrade', { n: 1 }], ['law', 'worked', G.id]], '', { need: { coin: w.coin } }), opt('Not now', null, [], '')] }; }
DEEDS.worked = (S, out, id) => { const G = D.followers[id], me = co(S, id); if (!G || !G.work || !S.me.followers.includes(id)) return; me.work = (me.work || 0) + 1; if (me.work < G.work.times) return;
  out.push({ say: `${G.name} has done his work with you. He leaves you, and leaves what he made.` }); apply(S, [['unfollow', id], ['gears', G.work.gears]], out); };
// ways: the days a way takes you
function daysOf(S, e) { const k = (S && S.me && S.me.kit) || {}, d = e.days || 1; if (d < 2) return d; if (k.swift) return 1; return Math.max(1, d - (e.kind === 'ferry' ? 0 : k.days || 0) - (ROUGH.includes(e.kind) ? k.rough || 0 : 0)); }
// travel: what a way does to what you carry
function coMoved(S, w, out) { for (const G of things(S)) if ((G.wet || []).includes(w.way) && Fight.CARDS.fenwater) { out.push({ say: `${G.name} takes in water at the crossing.` }); apply(S, [['burden', 'fenwater', 1, `${G.name} took in water at a crossing.`]], out); } }
// camp: a thing that forbids it, and what a night does besides healing
const coNoCamp = S => { const G = things(S).find(G => G.kit && G.kit.noCamp); return G ? `${carrying(G)} You cannot make camp.` : null; };
function coNight(S, out) { for (const G of things(S)) if (G.night) { const id = (G.night.mend || []).find(b => mendable(S, b).length); if (id) mend(S, id, 1, out); } }
// meet: a toll that is not asked of you, and what the first visit to a village, a town or a city brings. The words go on the town's sheet (b.co).
function coToll(S, d) { const G = things(S).find(G => G.kit && G.kit.noToll); if (!G) return false; if (S.map.busy) S.map.busy.free = true;
  push(S, { kind: 'result', title: d.title || 'A crossing', text: `A toll of ${d.toll.coin} coin is asked here, but not of you. ${carrying(G)} You cross, and the crossing is free for the rest of the run.`, out: [] }); return true; }
function coTown(S, id, r, b, told) { const says = [];
  for (const G of things(S)) { const t = G.town; if (!t) continue; const me = co(S, G.id); me.towns = (me.towns || 0) + 1;
    if (t.coin) { apply(S, [['coin', t.coin]], []); says.push(`${G.name}: you gain ${t.coin} coin.`); }
    if (t.sites) { const ids = reveal(S, { n: t.sites, within: r.within, level: r.level, from: id }) || []; told = told.concat(ids.map(x => ({ site: x, level: r.level }))); if (ids.length) says.push(`${G.name} finds out the kind of ${plural(ids.length, 'site')} more.`); }
    if (G.grows && G.grows.by === 'towns' && !me.grown && me.towns >= G.grows.n && coGrow(S, G, [])) says.push(`${G.name} has learned on the road with you: ${Fight.CARDS[G.card].name} is upgraded.`); }
  if (says.length) b.co = says.join(' '); return told; }
// errands: what a promise kept pays besides, and the days a promise has besides
function coNamed(S, out) { const k = S.me.kit; if (k.named) apply(S, [['coin', k.named]], out); for (const G of things(S)) if (G.sings && G.sings.nerve) apply(S, [['nerve', G.sings.nerve]], out); }
const coSlack = S => (S.me.kit && S.me.kit.slack) || 0;
// For the page: what a follower or a piece of gear counts now, in lines. '' where it counts nothing.
function companyNote(S, id) { const G = D.followers[id] || D.gear[id], me = ((S.me && S.me.co) || {})[id] || {}, w = me.won || 0, l = []; if (!G) return '';
  const till = n => { const k = n - w % n; return `${k} more ${k === 1 ? 'fight' : 'fights'}`; }, free = S.me.followers.some(f => D.followers[f].noWages);
  if (G.wage) l.push(free ? `Asks nothing while ${D.followers[S.me.followers.find(f => D.followers[f].noWages)].name} is with you.` : `Asks ${G.wage.what === 'fodder' ? 'fodder' : 'the wage'} after you win ${till(G.wage.every)}.`);
  if (G.work) l.push(`Offers work after you win ${till(G.work.every)}. Upgrades done: ${me.work || 0} of ${G.work.times}.`);
  if (G.eats) l.push(`Eats after you win ${till(G.eats.every)}.`); if (G.gifts) l.push(`You give after you win ${till(G.gifts.every)}.`); if (G.interest) l.push(`The interest falls due after you win ${till(G.interest.every)}.`);
  if (G.grows) l.push(me.grown ? 'Has learned: the card is upgraded.' : G.grows.by === 'won' ? `Fights won together: ${w} of ${G.grows.n}.` : G.grows.by === 'towns' ? `Places entered together: ${me.towns || 0} of ${G.grows.n}.` : '');
  return l.filter(Boolean).join('\n'); }
const company = { ROUGH, MULE, things, note: companyNote, shift: priceShift, loseGear };

// ==== EXPANSION 3A begin (data/x3a.js, WORLD.md and MAP.md "The Long Winter") ====
Fight.TOOLS.of = id => (D.gear || {})[id] || null;   // gear with a button: fight.js finds it here
ERRANDS.kinds.hunt.own.push('mdogs', 'arnfrost', 'thawed', 'tithebeast', 'sled', 'chainbear', 'shewolf');   // hunted under their own names
// what this run remembers of its fights: S.past = { slain: [ids], spared: [ids], away: [ids], outlasted: [ids] }, the latest last. Events with `recalls` ask it
const beast = id => ((Fight.FOES[id] || {}).voice || {}).nature === 'beast';
const pastFits = (id, who) => { const K = Fight.FOES[id]; return !!K && (Fight.FOES[who] ? id === who : who === 'beast' ? beast(id) : (K.voice || {}).nature === 'living' && (who !== 'lord' || K.role === 'boss')); };
function remember(S, how, id) { const P = S.past = S.past || {}, l = P[how] = P[how] || []; const i = l.indexOf(id); if (i >= 0) l.splice(i, 1); l.push(id); }
ALSO.after.push((S, F, how) => { const k = how === 'slain' ? 'slain' : how !== 'broke' ? null : F.outlasted ? 'outlasted' : F.spared ? 'spared' : 'away'; if (k) remember(S, k, F.foe.id); });
// an event that comes back to something you did: its words and its options, with the enemy's name in them. A memory is used once
function recalled(S, e, M) { for (const r of (e && e.recalls) || []) { const l = ((S.past || {})[r.how] || []).filter(id => pastFits(id, r.who) && !((S.past.told || {})[e.id] === id)), id = l[l.length - 1]; if (!id) continue; const n = Fight.FOES[id].name.replace(/^The /, 'the '), N = n[0].toUpperCase() + n.slice(1);
    (S.past.told = S.past.told || {})[e.id] = id; return Object.assign(M, { text: r.text.replace(/\{foe\}/g, n).replace(/\{Foe\}/g, N), options: r.options, recalls: id }); } return M; }
// gear that grows (`gains`): how often it has grown stands in S.me.co[id].gained
const gained = (S, G) => G.gains ? Math.min(G.gains.most, (((S.me.co || {})[G.id]) || {}).gained || 0) : 0;
{ const kit0 = coKit; coKit = function (S, add) { kit0(S, add); for (const G of things(S)) { const n = gained(S, G); if (n && G.gains.kit) add(Object.fromEntries(Object.entries(G.gains.kit).map(([k, v]) => [k, v * n]))); } }; }
{ const terms0 = coTerms; coTerms = function (S, n, t, foe) { terms0(S, n, t, foe); for (const G of things(S)) { const x = gained(S, G); if (x && G.gains.terms) for (const k in G.gains.terms) t[k] = (t[k] || 0) + G.gains.terms[k] * x; } }; }
{ const won0 = coWon; coWon = function (S, F, how, c, out) { won0(S, F, how, c, out); const lord = c.kind === 'boss', strong = lord || (Fight.FOES[F.foe.id] || {}).role !== 'ordinary';
    for (const G of things(S)) { if (G.hides && how === 'slain' && beast(F.foe.id)) { out.push({ say: `${G.name} sells the hide.` }); apply(S, [['coin', G.hides]], out); } const W = G.gains; if (!W || !withYou(S, G)) continue; const me = co(S, G.id); if ((me.gained || 0) >= W.most || !(W.on === 'won' || (W.on === 'strong' && strong) || (W.on === 'lord' && lord && how === 'slain'))) continue;
      me.gained = (me.gained || 0) + 1; refresh(S); if (W.kit && W.kit.max) S.me.body += W.kit.max; out.push({ say: `${G.name} has grown (${me.gained} of ${W.most}). ${W.what}` }); }
    tamed(S, out, how === 'slain' ? F.foe.id : null); }; }
// a follower who brings the beast you have beaten: his card becomes that beast
function tamed(S, out, now) { for (const G of things(S)) { const T = G.tames, me = T && co(S, G.id); if (!T || me.tamed || !((S.past || {}).slain || []).concat(now || []).includes(T.foe)) continue; me.tamed = true; refresh(S); out.push({ say: `${G.name} has his bear back. ${Fight.CARDS[G.card].name} in your deck becomes ${Fight.CARDS[T.card].name}.` }); } }
{ const refresh0 = refresh, turn = (S, back) => { for (const f of S.me.followers) { const G = D.followers[f] || {}, T = G.tames, me = (S.me.co || {})[f] || {}; if (!T || !me.tamed) continue; for (const c of S.me.deck) if (c.bound === 'follower:' + f && c.id === (back ? T.card : G.card)) c.id = back ? G.card : T.card; } };
  refresh = function (S) { turn(S, true); const r = refresh0(S); turn(S, false); return r; }; }
{ const joined0 = coJoined; coJoined = function (S, id, out) { joined0(S, id, out); tamed(S, out); }; }
{ const note0 = companyNote; companyNote = function (S, id) { const G = D.gear[id], l = [note0(S, id)]; if (G && G.gains && S.me) l.push(`Has grown ${gained(S, G)} of ${G.gains.most} times.`); return l.filter(Boolean).join('\n'); }; company.note = companyNote; }
// a lord you have outlasted (fight.js, sunrise): won, for the smaller prize. The words are its own, half the coin is paid (as for an enemy that gets away), and 1 piece of gear is offered
{ const over0 = fightOver; fightOver = function (S) { const F = S.fight, out = !!(F && F.done && F.outlasted), n = out ? S.queue.length : 0, ok = over0(S); if (!out || !ok) return ok; const K = Fight.FOES[F.foe.id] || {}, M = [S.modal].concat(S.queue).find(m => m && m.kind === 'result' && m.foe === F.foe.id); if (!M) return ok;
    M.text = (K.end || {}).outlast || M.text; M.title = 'The sun rises'; M.outlasted = true; M.out = (M.out || []).map(o => o.say && /^An enemy that gets away/.test(o.say) ? { say: 'You have outlasted the enemy. That counts as a win, for half the coin and no trophy.' } : o);
    const g = S.queue.concat([S.modal]).find(m => m && m.kind === 'gear' && /^Taken from/.test(m.title || '') && m.ids.length > 1); if (g) g.ids = g.ids.slice(0, 1); return ok; }; }
// ==== EXPANSION 3A end ====

// ==== EXPANSION 4D begin ==== followers who want something (data/x4d.js, `wish`). S.me.co[id].wish: 1 once it is fulfilled; .beasts: beasts let live. A wish that is betrayed ends with the follower gone.
//   city         fulfilled on coming into a city together; betrayed by a fight with a lord before that        pay, rich     paid at a place of rest (keepers.js, wants); betrayed by a won fight with so much coin
//   beasts       so many beasts that got away or were let go; betrayed by one slain                           gear, most    a Rare piece of yours (keepers.js, wants); betrayed by carrying so many after a won fight
//   stead        in a fight with a lord they die in your place, once (fight.js, terms.stead); betrayed by a yield             kit   what they bring from then on
const wishOf = (S, f) => { const G = D.followers[f], w = G && G.wish; return w && S.me.followers.includes(f) && !((S.me.co || {})[f] || {}).wish ? w : null; };
function wishDone(S, f, out) { const G = D.followers[f], w = wishOf(S, f); if (!w) return false; co(S, f).wish = 1; if (w.done) out.push({ say: w.done, good: true }); const c = S.me.deck.find(x => x.bound === 'follower:' + f && upgradable(x)); if (c) { c.up = true; out.push({ k: 'upgraded', id: c.id }); }
  if (w.city) apply(S, [['nerveMax', 1]], out); if (w.beasts) apply(S, [['max', 4]], out); refresh(S); return true; }
// the lines for the sheet of a town: a city seen
function wishTown(S, X) { const l = []; if (X.size !== 'city') return l; for (const f of S.me.followers.slice()) { const w = wishOf(S, f); if (w && w.city && wishDone(S, f, [])) l.push(`${w.done} ${Fight.CARDS[D.followers[f].card].name} is upgraded, and your maximum Nerve rises by 1.`); } return l; }
{ const kit0 = coKit; coKit = function (S, add) { kit0(S, add); for (const f of S.me.followers) { const w = (D.followers[f] || {}).wish; if (w && w.kit && ((S.me.co || {})[f] || {}).wish === 1) add(w.kit); } }; }
{ const joined0 = coJoined; coJoined = function (S, id, out) { const me = co(S, id); delete me.wish; delete me.beasts; delete me.lords /* EXPANSION 6a */; joined0(S, id, out); if (api.joined4 && S.me.followers.includes(id)) api.joined4(S, id); }; }
{ const terms0 = coTerms; coTerms = function (S, n, t, foe) { terms0(S, n, t, foe); if (n.type !== 'boss') return; const f = S.me.followers.find(f => (wishOf(S, f) || {}).stead); if (f) t.stead = { n: wishOf(S, f).stead, id: f, card: D.followers[f].card }; }; }
{ const after0 = coAfter; coAfter = function (S, F, how, c, out) { after0(S, F, how, c, out); const m = S.me, go = (f, say, fx) => { out.push({ say }); apply(S, [['unfollow', f]].concat(fx || []), out); };
    for (const f of m.followers.slice()) { const w = wishOf(S, f), G = D.followers[f], me = co(S, f); if (!w) continue;
      if (w.stead && F.stead) { me.wish = 1; go(f, `${G.name} died in your place, as she wanted.`); } else if (w.stead && how === 'yield') go(f, `${G.name} leaves you, because you yielded.`, [['burden', 'shame', 1]]);
      if (w.city && c.kind === 'boss' && (S.map || !api.X6 || !api.X6.lords || api.X6.lords(S, f)) /* EXPANSION 6a: after the third here */) go(f, `${G.name} goes home. She has seen a lord fight, and no city.`);
      if (w.beasts && beast(F.foe.id)) { if (how === 'slain') go(f, `${G.name} leaves you, because you have slain a beast.`, [['burden', 'guilt', 1]]); else if (how === 'broke') { me.beasts = (me.beasts || 0) + 1; if (me.beasts >= w.beasts) wishDone(S, f, out); } }
      if (w.rich && won(how) && m.coin >= w.rich) go(f, `${G.name} takes his ${w.pay} coin and leaves you. You could have paid him.`, [['coin', -w.pay]]);
      if (w.most && won(how)) { const l = Object.values(m.gear).filter(id => D.gear[id] && !D.gear[id].cursed && D.gear[id].tier >= w.gear); if (l.length >= w.most) { const id = l[Math.floor(rand(S) * l.length)]; go(f, `${G.name} leaves you in the night, with ${D.gear[id].name}.`); loseGear(S, id, out); } } } }; }
// what is still open stands on the plate of the follower
{ const note0 = companyNote; companyNote = function (S, id) { const G = D.followers[id], w = G && G.wish, me = ((S.me && S.me.co) || {})[id] || {}, l = [note0(S, id)]; if (w) l.push(me.wish ? w.done : w.beasts ? `The wish is open. Beasts let live: ${me.beasts || 0} of ${w.beasts}.` : 'The wish is open.'); return l.filter(Boolean).join('\n'); }; company.note = companyNote; }
const wishShort = (S, id) => { const w = (D.followers[id] || {}).wish; return !w ? '' : ((S.me.co || {})[id] || {}).wish ? w.done : w.short; };
// ==== EXPANSION 4D end ====

const api = { atHand, heroOf, itemOf, wishDone, wishTown, wishShort, /* EXPANSION 4D */ recalled, beast, gained, /* EXPANSION 3A */ choices, answer, clashes, fullOf, ODDS, weighted, push, PURSE, SPARE, ALSO, givenName, fullName, ATTRS, SLOTS, RARITY, D, use, refresh, fits, idle, gearPrice, room, oathbound, burdens, band, law, newRun, die, drawCards, drawGear, cardPrice, apply, needs, lack, gives, settle, dealDoor, doorOption, doorLack, doorsOf, tidy, open, fight, serviceOffers, heals, upgradable, door, choose, next, offersOf, buy, eligible, pickCard, takeCard, takeGear, stakes, fightOver, advance,
  // the run on the map
  GROWTH, CAMP, KNOW, LAND, world: worldOf, ways, travel, camp, campPlan, campOff, visit, visitOff, shop, know, sight, strength, levelOf, standing, reveal, within: (S, id, n) => within(worldOf(S), id, n), lordsKnown, dealt: (S, id) => dealt(S, worldOf(S).sites[id]), growth, lawWords, carryWords, jump,
  // errands and favour
  ERRANDS, FAVOUR, errands, board, boardOf, take, takeErrand, giveUp, giveUpOff, favourOf, wayTo: (S, to, from) => S && S.map && worldOf(S) ? wayBetween(S, from != null ? from : S.map.at, to) : null,
  // the company
  daysOf, slotsOf, swapOf, company };
Object.assign(api, { RETURN, returnOf, returnHere, fightOver: fightDone, offersOf: offersKept, sight: sightKept, standing: standingKept });   // places that remember you ("coming back", above)
api.lawNow = S => isSecond(S, S && S.map ? landAt(S) : null) ? lawNow2(S) : lawNow(S); Object.assign(api, { LAWS, lawKey, lawPlace, dealLaws, isSecond, ruleOf });   // the law of the land as the page shows it

// ==== THE LIVING LAND, step 1 (design/world/living/LIVING.md; the rules are in troubles.js, the numbers and words in data/troubles.js) ====
// Troubles (war, fever, failed harvest, fair), the news of them, emptied sites that somebody else takes, and enemies that ran and are met again.
// Everything is laid over the functions above, in this one block. Above it, only the lines marked "the living land" call into it (liveDeal,
// liveUp, liveGone, liveHeld, liveEnded, liveRet), and S.v is 5. What a saved run keeps is in S.map: troubles { turned }, heard, slots, ran, lay
// (troubles.js, part 2, says what each holds). Without troubles.js on the page the game runs as it did, and an emptied site stays empty.
const TROUBLES = typeof module !== 'undefined' && module.exports ? require('./troubles.js') : root.Troubles;
let worldDealt = worldOf;   // the world as it was dealt, before what the traveller knows has changed is laid over it
const LIVING = !TROUBLES ? null : TROUBLES.living({ Fight, D, landData, base: S => worldDealt(S), world: S => worldOf(S), know, learn, push, siteStep: S => siteStep(S),
  lawFoe: S => !!law(S).foe, lawKey, oneFoe: kind => { const K = kind && D.land ? D.land.kind(landData(), kind) : null; return !!((LAND[kind] || {}).foe || (K && K.one)); },
  hunts: S => new Set(openErrands(S).map(e => e.to).filter(x => x != null)),
  later: (S, land, day) => !!api.realmsLater && api.realmsLater(S, land, day), rule: (S, id) => api.realmsRule ? api.realmsRule(S, id) : null, due: (S, id, s) => api.realmsDue ? api.realmsDue(S, id, s) : s.d + s.w, quiet: (S, id) => api.realmsQuiet ? api.realmsQuiet(S, id) : null,   // THE REALMS (added line): what holds in a whole land (realms.js)
  plain: (S, site) => { const W = worldDealt(S); return D.land.deal(W, W.sites[site.id] || site, landData(), grownAt(S, site), facesAt(S, site)); }, thin: (S, site, ids, only) => D.land.fresh(D.land.thin(worldDealt(S), site, landData(), ids, only && !S.map.done[site.id] ? grownAt(S, site) : growth(S), only), only && !S.map.done[site.id] ? facesAt(S, site) : facesNow(S)) });   // EXPANSION 4R: new faces
function liveDeal(S, site, d) { return LIVING && S && S.map && D.world ? LIVING.deal(S, site, d) : d; }
function liveUp(S) { return LIVING && D.world ? LIVING.up(S) : 0; }
function liveGone(S) { return !!LIVING && !!D.world && LIVING.gone(S); }
function liveHeld(S, id) { return !!LIVING && LIVING.held(S, id); }
function liveEnded(S, c, how) { return LIVING && D.world ? LIVING.ended(S, c, how) : 'This site stays empty for the rest of the run.'; }
function liveRet(S, id) { return LIVING ? LIVING.retOf(S, id) : { state: 'over', text: 'Cleared for good.', rule: null, n: null }; }
if (LIVING) { const world0 = worldOf, pass0 = pass, meet0 = meet, travel0 = travel, price0 = favourPrice, offers0 = offersOf, sight0 = sight, risk0 = nightRisk, level0 = levelOf, open0 = openFight, out0 = setOut, return0 = returnOf, live = S => !!(S && S.map && D.world && D.land);
  worldDealt = world0; worldOf = function (S) { const W = world0(S); return W && typeof D.world === 'function' ? LIVING.world(S, W) : W; };
  setOut = function (S) { const r = out0.apply(null, arguments); if (live(S)) LIVING.begin(S); return r; };
  pass = function (S, n, told) { pass0(S, n, told); if (live(S)) { LIVING.tick(S); LIVING.see(S); } };                                   // days pass: waits end, and what stands in your land is seen
  travel = function (S, id) { const ok = travel0(S, id); if (ok && live(S)) LIVING.arrive(S, id); return ok; };
  // a town that is shut, sacked or empty is met at its gate; anywhere else the place is met as it was, and a town, a village or an inn tells its tidings (`tidings`, on its sheet)
  meet = function (S, site, b) { if (live(S) && LIVING.gate(S, site, b)) return; meet0(S, site, b); if (!live(S)) return; const rows = LIVING.tell(S, site), X = rows && [S.modal].concat(S.queue).find(x => x && ((x.kind === 'town' && x.site === site.id) || (x.kind === 'shop' && !x.town && x.key && +String(x.key).split(':')[0] === site.id))); if (X) X.tidings = rows; };
  openFight = function (S, n) { const r = open0(S, n); if (S.fight && n && n.site != null && live(S)) LIVING.begun(S, n); return r; };
  favourPrice = function (S, site, price) { const p = price0(S, site, price); return live(S) ? LIVING.price(S, site, p) : p; };
  offersOf = function (S) { const l = offers0(S), X = S.modal, why = live(S) && X && X.town ? LIVING.priceWhy(S, X.town.site) : []; return why.length ? l.map(o => o.usual != null ? Object.assign({}, o, { why: [o.why].concat(why).filter(Boolean).join('\n') }) : o) : l; };
  // what is seen of a site: what you know of the troubles of its land, and of a town's gate. Where you know that a trouble makes the land one grade harder, its grade is given so (`usual`: what it is without the trouble)
  sight = function (S, id) { const o = sight0(S, id); if (o && o.land && live(S)) { o.land.troubles = LIVING.landNews(S, o.land.id); if (o.land.grade < 3 && o.land.troubles.some(r => r.hard)) { o.land.usual = o.land.grade; o.land.grade++; } o.gate = LIVING.gateNews(S, id); } return o; };
  nightRisk = function (S, more) { const r = risk0(S, more), l = landAt(S), g = l ? D.land.gradeOf(l) : 3; return r && g < 3 && live(S) && LIVING.hardHere(S, l.id) ? Math.min(CAMP.most, r + CAMP.risk[g + 1] - CAMP.risk[g]) : r; };
  levelOf = function (S, id) { const o = level0(S, id); if (!o || !live(S)) return o; const d = (sight0(S, id) || {}).holds || {}, i = o.parts.findIndex(p => /mine/.test(p.why)), add = []; let mine = i >= 0 ? o.parts[i].n : 0;
    if (d.ran != null) { const n = TROUBLES.SLOTS.ran.up; add.push({ n, why: 'for an enemy that ran from you and is met again' }); mine -= n; }
    if (d.harder != null) { const n = LIVING.stepAt(S, worldDealt(S).sites[id].land); add.push({ n, why: 'from the trouble in this land (one grade harder)' }); mine -= n; }
    if (add.length) { if (i >= 0) { if (mine > 0) o.parts[i].n = mine; else o.parts.splice(i, 1); } o.parts.push(...add); } return o; };
  returnOf = function (S, id) { const g = live(S) && S.map.done[id] ? LIVING.gateNews(S, id) : null; return g && g.state !== 'shut' ? { state: 'over', text: g.text, rule: null, n: null } : return0(S, id); };
  Object.assign(api, { world: worldOf, travel, levelOf, returnOf, Troubles: LIVING, TROUBLES, worldDealt: S => worldDealt(S) }); }
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Run = api;
// =====================================================================================================================================================
// KEEPERS (added block). A service at a place is kept by a person with a menu, a want and a temper; a town has a day; strangers are met by luck.
// The rules are in keepers.js, the content in data/keepers.js, data/days.js and data/strangers.js. Here the run only hands over what those rules
// read, and takes back the eight functions they wrap. Every price a keeper sets is worked out in one place: priceOf in keepers.js, called from offersOf.
// Without keepers.js, or without the data, the game plays as it did.
// =====================================================================================================================================================
{ const KP = typeof module !== 'undefined' && module.exports ? require('./keepers.js') : root.Keepers;
  if (KP) { const k = KP.attach({ D, Fight, api, mix32, dice, DEEDS, ERRANDS, FAVOUR, worldOf, realmAt, landOf, dealt, dealtBase: (S, site) => D.land.deal(worldOf(S), site, landData(), grownAt(S, site), facesAt(S, site)), period, favourNow, favourDoes, moveFavour, reckon, dealOffer, apply, lack, idle, law, won, gives, heals, errandView,
      loseGear: (S, id, out) => loseGear(S, id, out),   // EXPANSION 3K (added line)
      pass: (S, n, out) => pass(S, n, out),   // EXPANSION 4D (added line): days that go by while you wait at a counter
      push, shopSheet, serviceOffers, offersOf, buy, next, fits, pickCard, fightOver, advance: S => advance(S), sight: api.sight });
    push = k.push; shopSheet = k.shopSheet; offersOf = k.offersOf; buy = k.buy; next = k.next; fits = k.fits; pickCard = k.pickCard; fightOver = k.fightOver;
    Object.assign(api, { fits, buy, next, pickCard, sight: k.sight }, k.api);
    // ---- EXPANSION 3K begin ---- the line of a temper as it stands now, the second way to pay, and what holds in your next fights (x3k.js)
    if (k.tempers) { const X3 = k.tempers, terms0 = termsFor; termsFor = (S, n, extra, foe) => X3.terms(S, n, terms0(S, n, extra, foe)); Object.assign(api, { temperNow: (S, kp) => X3.now(S, kp), keepWay: (S, j) => X3.take(S, j), termsFor: (S, n, extra, foe) => termsFor(S, n, extra, foe) }); }
    // ---- EXPANSION 3K end ----
  } }
// =====================================================================================================================================================
// THE HAND (added block). Your hand in a trouble: deeds in a town or at a shut gate, loads to buy and sell, ties that bind, and Renown.
// The rules are in deeds.js, the words and the numbers in data/deeds.js, the cards in design/cards/hand.js. Here the run hands over what those rules read, and
// takes back the functions they wrap. Without deeds.js, or without its data, the game plays as it did.
// =====================================================================================================================================================
{ const HD = typeof module !== 'undefined' && module.exports ? require('./deeds.js') : root.Hand;
  if (HD && LIVING) { const h = HD.attach({ D, Fight, api, LIVING, DEEDS, worldOf, realmAt, oathbound, favourNow, favourKept, moveFavour, levelNow, room, won, apply: (S, fx, out) => apply(S, fx, out), advance: S => advance(S), meet: (S, site, b) => meet(S, site, b),
      push, next, fits, fightOver, openFight, termsFor, pass });
    push = h.push; next = h.next; fits = h.fits; fightOver = h.fightOver; openFight = h.openFight; termsFor = h.termsFor; pass = h.pass;
    Object.assign(api, { fits, next }, h.api); } }
// =====================================================================================================================================================
// THE ROAD (added block). People who go about the land on their own errands, and rivals who live as the traveller does (step 4 of the living map).
// The rules are in wanderers.js, the words and the numbers in data/wanderers.js, the rivals as enemies in design/cards/rivals.js. Here the run hands over what those
// rules read, and takes back the functions they wrap. Without wanderers.js, or without its data, the game plays as it did.
// =====================================================================================================================================================
{ const RD = typeof module !== 'undefined' && module.exports ? require('./wanderers.js') : root.Wanderers;
  if (RD && LIVING) { const w = RD.attach({ D, Fight, api, LIVING, ERRANDS, law, worldOf, realmAt, oathbound, favourNow, favourKept, moveFavour, levelNow, room, won, fits, know, learn, look, move, coMoved, reveal, wayBetween, reckon, dealOffer, takeErrand, errandWords, errandsArrive, dealt, period, dice, idleNow, push,
      apply: (S, fx, out) => apply(S, fx, out), advance: S => advance(S), pass, travel, next, openFight, termsFor, fightOver, meet, offerOff, errandView, breakErrand, favourPrice });
    pass = w.pass; travel = w.travel; next = w.next; openFight = w.openFight; termsFor = w.termsFor; fightOver = w.fightOver; meet = w.meet; offerOff = w.offerOff; errandView = w.errandView; breakErrand = w.breakErrand; favourPrice = w.favourPrice;
    Object.assign(api, { travel, next }, w.api); } }
// =====================================================================================================================================================
// THE WAYS (added block). How you travel, the leads, and who is after you (step 5 of the living map).
// The rules are in ways.js, the words and the numbers in data/ways.js and data/leads.js, the pursuers as enemies in design/cards/hunters.js. Here the run hands over what those
// rules read, and takes back the functions they wrap. Without ways.js, or without its data, the game plays as it did.
// =====================================================================================================================================================
{ const WY = typeof module !== 'undefined' && module.exports ? require('./ways.js') : root.Ways;
  if (WY && LIVING) { const w = WY.attach({ D, Fight, api: Object.assign({}, api), LIVING, worldOf, realmAt, oathbound, moveFavour, levelNow, won, know, learn, reckon, errandWords, idleNow, push, nightly, campPlan, apply: (S, fx, out) => apply(S, fx, out), advance, pass: (S, n, out) => pass(S, n, out), travel, ways, daysOf, next, openFight, termsFor, fightOver, meet, breakErrand, camp }, api);
    ways = w.ways; daysOf = w.daysOf; travel = w.travel; meet = w.meet; advance = w.advance; next = w.next; openFight = w.openFight; termsFor = w.termsFor; fightOver = w.fightOver; breakErrand = w.breakErrand; camp = w.camp;
    Object.assign(api, { ways, daysOf, travel, next, advance }, w.api); } }
// =====================================================================================================================================================
// THE REALMS (added block). A land at peace, the empty seat of a beaten lord, and what realms do (step 6 of the living map).
// The rules are in realms.js, the words and the numbers in data/realms.js. Here the run hands over what those rules read, and takes back the functions they wrap; the
// few lines above that are marked THE REALMS ask those rules where nothing could be laid over. Without realms.js, or without its data, the game plays as it did.
// =====================================================================================================================================================
{ const RL = typeof module !== 'undefined' && module.exports ? require('./realms.js') : root.Realms;
  if (RL && LIVING) { const r = RL.attach({ D, Fight, api: Object.assign({}, api), LIVING, TROUBLES, worldOf, realmAt, favourNow, moveFavour, growth, levelNow, won, know, learn, look, move, idleNow, push, landData, openErrands, breakErrand, dealt: (S, site) => dealt(S, site), apply: (S, fx, out) => apply(S, fx, out), advance, pass, travel, next, openFight, termsFor, fightOver, meet, nightRisk, returnOf, levelOf: api.levelOf, campPlan: api.campPlan }, api);
    pass = r.pass; travel = r.travel; meet = r.meet; next = r.next; openFight = r.openFight; termsFor = r.termsFor; fightOver = r.fightOver; breakErrand = r.breakErrand; nightRisk = r.nightRisk; returnOf = r.returnOf;
    Object.assign(api, { travel, next, returnOf }, r.api); } }
// =====================================================================================================================================================
// THE DEATHS (added block). Rulers and lords may die without you, by a cause that can be seen, and somebody follows them (step 7 of the living map).
// The rules are in deaths.js, the words and the numbers in data/deaths.js. Here the run hands over what those rules read, and takes back the functions they wrap; the
// few lines above that are marked THE DEATHS ask those rules where nothing could be laid over. Without deaths.js, or without its data, the game plays as it did.
// =====================================================================================================================================================
{ const DT = typeof module !== 'undefined' && module.exports ? require('./deaths.js') : root.Deaths;
  if (DT && LIVING) { const x = DT.attach({ D, Fight, LIVING, TROUBLES, worldOf, growth, won, learn, push, landData, openErrands, favourKept, moveFavour, apply: (S, fx, out) => apply(S, fx, out), travel, meet, fightOver, returnOf, lordsKnown, levelOf: api.levelOf, landPeace: api.landPeace }, api);
    travel = x.travel; meet = x.meet; fightOver = x.fightOver; returnOf = x.returnOf;
    Object.assign(api, { travel, returnOf }, x.api); } }
// =====================================================================================================================================================
// THE WORK (added block). Followers with work: one is sent away and comes back, or does not; and each does something in camp (step 7 of the living map).
// The rules are in work.js, the words and the numbers in data/work.js. Here the run hands over what those rules read, and takes back the functions they wrap; the few lines above
// that are marked THE WORK keep the place of whoever is away. Without work.js, or without its data, the game plays as it did.
// =====================================================================================================================================================
{ const WK = typeof module !== 'undefined' && module.exports ? require('./work.js') : root.Work;
  if (WK && LIVING) { const w = WK.attach({ D, Fight, api: Object.assign({}, api), LIVING, TROUBLES, ERRANDS, worldOf, realmAt, moveFavour, won, know, learn, wayBetween, openErrands, errandView, mendable, upgradable, refresh, idleNow, dealt: (S, site) => dealt(S, site), keepErrand: (S, id) => keepErrand(S, id), apply: (S, fx, out) => apply(S, fx, out), pass, travel, openFight, termsFor, fightOver, nightRisk, camp, favourPrice, campPlan: api.campPlan }, api);
    pass = w.pass; travel = w.travel; openFight = w.openFight; termsFor = w.termsFor; fightOver = w.fightOver; nightRisk = w.nightRisk; camp = w.camp; favourPrice = w.favourPrice;
    Object.assign(api, { travel, camp }, w.api); } }
// =====================================================================================================================================================
// TRAVEL ORDERS (added block). A place further along the roads, walked to stop by stop. The rules are in orders.js: nothing on the way is skipped, every leg is one travel().
// =====================================================================================================================================================
{ const OR = typeof module !== 'undefined' && module.exports ? require('./orders.js') : root.Orders;
  if (OR) { const o = OR.attach({ worldOf, daysOf: (S, e) => daysOf(S, e), know: (S, id) => know(S, id), idleNow, heldSeat, travel }, api); travel = o.travel; Object.assign(api, { travel }, o.api); } }
// ==== EXPANSION 3O begin ====
// THE ORDEAL. What a character lives through: one story at a time, from the first day of a run until death (design/world/living/DRIVES.md).
// The rules are in ordeal.js, the stories in data/stories/, one file for each. Here the run hands over what those rules read, and takes back the functions they wrap.
// A run without S.map.ordeal (Run.ordealOn makes it) plays as it did, and so does the game without ordeal.js or without a story.
{ const OD = typeof module !== 'undefined' && module.exports ? require('./ordeal.js') : root.Ordeal;
  if (OD) { const o = OD.attach({ D, Fight, LIVING, worldOf, wayBetween, reckon, levelNow, room, lack, learn, refresh, push, won, idleNow, apply: (S, fx, out) => apply(S, fx, out), advance, travel, daysOf, camp, meet, next, openFight, termsFor, fightOver, sight: api.sight }, api);
    advance = o.advance; travel = o.travel; daysOf = o.daysOf; camp = o.camp; meet = o.meet; next = o.next; openFight = o.openFight; termsFor = o.termsFor; fightOver = o.fightOver;
    const new0 = newRun; newRun = function (seed, hero, q) { const S = new0(seed, hero, q); if (q && q.ordeal) api.ordealOn(S, q.ordeal === true ? {} : q.ordeal); return S; };
    Object.assign(api, { newRun, advance, travel, daysOf, camp, next, sight: o.sight }, o.api); } }   // the end of a fight stays fightDone (above), which calls the one that is laid over here
// ==== EXPANSION 3O end ====
// =====================================================================================================================================================
// THE LEDGER (added block). What the traveller learned, where and when: S.map.log, and the six leaves that are read from it.
// The rules are in ledger.js, what anybody knows at the start in data/ledger.js. Here the run hands over what those rules read, and lets them write down what
// came of each step. Nothing in the game reads the log: without ledger.js the game plays as it did.
// =====================================================================================================================================================
{ const LG = typeof module !== 'undefined' && module.exports ? require('./ledger.js') : root.Ledger;
  if (LG && LIVING) { const l = LG.attach({ D, Fight, api, LIVING, TROUBLES: api.TROUBLES, worldOf, errandWords, errandById, keepErrand, breakErrand }); keepErrand = l.keepErrand; breakErrand = l.breakErrand; Object.assign(api, l.api); } }

// ==== EXPANSION 3C begin (The Old Things) ====
// PAIRS (data/x3c.js). Two pieces of gear with `pair` naming each other: while you wear both, `both` { kit, terms, card } counts once. While you wear one, the other is PARTNER times as likely where gear is drawn (drawGear).
// THE DOOR IN THE FIELD (fight.js, goThrough). On the map it leads to a site that is no fight, farther away the further it stands open; you arrive there, no days pass, and the door still stands where it was.
//   In the Gauntlet it leads past the next step of the road (the next 2 from round DOOR.two on), but never past a camp or a lord. F.leads holds one entry for each step: { to | skip, text (what the button says), say (what the end says) }.
//   Either way the fight pays nothing. The sites seen through the door are known afterwards, however the fight ends.
{ const terms0 = coTerms, open0 = openFight, siteStep0 = siteStep;
  coTerms = function (S, n, t, foe) { terms0(S, n, t, foe); for (const P of pairsOf(S)) for (const k in (P.both || {}).terms || {}) { const v = P.both.terms[k]; t[k] = typeof v !== 'number' ? v : k === 'foresee' ? Math.max(t[k] || 0, v) : (t[k] || 0) + v; } };
  openFight = function (S, n) { const r = open0(S, n); if (S.fight && (Fight.FOES[S.fight.foe.id] || {}).odd === 'door' && !S.fight.leads) S.fight.leads = doorLeads(S); return r; };
  siteStep = function (S) { const M = S.map, b = M && M.busy; if (!b || b.through == null) return siteStep0(S); const to = b.through; M.busy = null; if (to === M.at || !worldOf(S).sites[to]) return;
    const kept0 = M.from; move(S, to); M.from = kept0; learn(S, to, 2); look(S); const kept = errandsArrive(S, to); if (M.done[to]) return; M.busy = { site: to, knew: false }; if (kept) M.busy.kept = true; if (!S.modal) siteStep(S); };
  ALSO.after.push((S, F, how, c, out) => { if (!F.leads || !F.leads.length) return; const L = F.leads[Math.min(F.through ? F.through.steps : F.foe.ajar || 1, F.leads.length) - 1], M = S.map, G = S.g;
    if (M) { const seen = F.leads.slice(0, F.foe.ajar || 1).filter(l => l.to != null && know(S, l.to) < 2); for (const l of seen) learn(S, l.to, 2); if (seen.length) out.push({ say: `${plural(seen.length, 'site')} you saw through the door ${seen.length === 1 ? 'is' : 'are'} shown on the map.` }); }
    if (!F.through) return; if (M && L.to != null) { M.busy = M.busy || { site: M.at, again: true }; M.busy.through = L.to; } if (G && L.skip) G.steps.splice(G.at + 1, L.skip); });
  Object.assign(api, { pairOf, pairsOf, doorLeads }); }
ERRANDS.kinds.hunt.own.push('welldrinker', 'secondshadow', 'countedstone', 'crossbride', 'fielddoor', 'nightmill', 'namelender'); ERRANDS.kinds.hunt.as.tallowmaker = '{m} the Tallow-Maker';   // how a promise to kill one of them names it
// ==== EXPANSION 3C end ====
// ==== EXPANSION 3B: gear with a curse (data/x3b.js, `cursed: true`; MAP.md, "Cursed gear") begin ====
// A cursed piece cannot be taken off, and no other piece goes into its slot. A shrine frees you of it for coin, and so does every market of the Gauntlet; an event may do it too (the effect `uncurse`).
// While you wear one, the shrine that is the fewest moves away is on your map, and the piece says where it is.
{ const FREED = 12, cursedOf = S => Object.values(S.me.gear).filter(id => D.gear[id] && D.gear[id].cursed), sortIs = id => D.land && D.land.sortOf(landData(), id);
  const blocks = (S, id) => { const G = D.gear[id], b = G && boundIn(S, G.slot); return b && b !== id ? b : null; }, shut = (S, id) => { const b = blocks(S, id); return b ? `You cannot take it: ${D.gear[b].name} is in your ${SLOTS[D.gear[b].slot]} slot and cannot be taken off.` : null; };
  // the nearest place with a shrine, by moves: { site, name, days }
  function nearShrine(S) { if (!S.map || !worldOf(S)) return null; const W = worldOf(S); for (const id of within(W, S.map.at, Infinity).keys()) { const s = W.sites[id]; if (s.kind !== 'town' && s.kind !== 'service') continue; const d = dealt(S, s); if (!d || !(d.shops || []).some(x => sortIs(x.id) === 'shrine')) continue; const w = wayBetween(S, S.map.at, id); return { site: id, name: s.name || d.title || 'a shrine', days: w ? w.days : 0 }; } return null; }
  const showShrine = S => { const n = nearShrine(S); if (n) learn(S, n.site, 2); return n; }, where = n => n.days ? `The nearest shrine is at ${n.name}, ${plural(n.days, 'day')} from here.` : 'There is a shrine in this place.';
  const equip0 = equip; equip = function (S, id, out) { const no = shut(S, id); if (no) { out.push({ say: `You leave ${D.gear[id].name} behind. ${D.gear[blocks(S, id)].name} cannot be taken off.` }); return; } const old = equip0(S, id, out); if (D.gear[id] && D.gear[id].cursed) { const n = showShrine(S); out.push({ say: `${D.gear[id].name} cannot be taken off. ` + (S.g ? 'A market can free you of it.' : n ? where(n) : 'A shrine can free you of it.') }); } return old; };
  const swap0 = swapOf; swapOf = function (S, id) { const b = blocks(S, id); return b ? { old: null, slot: D.gear[id].slot, bound: b } : swap0(S, id); };
  const take0 = takeGear; takeGear = function (S, j) { const X = S.modal; if (X && X.kind === 'gear' && j != null && X.ids[j] && blocks(S, X.ids[j])) return false; return take0(S, j); };
  ALSO.fx.uncurse = (S, e, out) => { const id = e[1] || cursedOf(S)[0]; if (id && loseGear(S, id, out)) out.push({ say: `You are free of ${D.gear[id].name}.` }); };
  const needs0 = needs; needs = function (S, o) { const l = needs0(S, o); if (o.need && o.need.cursed) l.push({ k: 'need', what: 'cursed', met: cursedOf(S).length > 0, text: 'Needs a Cursed piece of gear.' }); return l; };
  const gives0 = gives; gives = function (S, o, opt) { return gives0(S, o, opt).map(x => x.k === 'unknown' && x.id === 'uncurse' ? (id => ({ k: 'uncursed', id, text: id ? `${D.gear[id].name} is taken off you and is gone.` : 'A Cursed piece of gear is taken off you and is gone.' }))(((o.fx || []).find(e => e[0] === 'uncurse') || [])[1] || cursedOf(S)[0] || null) : x); };
  // the offer at a shrine: laid before the others while you wear a cursed piece, and gone with it
  const atShrine = (S, X) => !!X && X.kind === 'shop' && (S.g ? X.g === 'market' || X.g === 'stall' || sortIs(X.service) === 'shrine' : X.keeper ? X.keeper.sort === 'shrine' : !!X.service && sortIs(X.service) === 'shrine');
  function lay(S) { const X = S.modal; if (!X || X.kind !== 'shop' || !X.offers) return; const want = atShrine(S, X) ? cursedOf(S) : [], has = X.offers.filter(o => o.unbinds); if (has.length === want.length && has.every(o => want.includes(o.unbinds))) return;
    for (let i = X.offers.length - 1; i >= 0; i--) if (X.offers[i].unbinds) X.offers.splice(i, 1); const kp = X.stands ? Math.max(0, X.stands.findIndex(T => T.sort === 'shrine')) : null;
    for (const id of want.slice().reverse()) X.offers.unshift(Object.assign({ unbinds: id, label: `Be freed of ${D.gear[id].name}`, text: 'The piece is taken off you and is gone', price: S.me.kit.unbind ? 0 : FREED, fx: [['uncurse', id]], once: true, staple: true }, kp == null ? null : { kp })); }
  const offers0 = offersOf, buy0 = buy;
  offersOf = function (S) { lay(S); const X = S.modal, l = offers0(S); return l.map((o, j) => { const raw = X.offers[j]; if (raw.unbinds) { const price = S.me.kit.unbind ? 0 : FREED, x = Object.assign({}, o, { price, fare: null, perVisit: false, off: S.me.coin < price ? `Costs ${price} coin.` : null }); delete x.usual; delete x.why; return x; } const no = o.ware === 'gear' && !o.off ? shut(S, o.id) : null; return no ? Object.assign({}, o, { off: no }) : o; }); };
  buy = function (S, j) { lay(S); const X = S.modal, o = offersOf(S)[j]; if (!o || o.off) return false; if (!o.unbinds) return buy0(S, j); const out = []; S.me.coin -= o.price; apply(S, o.fx, out); S.note = out; S.last = { sheet: 'service', service: X.service || null, offer: j, label: o.label, ware: null, id: null, price: o.price }; X.offers.splice(X.offers.findIndex(x => x.unbinds === o.unbinds), 1); return true; };
  const note0 = company.note; company.note = function (S, id) { const l = [note0(S, id)]; if (D.gear[id] && D.gear[id].cursed && Object.values(S.me.gear).includes(id) && S.map) { const n = nearShrine(S); if (n) l.push(where(n)); } return l.filter(Boolean).join('\n'); };
  Object.assign(api, { equipOff: shut, takeGear, needs, gives, swapOf, buy, cursedOf, nearShrine }); Object.assign(company, { FREED }); }   // offersOf is not among them: the page calls offersKept (above), which asks the function wrapped here
// what a hunted enemy of The Unburied is called: the dead by their names, and the rest under their own
Object.assign(ERRANDS.kinds.hunt.as, { tenant: '{m}, who pays no rent', unabsolved: '{m} the Unabsolved|church', twiceburied: 'Sir {m}, twice buried|high' }); ERRANDS.kinds.hunt.own.push('spademan', 'bier', 'shroudweaver', 'emptychoir');
// ==== WOLFSKIN B (added line): how its enemies are called where a hunt names them ====
Object.assign(ERRANDS.kinds.hunt.as, { 'wf-inside': '{m}, who says he is a wolf', 'wf-paw': '{m} the Wolf-Hunter', 'wf-soldier': '{m} of the Tomb Road' }); ERRANDS.kinds.hunt.own.push('wf-snakes', 'wf-raven', 'wf-skin', 'wf-nine', 'wf-evening', 'wf-bodvik');
// ==== EXPANSION 3B end ====
// ==== EXPANSION 4A begin: a trait does what a piece of gear with the same words does ====
// kit.price, kit.noToll, and kit.spoils were read from gear and followers only, so a trait that promised one of them did nothing. `terms`: a rule of its own in each fight, as a follower may have one (WORLD.md).
{ const marked = S => S.me.traits.map(t => D.traits[t]).filter(Boolean), kitOf = T => T.kit || {}, shift0 = priceShift, toll0 = coToll, won0 = coWon, terms0 = coTerms;
  priceShift = function (S, X, o) { const l = shift0(S, X, o); for (const T of marked(S)) if (kitOf(T).price) l.push({ name: T.name, n: kitOf(T).price }); return l; };
  coToll = function (S, d) { if (toll0(S, d)) return true; const T = marked(S).find(T => kitOf(T).noToll); if (!T) return false; if (S.map.busy) S.map.busy.free = true; push(S, { kind: 'result', title: d.title || 'A crossing', text: `A toll of ${d.toll.coin} coin is asked here, but not of you (${T.name}). You cross, and the crossing is free for the rest of the run.`, out: [] }); return true; };
  coWon = function (S, F, how, c, out) { won0(S, F, how, c, out); for (const T of marked(S)) { const n = kitOf(T).spoils; if (n) { out.push({ say: `${T.name}: ${n > 0 ? 'you gain' : 'you lose'} ${Math.abs(n)} coin.` }); apply(S, [['coin', n]], out); }
    const h = Math.min(kitOf(T).mends || 0, S.me.max - S.me.body); if (h > 0 && S.me.body > 0) { S.me.body += h; out.push({ say: `${T.name}: ${h} Health back.` }); } /* HALLMARKS */ } };
  coTerms = function (S, n, t, foe) { terms0(S, n, t, foe); for (const T of marked(S)) for (const k in T.terms || {}) { const v = T.terms[k]; t[k] = typeof v !== 'number' ? t[k] == null ? v : t[k] : k === 'answer' ? Math.min(t[k] || v, v) : (t[k] || 0) + v; } }; }
// ==== EXPANSION 4A end ====

// ==== EXPANSION 4c begin (The Drowned Shore; data/x4c.js, WORLD.md "The Drowned Shore") ====
ERRANDS.kinds.hunt.own.push('w4_net', 'w4_horse', 'w4_whale', 'w4_village', 'w4_crew', 'w4_nix', 'w4_thold', 'w4_reeve', 'w4_lamps', 'w4_skorvald');   // hunted under their own names
// What this run remembers of its events: S.past.w4 = [keys], the latest last, and S.past.w4next = the events that come back, in the order you set them off. An event of an unknown site gives its place to the first of
// these that suits the land you are in, unless you had been told what waits there. Where an event `recalls` a key (how: 'w4'), its words and options for that key take the place of its own.
ALSO.fx.w4did = (S, e) => { const P = S.past = S.past || {}, l = P.w4 = P.w4 || []; if (l.includes(e[1])) l.splice(l.indexOf(e[1]), 1); l.push(e[1]); if (e[2] && !(P.w4seen || []).includes(e[2])) { const n = P.w4next = P.w4next || []; if (!n.includes(e[2])) n.push(e[2]); } };
{ const recalled0 = recalled; recalled = function (S, e, M) { const P = (S && S.past) || {}; for (const r of (e && e.recalls) || []) { if (r.how !== 'w4' || !(P.w4 || []).includes(r.who) || (P.told || {})[e.id] === 'w4:' + r.who) continue; S.past.told = S.past.told || {}; S.past.told[e.id] = 'w4:' + r.who; return Object.assign(M, { text: r.text, options: r.options, recalls: r.who }); } return recalled0(S, e, M); }; }
{ const lay0 = layEvent, fitsHere = (S, e) => { const land = landAt(S), K = land && D.places[land.kind], f = (e && e.fits) || []; return !!K && (!e.kinds || e.kinds.includes(land.kind)) && (f.includes('any') || f.includes(K.family)); };
  layEvent = function (S, d, from, site) { const P = S.past || {}, e = d && d.event ? eventById(d.event) : null, open = site && e && e.group === 'unknown' && d.option == null && !(S.map && S.map.busy && S.map.busy.knew), id = open ? (P.w4next || []).find(x => fitsHere(S, eventById(x))) : null;
    if (id) P.w4next.splice(P.w4next.indexOf(id), 1); const now = id || (e && e.id); if (now && S.past) (P.w4seen = P.w4seen || []).push(now); return lay0(S, id ? Object.assign({}, d, { event: id, options: null }) : d, from, site); }; }
// the other law of the land you are in, from now on (S.map.laws holds the lands that are under their second law)
const turnable = S => { const land = S.map ? landAt(S) : null; return land && D.places[land.kind].second && LAND[land.kind + '-2'] ? land : null; };
ALSO.fx.w4law = (S, e, out) => { const land = turnable(S); if (!land) return; const M = S.map, was = M.laws || [], l = M.lands[land.id] = M.lands[land.id] || { vars: {}, entered: 1, lordDown: false }; M.laws = was.includes(land.id) ? was.filter(x => x !== land.id) : was.concat(land.id).sort((a, b) => a - b); worldOf(S); l.vars = {}; const L = ruleOf(S, land); if (L.init) L.init(S, l.vars, land); if (L.enter) L.enter(S, l.vars, land); out.push({ say: `Another law holds in ${land.name} now: ${lawWords(lawKey(S, land)).name}.` }); };
{ const needs0 = needs, gives0 = gives; needs = function (S, o) { const l = needs0(S, o); if (o.need && o.need.otherLaw) l.push({ k: 'need', what: 'otherLaw', met: !!turnable(S), text: 'Needs a land with another law.' }); return l; };
  // what the page shows for the two effects (sym and tag, see ui/run-view.js), also among the gains of a won fight, a chance, or a test
  const told = (S, l) => l.map(x => { for (const k of ['win', 'yes', 'no']) if (Array.isArray(x[k])) x[k] = told(S, x[k]); if (x.k === 'pick') for (const o of x.options) o.items = told(S, o.items || []); if (x.k === 'unknown' && x.id === 'w4did') return { k: 'law', id: 'w4did', sym: 'hourglass', tag: 'Comes back later', text: S.map ? 'This comes back later in the run.' : 'This may come back later in the run.' }; if (x.k !== 'unknown' || x.id !== 'w4law') return x; const land = turnable(S), P = land && lawWords(land.kind + (isSecond(S, land) ? '' : '-2')); return { k: 'law', id: P ? P.name : null, sym: P ? 'law-' + land.kind + (isSecond(S, land) ? '' : '-2') : 'hourglass', tag: P ? `Law: ${P.name}` : 'Another law', text: P ? `From now on the law of ${land.name} is ${P.name}.` : 'Another law holds in this land from now on.' }; });
  gives = function (S, o, opt) { return told(S, gives0(S, o, opt)); }; }
// The Man From the Nets: so many ways over water, then he goes. The Widow of Ravensey: so many of the dead slain, then she has learned
{ const moved0 = coMoved; coMoved = function (S, w, out) { moved0(S, w, out); for (const G of things(S)) { const W = G.swims; if (!W || !W.ways.includes(w.way)) continue; const me = co(S, G.id); me.swum = (me.swum || 0) + 1; if (me.swum < W.n) { out.push({ say: `${G.name} looks at the water for a long time (${me.swum} of ${W.n}).` }); continue; } out.push({ say: `${G.name} goes over the side and does not come up again.` }); apply(S, [['unfollow', G.id]].concat(W.fx), out); } }; }
{ const won0 = coWon; coWon = function (S, F, how, c, out) { won0(S, F, how, c, out); if (how !== 'slain' || ((Fight.FOES[F.foe.id] || {}).voice || {}).nature !== 'dead') return; for (const G of things(S)) { const L = G.lays; if (!L || !withYou(S, G)) continue; const me = co(S, G.id); if (me.laid >= L.n) continue; me.laid = (me.laid || 0) + 1; if (me.laid < L.n) { out.push({ say: `${G.name} closes their eyes (${me.laid} of ${L.n}).` }); continue; } coGrow(S, G, out); apply(S, [['max', L.max]], out); } }; }
{ const note0 = company.note; company.note = function (S, id) { const G = D.followers[id], me = ((S.me && S.me.co) || {})[id] || {}, l = [note0(S, id)]; if (G && G.swims) l.push(S.g && api.X6 && api.X6.steps ? api.X6.steps(S, id, G.swims.n) /* EXPANSION 6a */ : `Ways over water together: ${me.swum || 0} of ${G.swims.n}.`); if (G && G.lays) l.push(`The dead slain together: ${me.laid || 0} of ${G.lays.n}.`); return l.filter(Boolean).join('\n'); }; }
Object.assign(api, { recalled, needs, gives, turnable });
// ==== EXPANSION 4c end ====
// ==== WOLFSKIN B begin: gear, followers and traits of The Wolfskin (data/wolfskin-b.js) ====
// wish.nights: so many nights in camp together; betrayed by healing bought at a place to rest     shut (a trait): what `refuses` is for gear     townHeal (a trait): Health when you first come into a town
// lets (a trait): Health for each enemy that got away or was let go                              saves.max (gear): what it costs after a fight in which it kept you alive (fight.js, wfSave)
{ const marked = S => S.me.traits.map(t => D.traits[t]).filter(Boolean);
  const night0 = coNight; coNight = function (S, out) { night0(S, out); for (const f of S.me.followers.slice()) { const w = wishOf(S, f); if (!w || !w.nights) continue; const me = co(S, f); me.nights = (me.nights || 0) + 1; if (me.nights >= w.nights) wishDone(S, f, out); } };
  const joined0 = coJoined; coJoined = function (S, id, out) { delete co(S, id).nights; joined0(S, id, out); };
  const shut0 = coShut; coShut = function (S, X) { const why = shut0(S, X); if (why) return why; const sort = sortHere(X), T = sort ? marked(S).find(T => (T.shut || []).includes(sort)) : null; return T ? `You have the trait ${T.name}. Nothing is sold to you here.` : null; };
  const town0 = coTown; coTown = function (S, id, r, b, told) { const l = town0(S, id, r, b, told); for (const T of marked(S)) if (T.townHeal && S.me.body < S.me.max) { const was = S.me.body; apply(S, [['heal', T.townHeal]], []); if (S.me.body > was) b.co = [b.co, `${T.name}: you gain ${S.me.body - was} Health.`].filter(Boolean).join(' '); } return l; };
  const after0 = coAfter; coAfter = function (S, F, how, c, out) { after0(S, F, how, c, out); if (how === 'broke' || how === 'spared') for (const T of marked(S)) if (T.lets) { out.push({ say: `${T.name}: the enemy got away, and you gain Health.` }); apply(S, [['heal', T.lets]], out); }
    if (F.wfSaved) { const G = Object.values(S.me.gear).map(id => D.gear[id]).find(G => G && G.saves); if (G) { out.push({ say: `${G.name} kept you alive in this fight.` }); apply(S, [['max', -G.saves.max]], out); } } };
  const note0 = company.note /* and not companyNote: what a cursed piece says is added to this one */; companyNote = function (S, id) { const w = (D.followers[id] || {}).wish, me = ((S.me && S.me.co) || {})[id] || {}; return w && w.nights && !me.wish ? `The wish is open. Nights in camp: ${me.nights || 0} of ${w.nights}.` : note0(S, id); }; company.note = companyNote; }
// ==== WOLFSKIN B end ====

// What was put by for a fight that a choice set off (setsOff, above) is taken up again when the fight and all it brought have been told. This stands last, outside
// every other rule of a fight's end.
{ const over = api.fightOver; api.fightOver = S => { const ok = over(S); if (ok && S && !S.over && !S.fight && !S.pending) takeUp(S); return ok; }; }
// ==== WOLFSKIN B (added block): a bed that is paid for ends the wish of somebody who wanted to sleep outside (wish.nights) ====
{ const buy1 = api.buy; api.buy = function (S, j) { const X = S.modal, rest = X && X.kind === 'shop' && sortHere(X) === 'rest', was = S.me.body, ok = buy1.apply(this, arguments); if (ok && rest && S.me.body > was) for (const f of S.me.followers.slice()) { const w = wishOf(S, f); if (w && w.nights) { apply(S, [['unfollow', f]], Array.isArray(S.note) ? S.note : []); if (Array.isArray(S.note)) S.note.push({ say: `${D.followers[f].name} leaves you in the night, because you paid for a bed.` }); } } return ok; }; }
// ==== ORIGINS (added line): a Burden says why it is in the deck, and since when. This stands behind everything that changes a call of the page ====
{ const OG = typeof module !== 'undefined' && module.exports ? require('./origins.js') : root.Origins; if (OG) OG.watch(api); }
})(typeof self !== 'undefined' ? self : this);
