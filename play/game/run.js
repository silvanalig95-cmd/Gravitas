// Gravitas — the run: the character, the roads, the places and what is in them. Pure rules, no page.
// A run is a line of places. Each place has a law, a gate fight, places to go and fights by turns, a fight at the way out, and a parting.
// Everything the page shows on top of the map is one thing at a time: S.modal. What follows it waits in S.queue. The whole of S is plain data, so it can be saved at any moment.
// A door holds one thing: an event with one of its options fixed when the doors are dealt. An unknown is an event with all its options. What any option gives and costs can be read before it is taken: gives().
(function (root) {
'use strict';
const Fight = typeof module !== 'undefined' && module.exports ? require('./fight.js') : root.Fight;
const { rand, pick, shuffle } = Fight;

const ATTRS = { might: 'Might', finesse: 'Finesse', wits: 'Wits', will: 'Will', presence: 'Presence' };
const SLOTS = { hand: 'Hand', off: 'Off hand', body: 'Worn', feet: 'Feet', charm: 'Charm', pack: 'Pack' };   // the key `body` is the slot for what is worn; nothing to do with Health
const RARITY = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'];
const ODDS = { early: [70, 26, 4, 0, 0], mid: [56, 32, 9, 3, 0], late: [46, 34, 13, 6, 1] };
const D = { heroes: {}, places: {}, events: [], terms: [], gear: {}, followers: {}, traits: {}, services: {}, schools: {}, prices: { card: [12, 20, 34, 60, 99] } };
function use(d) { for (const k in d) D[k] = d[k]; WORLDS.clear(); LANDDATA = null; }   // { world, land } too: with a world handed in, a new run is on the map (see “the run on the map”)
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---- the character ----
// what gear, followers and traits add, and the cards they bring: a bound card is in the deck while its source is carried
function refresh(S) { const m = S.me, k = {}, want = []; const add = o => { for (const x in o || {}) k[x] = (k[x] || 0) + o[x]; };
  const from = (src, G) => { if (!G) return; add(G.kit); for (const c of [].concat(G.card || [], G.cards || [])) want.push([src, c]); };
  for (const s in m.gear) from('gear:' + m.gear[s], D.gear[m.gear[s]]); for (const f of m.followers) from('follower:' + f, D.followers[f]); for (const t of m.traits) from('trait:' + t, D.traits[t]);
  m.kit = k; m.deck = m.deck.filter(c => { if (!c.bound) return true; const i = want.findIndex(w => w[0] === c.bound && w[1] === c.id); if (i < 0) return false; want.splice(i, 1); return true; });
  for (const [src, id] of want) if (Fight.CARDS[id]) m.deck.push({ id, bound: src });
  m.nerveMax = Math.max(1, 2 + Math.floor((m.attr.will || 0) / 2) + (k.nerve || 0) + (m.nerve0 || 0)); m.nerve = Math.min(m.nerve, m.nerveMax); m.max = Math.max(1, m.max0 + (k.max || 0)); m.body = Math.min(m.body, m.max); }
const room = S => 1 + Math.floor((S.me.attr.presence || 0) / 2) - S.me.followers.length;
const hasTrait = (S, t) => S.me.traits.includes(t);
const oathbound = S => S.me.traits.some(t => D.traits[t] && D.traits[t].oathbound);
const burdens = (S, id) => S.me.deck.filter(c => !c.bound && Fight.def(c).type === 'burden' && (!id || id === 'any' || c.id === id));
const mendable = (S, id) => burdens(S, id).filter(c => !c.errand);   // A Promise is a Burden that nothing lifts but its errand, kept or broken
const GEAR_PRICE = [12, 22, 40, 70, 99];
const gearPrice = id => D.gear[id].price || GEAR_PRICE[D.gear[id].tier] || 20;
const band = S => { const d = S.map ? levelNow(S) : S.depth; return d < 3 ? 'early' : d < 7 ? 'mid' : 'late'; };   // on the map the level of where you stand takes the place of the depth
const law = S => S.map ? landLaw(S) : (S.place && LAWS[S.place.kind]) || {};   // on the map: the law of the land you stand in
const eventById = id => D.events.find(e => e.id === id) || null;
const levelNow = S => S.place ? S.place.lvl : S.map ? siteLevel(S) : S.lvl != null ? S.lvl : S.depth;   // how hard a fight is where no place says so

function newRun(seed, hero) { const H = D.heroes[hero]; if (!H) throw new Error('No such character: ' + hero);
  const S = { v: 1, seed: seed | 0, phase: 'roads', depth: 0, place: null, roads: [], modal: null, queue: [], pending: null, fight: null, ctx: null, seen: {}, met: {}, carry: {}, been: [], usedEvents: [], note: null, over: null,
    stats: { fights: 0, slain: 0, broke: 0, bosses: 0, places: 0, coin: 0, cards: 0 },
    me: { hero, name: H.name, fig: H.fig || null, body: H.body, max: H.body, max0: H.body, nerve: 9, nerveMax: 2, nerve0: 0, coin: H.coin || 0, attr: Object.assign({ might: 0, finesse: 0, wits: 0, will: 0, presence: 0 }, H.attr), gear: {}, followers: (H.followers || []).slice(), traits: (H.traits || []).slice(), schools: (H.schools || []).slice(), deck: H.deck.map(id => ({ id })), kit: {} } };
  for (const g of H.gear || []) if (D.gear[g]) S.me.gear[D.gear[g].slot] = g; refresh(S); S.me.nerve = S.me.nerveMax; if (D.world) return setOut(S);   // a world was handed in: the run is on the map
  dealRoads(S); return S; }
function die(S, cause) { if (S.over) return; const st = S.stats; S.over = { cause, depth: S.depth, place: S.place ? S.place.name : null, stats: Object.assign({}, st), score: st.places * 10 + st.bosses * 15 + st.fights * 2 + Math.floor(st.coin / 10) }; if (S.map) Object.assign(S.over, tally(S)); S.phase = 'over'; S.modal = null; S.queue = []; S.pending = null; S.fight = null; }

// ---- what things cost and what is offered ----
function weighted(S, list, w) { let t = 0; for (const x of list) t += w(x); let r = rand(S) * t; for (const x of list) { r -= w(x); if (r < 0) return x; } return list[list.length - 1]; }
function drawN(S, list, n, w) { const out = [], left = list.slice(); while (out.length < n && left.length) { const x = weighted(S, left, w); out.push(x); left.splice(left.indexOf(x), 1); } return out; }
const inSchool = (S, K, school) => school === 'any' ? !['bound', 'burden', 'trophy', 'enemy'].includes(K.school) : school && school !== 'open' ? K.school === school : K.school === 'common' || S.me.schools.includes(K.school);
function drawCards(S, o) { o = o || {}; const [lo, hi] = o.tier || [0, 2], C = Fight.CARDS, odds = ODDS[band(S)], lift = o.lift || 0;
  const ids = Object.keys(C).filter(id => { const K = C[id]; return K.type !== 'burden' && !K.bound && !K.enemy && K.tier >= lo && K.tier <= hi && inSchool(S, K, o.school) && (!o.type || K.type === o.type) && !(K.tier >= 3 && S.me.deck.some(c => c.id === id)); });
  return drawN(S, ids, o.n || 3, id => Math.max(.5, odds[Math.min(4, C[id].tier + lift)] || 0) * (C[id].school === 'common' ? .6 : 1)).map(id => ({ id })); }
function drawGear(S, o) { o = o || {}; const [lo, hi] = o.tier || [0, 2], odds = ODDS[band(S)], worn = Object.values(S.me.gear);
  const ids = Object.keys(D.gear).filter(id => { const G = D.gear[id]; return G.tier >= lo && G.tier <= hi && (!o.slot || G.slot === o.slot) && !worn.includes(id) && !G.wants && !G.unique; }); return drawN(S, ids, o.n || 2, id => Math.max(.5, odds[D.gear[id].tier] || 0)); }
const cardPrice = c => D.prices.card[Fight.def(c).tier] + (c.up ? 8 : 0);

// ---- what happens: the world's effects. `out` gathers what the page should tell. ----
// An event is settled as it is laid before the player: which cards and gear its options offer and which enemy they mean is decided now, so that it can be shown.
function push(S, modal) { if (!modal) return; if (modal.kind === 'event' && modal.options) modal.options = modal.options.map(o => Object.assign({}, o, { fx: settle(S, o.fx) })); if (S.modal) S.queue.push(modal); else S.modal = modal; }
function heal(S, n, out) { const m = S.me; if (S.carry.noHeal) { out.push({ say: carryWords(S, 'noHeal') }); return; } const was = m.body; m.body = Math.min(m.max, m.body + n); out.push({ k: 'body', n: m.body - was }); }
function equip(S, id, out) { const m = S.me, G = D.gear[id]; if (!G) return; const old = m.gear[G.slot]; m.gear[G.slot] = id; refresh(S); out.push({ k: 'gear', id }); if (old && old !== id) out.push({ k: 'dropped', id: old }); return old; }
function mend(S, id, n, out) { const m = S.me; let left = n === 'all' ? 99 : n || 1, done = 0; for (let i = m.deck.length - 1; i >= 0 && left > 0; i--) { const c = m.deck[i]; if (Fight.def(c).type === 'burden' && !c.bound && !c.errand && (id === 'any' || c.id === id)) { out.push({ k: 'mended', id: c.id }); m.deck.splice(i, 1); left--; done++; } } return done; }
function apply(S, fx, out) { const m = S.me; out = out || [];
  for (const e of fx || []) { if (S.over) return out; const [k, a, b, c, d] = e;
    switch (k) {
      case 'coin': { const n = a < 0 ? -Math.min(m.coin, -a) : a; m.coin += n; if (n > 0) S.stats.coin += n; out.push({ k: 'coin', n }); break; }
      case 'body': if (a >= 0) heal(S, a, out); else { m.body += a; out.push({ k: 'body', n: a }); if (m.body <= 0) die(S, 'Your Health fell to 0.'); } break;
      case 'heal': heal(S, a, out); break;
      case 'max': m.max0 = Math.max(1, m.max0 + a); if (a > 0) m.body += a; refresh(S); out.push({ k: 'max', n: a }); break;
      case 'nerve': { const was = m.nerve; m.nerve = Math.max(0, Math.min(m.nerveMax, m.nerve + a)); out.push({ k: 'nerve', n: m.nerve - was }); break; }
      case 'nerveMax': m.nerve0 += a; refresh(S); if (a > 0) m.nerve = Math.min(m.nerveMax, m.nerve + a); out.push({ k: 'nerveMax', n: a }); break;
      case 'attr': m.attr[a] = Math.max(0, (m.attr[a] || 0) + b); refresh(S); out.push({ k: 'attr', id: a, n: b }); break;
      case 'card': if (Fight.CARDS[a]) { m.deck.push(b && b.up ? { id: a, up: true } : { id: a }); S.stats.cards++; out.push({ k: 'card', id: a, up: !!(b && b.up) }); } break;
      case 'cards': { const cards = a && a.ids ? a.ids.filter(id => Fight.CARDS[id]).map(id => ({ id })) : drawCards(S, a); if (cards.length) push(S, { kind: 'cards', title: (a && a.title) || 'Something learned', cards }); break; }
      case 'remove': push(S, { kind: 'deck', why: 'remove', n: (a && a.n) || 1, burden: a ? a.burden || false : false, type: a && a.type }); break;
      case 'upgrade': if (a && a.random) { for (const c of shuffle(S, m.deck.filter(c => upgradable(c) && (!a.type || Fight.def(c).type === a.type))).slice(0, a.n || 1)) { c.up = true; out.push({ k: 'upgraded', id: c.id }); } } else push(S, { kind: 'deck', why: 'upgrade', n: (a && a.n) || 1, type: a && a.type }); break;
      case 'hold': push(S, { kind: 'deck', why: 'hold', n: 1 }); break;
      case 'burden': if (Fight.CARDS[a]) { if (a === 'dread' && S.carry.noDread) break; for (let i = 0; i < (b || 1); i++) m.deck.push({ id: a }); out.push({ k: 'burden', id: a, n: b || 1 }); } break;
      case 'mend': mend(S, a, b, out); break;
      case 'gear': equip(S, a, out); break;
      case 'gears': { const ids = a && a.ids ? a.ids.filter(id => D.gear[id] && !Object.values(m.gear).includes(id)) : drawGear(S, a); if (ids.length) push(S, { kind: 'gear', title: (a && a.title) || 'Something to carry', ids }); break; }
      case 'follower': if (D.followers[a] && !m.followers.includes(a)) { if (room(S) > 0) { m.followers.push(a); refresh(S); out.push({ k: 'follower', id: a }); } else out.push({ say: `${D.followers[a].name} cannot join you. You have no room for another follower.` }); } break;
      case 'dismiss': if (m.followers.length === 1) apply(S, [['unfollow', m.followers[0]]], out); else if (m.followers.length) push(S, { kind: 'event', title: 'One follower leaves', text: 'Choose 1 of your followers. That follower leaves you for good.', options: m.followers.map(f => ({ label: D.followers[f].name, fx: [['unfollow', f]] })) }); break;
      case 'unfollow': m.followers = m.followers.filter(f => f !== a); refresh(S); out.push({ k: 'left', id: a }); break;
      case 'trait': if (D.traits[a] && !m.traits.includes(a)) { m.traits.push(a); refresh(S); out.push({ k: 'trait', id: a }); } break;
      case 'untrait': if (m.traits.includes(a)) { m.traits = m.traits.filter(t => t !== a); refresh(S); out.push({ k: 'untrait', id: a }); } break;
      case 'school': { const ids = shuffle(S, Object.keys(D.schools).filter(id => !m.schools.includes(id) && !D.schools[id].closed)).slice(0, 3); if (ids.length) push(S, { kind: 'event', title: 'A new school', text: 'Choose 1 school. From now on its cards are among the cards you are offered.', options: ids.map(id => ({ label: D.schools[id].name, hint: D.schools[id].line, fx: [['open', id]] })) }); break; }
      case 'open': if (!m.schools.includes(a)) { m.schools.push(a); out.push({ k: 'school', id: a }); } break;
      case 'fight': S.pending = { foe: a, o: b || {} }; break;
      case 'chance': apply(S, rand(S) < a ? b : c, out); break;
      case 'test': apply(S, (m.attr[a] || 0) >= b ? c : d, out); break;
      case 'pick': push(S, { kind: 'event', title: (b && b.title) || 'A choice', text: (b && b.text) || '', options: a }); break;
      case 'say': out.push({ say: a }); break;
      case 'var': { const v = S.place ? S.place.vars : S.map ? landVars(S) : (S.vars = S.vars || {}); v[a] = (v[a] || 0) + (b == null ? 1 : b); break; }
      case 'carry': S.carry[a] = b == null ? true : b; break;
      case 'law': { const f = (law(S).do && law(S).do[a]) || (S.map && DEEDS[a]); if (f) f(S, out, b, c); break; }
      case 'reveal': { const ids = reveal(S, a); if (ids) out.push({ say: ids.length ? `${plural(ids.length, 'site')} ${ids.length === 1 ? 'is' : 'are'} now shown on the map.` : 'No unknown site lies near enough to be shown.' }); break; }
      case 'errand': if (S.map) { if (a === 'keep') keepErrand(S, b, out); else if (a === 'break') breakErrand(S, b, c || 'chosen', out); else if (a === 'take') takeErrand(S, b, out); } break;   // a promise kept, broken, or made (see “errands and favour”)
      default: throw new Error('Unknown effect: ' + k);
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
    `Needs ${n.card.tier ? an(RARITY[n.card.tier]) + (n.card.type ? ' ' + n.card.type : '') + ' card or better' : n.card.type ? an(n.card.type) + ' card' : 'a card'} in your deck.`);
  if (n.burden) ask('burden', mendable(S, n.burden).length, n.burden === 'any' ? 'Needs a Burden in your deck.' : `Needs ${an(Fight.CARDS[n.burden] ? Fight.CARDS[n.burden].name : n.burden)} in your deck.`, { id: n.burden });
  if (n.follower) ask('follower', n.follower === true ? m.followers.length : m.followers.includes(n.follower), n.follower === true ? 'Needs a follower.' : `Needs ${(D.followers[n.follower] || { name: n.follower }).name} as a follower.`);
  if (n.room) ask('room', room(S) >= 1, 'Needs room for 1 more follower.');
  if (n.gear) ask('gear', m.gear[n.gear] || Object.values(m.gear).includes(n.gear), SLOTS[n.gear] ? `Needs a piece of gear in your ${SLOTS[n.gear]} slot.` : `Needs ${(D.gear[n.gear] || { name: n.gear }).name}.`);
  if (n.coin != null) ask('coin', m.coin >= n.coin, `Needs ${n.coin} coin.`, { n: n.coin });
  if (n.body != null) ask('body', m.body > n.body, `Needs more than ${n.body} Health.`, { n: n.body });
  if (n.nerve != null) ask('nerve', m.nerve >= n.nerve, `Needs ${n.nerve} Nerve.`, { n: n.nerve });
  return l; }
// the Health an option can cost at worst: inside a test the branch that will be taken, inside a chance the worse one, inside a further choice the mildest
function worst(S, fx) { let t = 0; for (const e of fx || []) { if (e[0] === 'body' && e[1] < 0) t -= e[1]; else if (e[0] === 'test') t += worst(S, (S.me.attr[e[1]] || 0) >= e[2] ? e[3] : e[4]); else if (e[0] === 'chance') t += Math.max(worst(S, e[2]), worst(S, e[3])); else if (e[0] === 'pick') t += Math.min(...e[1].map(x => worst(S, x.fx))); } return t; }
// why an option cannot be taken, as [what, sentence], or null
function lacks(S, o) { const no = needs(S, o).find(x => !x.met); if (no) return [no.what, no.text]; const cost = worst(S, o.fx); return cost && cost >= S.me.body ? ['life', `You would lose ${cost} Health and die.`] : null; }
function lack(S, o) { const l = lacks(S, o); return l ? l[1] : null; }

// ---- settling: what chance would only decide later is decided when a choice is laid before the player, so that it can be shown first ----
// Which cards and which gear are offered, and which enemy "one of this place" is. `again` deals afresh what was settled before.
// With `flat`, a further choice is decided too and a new school is named: a door has one result. `note.foul` is set if a Foul choice was taken on the way.
function settle(S, fx, flat, again, note) { const out = [];
  for (const e of fx || []) { const [k, a, b, c, d] = e;
    if (k === 'cards') out.push(a && a.ids && !again ? e : ['cards', Object.assign({}, a, { ids: drawCards(S, a).map(x => x.id) })]);
    else if (k === 'gears') out.push(a && a.ids && !again ? e : ['gears', Object.assign({}, a, { ids: drawGear(S, a) })]);
    else if (k === 'fight') out.push(['fight', a === 'local' && S.place ? pick(S, place(S).foes) : a].concat(b ? [b.win ? Object.assign({}, b, { win: settle(S, b.win, flat, again, note) }) : b] : []));
    else if (k === 'chance') out.push([k, a, settle(S, b, flat, again, note), settle(S, c, flat, again, note)]);
    else if (k === 'test') out.push([k, a, b, settle(S, c, flat, again, note), settle(S, d, flat, again, note)]);
    else if (k === 'pick' && flat) { const o = a[choice(S, a)]; if (!o) continue; if (o.foul && note) note.foul = true; if (o.text) out.push(['say', o.text]); out.push(...settle(S, o.fx, flat, again, note)); }
    else if (k === 'pick') out.push([k, a.map(o => Object.assign({}, o, { fx: settle(S, o.fx, flat, again, note) }))].concat(b ? [b] : []));
    else if (k === 'school' && flat) { const ids = Object.keys(D.schools).filter(id => !S.me.schools.includes(id) && !D.schools[id].closed); if (ids.length) out.push(['open', pick(S, ids)]); }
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
function doorOption(S, d) { const e = d && eventById(d.id), o = e && e.options[d.opt]; return o ? Object.assign({}, o, { fx: d.fx || o.fx, event: e }, d.foul ? { foul: true } : null) : null; }
const doorLack = (S, d) => { const o = doorOption(S, d); return o ? lack(S, o) : 'Nothing is behind this door.'; };
// The doors of a place to go, where the law of the place has dealt them ahead, and the doors of the sheet that is open. A game saved when a door
// still opened a list of options named its doors by event alone: such doors are dealt their one option here.
const asDoors = (S, l) => l.map(d => typeof d === 'string' ? dealDoor(S, eventById(d)) : d).filter(d => d && eventById(d.id));
function nodeDoors(S, n) { if (!n || !n.doors) return null; n.doors = asDoors(S, n.doors); return n.doors; }
function doorsOf(S) { const X = S.modal; if (!X || X.kind !== 'doors') return []; X.doors = asDoors(S, X.doors || X.ids || []); X.ids = X.doors.map(d => d.id); return X.doors; }
// A game saved by an older build, brought to the shape this one plays.
function tidy(S) { if (!S || S.over) return S; if (S.map) errandKeys(S); doorsOf(S); if (S.place) for (const c of S.place.cols || []) for (const n of c.nodes || []) nodeDoors(S, n); return S; }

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
//   fight     { foe, lvl, rules: [sentences], win: [items] }          foe is null where the enemy is one of the place, not yet named
//   chance    { p, yes: [items], no: [items] }
//   test      { attr, n, pass, yes: [items], no: [items] }           pass: how it would go for the character now
//   pick      { options: [{ label, hint, lack, items }] }            a further choice
//   carry     { id }                                                  something that holds later: at the next place, or on the map in your next fight
//   reveal    { n, within, level, kind }                              sites that are shown on the map
//   law       { id }                                                  a deed of the place's own law. It has no words here: the option's hint says it
//   unknown   { id }                                                  an effect this function does not know. There must be none: run.test.js checks
// With veil (what is behind a closed door) the kinds and the sizes are told and the names are not: a card keeps its rarity (tier) and loses its id,
// a choice of cards is { n, tiers }, gear likewise, a follower and a trait are not named, and a fight does not name the enemy or its rules.
const TERM_WORDS = { allyHits: n => `While you have half your Health or more, an ally deals ${n} damage to the enemy at the end of each round.`, extraHit: n => `Each attack of the enemy deals ${n} more damage.`, extraBody: n => `The enemy has ${n} more Health.`,
  foresee: n => `You see the cards the enemy will play in the next ${plural(n, 'round')}.`, hidden: () => 'You do not see the enemy’s cards until they are played.', noYield: () => 'You cannot yield.', noBreak: () => 'The enemy does not break.',
  hex: n => `The enemy starts the fight with ${n} Hex.`, fear: n => `The enemy starts the fight with ${n} Fear.`, guard: n => `You start the fight with ${n} Guard.`, foeGuard: n => `The enemy starts the fight with ${n} Guard.`, foeHeal: n => `While the enemy has more than half its Health, the enemy heals ${n} Health each round.`,
  maxPlays: n => `You may play no more than ${plural(n, 'card')} a round.`, roundGuard: n => `You begin every round with ${n} Guard.`, hand: n => `You draw ${plural(n, 'card')} a round.`, idle: n => `The enemy plays no card in the first ${plural(n, 'round')}.`, leaveAfter: n => `The enemy withdraws after round ${n}.`, breakMore: n => `The enemy’s breaking point is ${n} Health higher.`, curseHeals: n => `Each curse card you play heals the enemy ${n} Health.` };
const CARRY_WORDS = { noGate: 'The next place has no fight at its gate.', gateIdle: 'The enemy at the next gate plays no card in round 1.', noHeal: 'You cannot be healed until you have passed the next gate.', noDread: 'No Dread is added to your deck until you have left the next place.' };
function gives(S, o, opt) { const veil = !!(opt && opt.veil), m = S.me, cn = id => (Fight.CARDS[id] || { name: id }).name, An = w => (/^[aeiou]/i.test(w) ? 'An ' : 'A ') + w, an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w, rar = t => RARITY[Math.max(0, Math.min(4, t || 0))];
  const span = t => !t ? 'Common to Rare' : t[0] === t[1] ? rar(t[0]) : `${rar(t[0])} to ${rar(t[1])}`, it = (k, text, more) => Object.assign({ k, text }, more);
  if (!o) return []; if (o.ware === 'card') return [it('card', `${cn(o.id)} joins your deck.`, { id: o.id, up: !!o.up })]; if (o.ware === 'gear') return read([['gear', o.id]]);
  function read(fx) { const l = [];
    for (const e of fx || []) { const [k, a, b, c, d] = e;
      switch (k) {
        case 'coin': if (a) l.push(a > 0 ? it(k, `You gain ${a} coin.`, { n: a }) : it(k, `You pay ${-a} coin.`, { n: a, bad: true })); break;
        case 'body': case 'heal': if (a) l.push(a > 0 ? it('body', `You heal ${a} Health.`, { n: a }) : it('body', `You lose ${-a} Health.`, { n: a, bad: true })); break;
        case 'max': if (a) l.push(a > 0 ? it(k, `Your maximum Health rises by ${a}, and you heal ${a} Health.`, { n: a }) : it(k, `Your maximum Health falls by ${-a}.`, { n: a, bad: true })); break;
        case 'nerve': if (a) l.push(a >= 9 ? it(k, 'All your Nerve is restored.', { n: a, full: true }) : a > 0 ? it(k, `You regain ${a} Nerve.`, { n: a }) : it(k, `You lose ${-a} Nerve.`, { n: a, bad: true })); break;
        case 'nerveMax': if (a) l.push(a > 0 ? it(k, `Your maximum Nerve rises by ${a}.`, { n: a }) : it(k, `Your maximum Nerve falls by ${-a}.`, { n: a, bad: true })); break;
        case 'attr': if (b) l.push(it(k, `Your ${ATTRS[a] || a} ${b > 0 ? 'rises' : 'falls'} by ${Math.abs(b)}.`, Object.assign({ id: a, n: b }, b < 0 ? { bad: true } : null))); break;
        case 'card': { const K = Fight.CARDS[a]; if (K) l.push(veil ? it(k, `${An(rar(K.tier))} card joins your deck.`, { tier: K.tier || 0 }) : it(k, `${K.name} joins your deck.`, { id: a, up: !!(b && b.up) })); break; }
        case 'cards': { const ids = a && a.ids ? a.ids.filter(id => Fight.CARDS[id]) : null, n = ids ? ids.length : (a && a.n) || 3, type = a && a.type ? a.type + ' ' : ''; if (!n) break;
          if (ids && veil) l.push(it(k, n > 1 ? `You are offered ${n} cards. You may add 1 of them to your deck.` : 'You are offered 1 card. You may add it to your deck.', { n, tiers: ids.map(id => Fight.CARDS[id].tier || 0) }));
          else if (ids) l.push(it(k, n > 1 ? `You may add 1 of these ${n} cards to your deck.` : 'You may add this card to your deck.', { n, ids }));
          else l.push(it(k, n > 1 ? `You are offered ${n} ${type}cards (${span(a && a.tier)}). You may add 1 of them to your deck.` : `You are offered 1 ${type}card (${span(a && a.tier)}). You may add it to your deck.`, { n, tier: (a && a.tier) || [0, 2], type: (a && a.type) || null })); break; }
        case 'remove': { const n = (a && a.n) || 1, what = a && a.burden === 'only' ? plural(n, 'Burden') : `${n} ${a && a.type ? a.type + ' ' : ''}card${n === 1 ? '' : 's'}`; l.push(it(k, `Choose ${what} in your deck. ${n === 1 ? 'It is' : 'They are'} removed for the rest of the run.`, { n, burden: a ? a.burden || false : false, type: (a && a.type) || null })); break; }
        case 'upgrade': { const n = (a && a.n) || 1, type = a && a.type ? a.type + ' ' : ''; l.push(it(k, a && a.random ? `${n} of your ${type}cards, chosen at random, ${n === 1 ? 'is' : 'are'} upgraded.` : `Choose ${n} of your ${type}cards. ${n === 1 ? 'It is' : 'They are'} upgraded.`, { n, type: (a && a.type) || null, random: !!(a && a.random) })); break; }
        case 'hold': l.push(it(k, 'Choose 1 of your cards. It is Held from now on.')); break;
        case 'burden': { const K = Fight.CARDS[a], n = b || 1; if (K) l.push(veil ? it(k, `${plural(n, 'Burden')} ${n === 1 ? 'is' : 'are'} added to your deck.`, { n, bad: true }) : it(k, `${n} ${K.name} ${n === 1 ? 'card is' : 'cards are'} added to your deck.`, { id: a, n, bad: true })); break; }
        case 'mend': { const what = a === 'any' ? 'Burden' : cn(a); l.push(it(k, b === 'all' ? `Every ${what} is removed from your deck.` : `${b || 1} ${what}${(b || 1) === 1 ? ' is' : 's are'} removed from your deck.`, { id: a, n: b || 1 })); break; }
        case 'gear': { const G = D.gear[a]; if (!G) break; const old = m.gear[G.slot] && m.gear[G.slot] !== a ? D.gear[m.gear[G.slot]] : null;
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
        case 'school': l.push(it('schools', 'Choose 1 of 3 schools. From now on its cards are among the cards you are offered.')); break;
        case 'open': l.push(veil ? it('school', 'A new school opens to you. From now on its cards are among the cards you are offered.') : it('school', `The school ${(D.schools[a] || { name: a }).name} opens to you. From now on its cards are among the cards you are offered.`, { id: a })); break;
        case 'fight': { const L = law(S), o2 = b || {}, lvl = o2.lvl || 0; let foe = a === 'local' ? null : a; if (L.foe && (S.place || S.map)) foe = L.foe(S, { type: 'fight' }, foe); if (foe && !Fight.FOES[foe]) foe = null;
          const up = lvl > 0 ? ` The enemy is ${plural(lvl, 'level')} stronger than the others here.` : '', rules = Object.keys(o2.terms || {}).map(t => TERM_WORDS[t] && o2.terms[t] != null && o2.terms[t] !== false ? TERM_WORDS[t](o2.terms[t]) : null).filter(Boolean);
          if (!foe && L.empty && (S.place || S.map)) l.push(it(k, 'Nobody is left here to fight.', { foe: null, none: true, lvl: 0, rules: [], win: [] }));
          else l.push(it(k, (veil || !foe ? `A fight against an enemy of this ${S.map ? 'land' : 'place'}.` : `A fight against ${Fight.FOES[foe].name}.`) + up, { foe: veil ? null : foe, lvl, rules: veil ? [] : rules, win: read(o2.win) })); break; }
        case 'chance': { const p = Math.round(a * 100); l.push(it(k, `A chance of ${p} in 100 for the first outcome. Otherwise the second.`, { p: a, yes: read(b), no: read(c) })); break; }
        case 'test': { const have = m.attr[a] || 0, pass = have >= b; l.push(it(k, `Tests ${ATTRS[a] || a} ${b}. You have ${have}, so you ${pass ? 'pass' : 'fail'}.`, { attr: a, n: b, pass, yes: read(c), no: read(d) })); break; }
        case 'pick': l.push(it(k, 'After that you choose 1 of these.', { options: a.map(x => ({ label: x.label, hint: x.hint || null, lack: x.off || lack(S, x), items: needs(S, x).concat(read(x.fx)) })) })); break;
        case 'carry': l.push(it(k, carryWords(S, a) || 'Something changes later in the run.', Object.assign({ id: a }, a === 'noHeal' ? { bad: true } : null))); break;
        case 'reveal': { const n = (a && a.n) || 1, far = (a && a.within) || 4, w = a && a.kind ? SITE_WORDS[a.kind] : null, some = n === 1 ? '1 unknown site' : `${n} unknown sites`, reach = `within ${plural(far, 'move')} of you`;
          l.push(it(k, a && a.level >= 3 ? `What ${some} ${reach} ${n === 1 ? 'holds' : 'hold'} is shown on the map.` : w ? `The nearest ${n === 1 ? w[0] : n + ' ' + w[1]} ${reach} ${n === 1 ? 'is' : 'are'} shown on the map.` : `The kind of ${some} ${reach} is shown on the map.`, { n, within: far, level: (a && a.level) || 2, kind: (a && a.kind) || null })); break; }
        case 'errand': l.push(Object.assign(it(k, errandSays(S, a, b)), { what: a, id: a === 'take' ? (b && b.id) || null : b }, a === 'break' ? { bad: true } : null)); break;
        case 'law': l.push(it(k, '', { id: a })); break;
        case 'say': case 'var': break;
        default: l.push(it('unknown', '', { id: k }));
      } }
    return l; }
  return needs(S, o).concat(read(o.fx), o.gives || []); }

// ======== THE OLD FLOW: three roads, and the steps inside a place. TO BE REMOVED once nothing plays it. ========
// A run is on this flow when no world was handed in. sim.js and data/check-events.js still play whole runs through dealRoads, takeRoad, makePlace,
// enter, door, and buyOff, so it is kept working as it was. With it go: S.phase 'roads' and 'place', S.place, S.roads, S.depth, S.been, nodeAt,
// drawEvents, nodeDoors, the place half of advance(), the gate pay in stakes(), CARRY_WORDS, and LAWS (the laws as a place had them).
// ---- roads ----
function dealRoads(S) { const b = band(S), order = ['early', 'mid', 'late'], kinds = Object.keys(D.places).filter(id => !D.places[id].closed);
  const w = id => { const P = D.places[id], i = order.indexOf(P.depth), j = order.indexOf(b); return (S.been.slice(-2).includes(id) ? .15 : 1) * (P.depth === 'any' ? 2 : i === j ? 3 : i < j ? 1 : i === j + 1 && S.depth >= 2 ? .6 : 0); };
  S.roads = drawN(S, kinds.filter(id => w(id) > 0), 3, w).map(kind => { const P = D.places[kind]; return { kind, name: pick(S, P.names), gate: pick(S, P.gate), lvl: S.depth }; }); S.phase = 'roads'; S.place = null; }
function takeRoad(S, i) { const r = S.roads[i]; if (S.phase !== 'roads' || !r || S.over) return false; const out = []; if (S.depth > 0) { heal(S, 5, out); S.me.nerve = Math.min(S.me.nerveMax, S.me.nerve + 1); }
  makePlace(S, r); S.phase = 'place'; S.roads = []; S.note = out; const L = law(S); if (L.arrive) L.arrive(S); return true; }

// ---- a place ----
const fightNode = (type, foe, lvl) => ({ type, foe, lvl });
function serviceOffers(S, id) { const V = D.services[id]; return V.offers.map(o => { if (!o.ware) return Object.assign({}, o, { fx: settle(S, o.fx) });
    if (o.ware === 'gear') { const g = drawGear(S, { n: 1, tier: o.tier, slot: o.slot })[0]; return g ? { ware: 'gear', id: g, price: gearPrice(g), once: true } : null; }
    const c = drawCards(S, { n: 1, tier: o.tier, type: o.type, school: o.school })[0]; return c ? { ware: 'card', id: c.id, price: cardPrice(c), once: true } : null; }).filter(Boolean).filter((o, i, all) => !o.ware || all.findIndex(x => x.ware === o.ware && x.id === o.id) === i); }
function makePlace(S, road) { const P = D.places[road.kind], L = LAWS[road.kind] || {}, pl = S.place = { kind: road.kind, name: road.name, family: P.family, lvl: road.lvl, at: 0, pos: null, busy: false, cols: [], vars: {}, parted: false };
  if (L.init) L.init(S, pl); const locs = shuffle(S, P.locations.slice());
  for (const type of P.columns) {
    if (type === 'gate') pl.cols.push({ type, nodes: [fightNode('gate', road.gate, pl.lvl)] });
    else if (type === 'wayout') { const now = P.wayout.filter(f => !(Fight.FOES[f] || {}).lateOnly || band(S) === 'late'); pl.cols.push({ type, nodes: [fightNode('boss', pick(S, now.length ? now : P.wayout), pl.lvl)] }); }
    else if (type === 'fight') { const nodes = shuffle(S, P.foes.slice()).slice(0, L.oneFight ? 1 : 2).map(f => fightNode('fight', f, pl.lvl)); const T = D.terms.filter(t => !t.wants && (t.fits.includes('any') || t.fits.includes(P.family)));
      if (nodes.length > 1 && T.length && rand(S) < .65) nodes[1].term = pick(S, T).id; pl.cols.push({ type, nodes }); }
    else pl.cols.push({ type: 'go', nodes: locs.splice(0, locs.length >= 5 && rand(S) < .5 ? 3 : 2).map(l => { const sv = l.step === 'service' && l.service && D.services[l.service] ? l.service : null;
      return { type: 'go', name: l.name, step: sv ? 'service' : l.step === 'door' ? 'door' : 'unknown', holds: l.holds, who: l.who || (sv && D.services[sv].who) || null, service: sv, offers: sv ? serviceOffers(S, sv) : null }; }) });
  }
  if (L.reveal) for (const col of pl.cols) for (const n of col.nodes) { if (n.step === 'door') n.doors = drawEvents(S, 'door', 3).map(e => dealDoor(S, e)).filter(Boolean); if (n.step === 'unknown') { const e = drawEvents(S, 'unknown', 1)[0]; n.event = e ? e.id : null; } }
  return pl; }
const place = S => D.places[S.place.kind];
const nodeAt = S => { const pl = S.place, col = pl && pl.cols[pl.at]; return col && pl.pos != null ? col.nodes[pl.pos] : null; };
function drawEvents(S, group, n) { const pl = S.place, b = band(S), ok = e => e.group === group && !e.wants && (e.fits.includes('any') || e.fits.includes(pl.family)) && (e.depth === 'any' || !e.depth || e.depth === b || (b === 'late' && e.depth === 'mid'));
  let list = D.events.filter(e => ok(e) && !S.usedEvents.includes(e.id)); if (list.length < n) { S.usedEvents = S.usedEvents.filter(id => !D.events.some(e => e.id === id && ok(e))); list = D.events.filter(ok); }
  const got = drawN(S, list, n, e => [5, 3, 1.5, .7, .25][e.tier || 0] * (e.fits.includes(pl.family) ? 2 : 1)); for (const e of got) S.usedEvents.push(e.id); return got; }
const eventModal = (e, from) => ({ kind: 'event', id: e.id, title: e.name, text: e.text || e.line, who: e.who || null, art: e.art || null, options: e.options, from: from || null });

function enter(S, i) { const pl = S.place; if (S.phase !== 'place' || S.modal || S.fight || S.over || pl.busy) return false; const col = pl.cols[pl.at], n = col && col.nodes[i]; if (!n) return false; pl.pos = i; pl.busy = true; S.note = null;
  if (n.type !== 'go') return openFight(S, n);
  if (n.step === 'service') { newVisit(n.offers); push(S, { kind: 'shop', title: n.name, line: D.services[n.service].line || n.holds, who: n.who, service: n.service, at: [pl.at, i] }); }
  else if (n.step === 'door') { const ds = nodeDoors(S, n) || drawEvents(S, 'door', 3).map(e => dealDoor(S, e)).filter(Boolean); push(S, ds.length ? { kind: 'doors', title: n.name, ids: ds.map(d => d.id), doors: ds, reveal: !!law(S).reveal } : { kind: 'result', title: n.name, text: 'Nobody is here, and nothing happens.', out: [] }); }
  else { const e = n.event !== undefined ? eventById(n.event) : drawEvents(S, 'unknown', 1)[0]; push(S, e ? eventModal(e, n.name) : { kind: 'result', title: n.name, text: 'Nobody is here, and nothing happens.', out: [] }); }
  return true; }
// Opening a door does the one thing behind it at once, and the result is shown. A door whose price you cannot pay stays shut.
// If every door is shut to you, any choice (or none: j null) walks on past them.
function door(S, j) { const X = S.modal; if (!X || X.kind !== 'doors') return false; const ds = doorsOf(S); if (!ds.some(d => !doorLack(S, d))) { S.last = { sheet: 'door', id: null, option: null, door: null, label: null }; walkOn(S, X); advance(S); return true; }
  if (j == null && X.leave) { S.last = { sheet: 'door', id: null, option: null, door: null, label: null }; walkOn(S, X); advance(S); return true; }
  const d = j == null ? null : ds[j], o = d && doorOption(S, d); if (!o || lack(S, o)) return false; const e = o.event, out = apply(S, o.fx, []); if (S.over) return true;
  S.last = { sheet: 'door', id: d.id, option: d.opt, door: j, label: o.label || null };
  S.modal = { kind: 'result', title: e.name, text: o.text || '', who: e.who || null, from: X.title, did: o.label || null, door: true, out }; return true; }
function choose(S, j) { const X = S.modal; if (!X || X.kind !== 'event') return false; const o = X.options[j]; if (!o || o.off || lack(S, o)) return false; const out = apply(S, o.fx, []); S.last = { sheet: 'event', id: X.id || null, title: X.title, option: j, label: o.label || null }; if (S.over) return true;
  if (o.text || out.length) S.modal = { kind: 'result', title: X.title, text: o.text || '', who: X.who || null, from: X.from || null, did: o.label || null, out }; else advance(S); return true; }
function next(S) { const X = S.modal; if (!X || (X.kind !== 'result' && X.kind !== 'shop' && X.kind !== 'town' && X.kind !== 'board')) return false;
  if (X.kind === 'board') { S.last = { sheet: 'board', site: X.site, left: true }; if (X.town) S.queue.unshift(X.town); }
  if (X.kind === 'shop') { S.last = { sheet: 'service', service: X.service || null, left: true, offers: X.offers || null }; if (S.map && X.key) S.map.shops[X.key] = X.offers; if (X.town) S.queue.unshift(X.town); }   // on the map the site keeps its offers, and a service of a town leads back to the town
  if (X.kind === 'town') S.last = { sheet: 'town', site: X.site, left: true }; advance(S); return true; }

// a shop stays open while you buy. What a purchase sets off is shown first, and the shop comes back after it.
// The offers of the service that is open are kept by the sheet itself (a service opened by name) or by the step of the place it belongs to.
const shopOf = (S, X) => X.offers ? X : S.place.cols[X.at[0]].nodes[X.at[1]];
// Healing is sold once per visit: an offer that restores Health cannot be taken again until you come back.
const heals = fx => (fx || []).some(e => e[0] === 'heal' || (e[0] === 'body' && e[1] > 0) || (e[0] === 'chance' && (heals(e[2]) || heals(e[3]))) || (e[0] === 'test' && (heals(e[3]) || heals(e[4]))) || (e[0] === 'pick' && e[1].some(o => heals(o.fx))));
const newVisit = offers => { for (const o of offers || []) delete o.taken; return offers; };
function offersOf(S) { const X = S.modal; if (!X || X.kind !== 'shop') return []; const n = shopOf(S, X), L = law(S);
  return n.offers.map(o => { const p0 = L.price ? L.price(S, o.price || 0) : o.price || 0, price = S.map && X.town ? favourPrice(S, X.town.site, p0) : p0, fare = L.fare ? L.fare(S, price) : null;
    const off = o.used ? 'Already taken.' : o.taken ? 'Taken: once per visit' : (fare ? fare.off : S.me.coin < price ? `Costs ${price} coin.` : null) || lack(S, o) || idle(S, o.fx); return Object.assign({}, o, { price, fare: fare ? fare.label : null, off, perVisit: !o.ware && !o.once && heals(o.fx) }, price !== p0 ? { usual: p0 } : null); }); }
// an offer that would do nothing: no card to upgrade, to remove or to hold, no burden to lift
function idle(S, fx) { const any = X => S.me.deck.some(c => fits(S, c, X)); for (const e of fx || []) { const a = e[1] || {};
    if (e[0] === 'upgrade' && !a.random && !any({ why: 'upgrade', type: a.type })) return 'No card of yours can be upgraded.'; if (e[0] === 'remove' && !any({ why: 'remove', burden: a.burden || false, type: a.type })) return a.burden === 'only' ? 'You have no Burden that can be removed.' : 'You have no card that can be removed.';
    if (e[0] === 'hold' && !any({ why: 'hold' })) return 'No card of yours can be Held.'; if (e[0] === 'mend' && !mendable(S, a).length) return a === 'any' ? 'You have no Burden in your deck.' : `You have no ${Fight.CARDS[a] ? Fight.CARDS[a].name : a} in your deck.`; } return null; }
function buy(S, j) { const X = S.modal, o = offersOf(S)[j]; if (!o || o.off) return false; const n = shopOf(S, X), raw = n.offers[j], L = law(S), out = [];
  const fx = o.ware === 'card' ? [['card', o.id]] : o.ware === 'gear' ? [['gear', o.id]] : o.fx || [];
  if (L.fare) { S.modal = { kind: 'deck', why: 'fare', n: 1, tier: L.fare(S, o.price).tier, title: 'The fare', then: fx.concat(X.at || S.map ? [['law', 'paid', X.at || null, j]] : []), must: false }; S.queue.unshift(X); return true; }
  S.me.coin -= o.price; if (o.once || o.ware) raw.used = true; else { if (o.perVisit) raw.taken = true; raw.fx = settle(S, raw.fx, false, true); }   // what can be bought again is dealt afresh
  n.bought = (n.bought || 0) + 1; apply(S, fx, out); S.note = out; S.last = { sheet: 'service', service: X.service || null, offer: j, label: o.label || null, ware: o.ware || null, id: o.id || null, price: o.price }; if (S.over) return true;
  if (S.queue.length) { S.queue.push(X); S.modal = S.queue.shift(); } return true; }

// choosing from the deck: to remove, to upgrade, to hold, to pay with
// A card that comes with gear, a follower or a trait can be upgraded or made Held (it stays so while its source is carried). It cannot be removed or paid with.
function fits(S, c, X) { const K = Fight.def(c), burden = K.type === 'burden';
  if (X.why === 'upgrade') return upgradable(c) && (!X.type || K.type === X.type); if (X.why === 'hold') return !burden && !c.hold && !(K.traits || []).includes('held') && K.cost != null;
  if (c.bound || c.errand) return false;
  if (X.why === 'remove') return (X.burden === 'only' ? burden : X.burden ? true : !burden) && (!X.type || K.type === X.type); return !burden && (X.tier == null || K.tier >= X.tier) && (!X.type || K.type === X.type); }
function eligible(S, c) { const X = S.modal; return !!X && X.kind === 'deck' && fits(S, c, X); }
function pickCard(S, i) { const X = S.modal, m = S.me; if (!X || X.kind !== 'deck') return false; const out = [];
  if (i == null) { if (X.must && m.deck.some(c => eligible(S, c))) return false; S.last = { sheet: 'deck', why: X.why, id: null }; advance(S); return true; }
  const c = m.deck[i]; if (!c || !eligible(S, c)) return false;
  if (X.why === 'upgrade') { c.up = true; out.push({ k: 'upgraded', id: c.id }); } else if (X.why === 'hold') { c.hold = true; out.push({ k: 'held', id: c.id }); } else { m.deck.splice(i, 1); out.push({ k: 'lost', id: c.id, up: !!c.up }); }
  S.picked = { id: c.id, up: !!c.up }; X.n--; S.note = out; S.last = { sheet: 'deck', why: X.why, id: c.id }; if (X.n > 0 && m.deck.some(c => eligible(S, c))) return true; if (X.then) apply(S, X.then, out); if (!S.over) advance(S); return true; }
function takeCard(S, j) { const X = S.modal; if (!X || X.kind !== 'cards') return false; S.last = { sheet: 'cards', id: j != null && X.cards[j] ? X.cards[j].id : null }; if (j != null) { const c = X.cards[j]; if (!c) return false; if (X.price && S.me.coin < X.price) return false; S.me.deck.push({ id: c.id, up: c.up || undefined }); S.stats.cards++; S.note = [{ k: 'card', id: c.id, up: !!c.up }]; if (X.then) apply(S, X.then, S.note); } advance(S); return true; }
function takeGear(S, j) { const X = S.modal; if (!X || X.kind !== 'gear') return false; S.last = { sheet: 'gear', id: j != null && X.ids[j] ? X.ids[j] : null }; if (j != null) { if (!X.ids[j]) return false; S.note = []; equip(S, X.ids[j], S.note); X.ids.splice(j, 1); X.left = (X.left || 1) - 1; if (X.left > 0 && X.ids.length) return true; } advance(S); return true; }

// ---- fights ----
function termsFor(S, n, extra) { const T = n.term ? D.terms.find(t => t.id === n.term) : null, t = Object.assign({}, T && T.terms, extra), L = law(S); if (n.type === 'boss') t.noYield = true;
  if ((n.type === 'gate' || S.map) && S.carry.gateIdle) { t.idle = Math.max(t.idle || 0, 1); delete S.carry.gateIdle; } if (L.terms) L.terms(S, n, t); return t; }
function openFight(S, n) { const L = law(S), pl = S.place; let foe = n.foe === 'local' ? (pl ? pick(S, place(S).foes) : S.map ? localFoe(S) : null) : n.foe; if (L.foe) foe = L.foe(S, n, foe);
  if (n.type === 'gate' && S.carry.noGate) { delete S.carry.noGate; foe = null; }
  if (!foe || !Fight.FOES[foe]) { push(S, { kind: 'result', title: n.type === 'gate' ? 'The gate' : 'Nobody bars the way', text: (L.empty && L.empty(S, n)) || 'Nobody bars the way. There is no fight here.', out: [] }); return true; }
  const ask = L.before && L.before(S, n, foe); if (ask && !n.asked) { n.asked = true; S.pending = S.map ? { node: true, n } : { node: true }; push(S, ask); return true; }
  S.ctx = Object.assign({ kind: n.type, term: n.term || null, win: n.win || null, deep: n.deep || 0 }, n.site != null ? { site: n.site, role: n.role || null, pays: n.pays || null } : null, n.errand != null ? { errand: n.errand } : null);   // on the map: the site, and what land.js says the fight pays
  Fight.begin(S, foe, n.lvl + (n.up || 0) + (n.type === 'boss' && L.bossUp ? L.bossUp(S) : 0), termsFor(S, n, n.terms)); if (n.name && S.fight) S.fight.foe.name = n.name; return true; }
// What the fight under way pays, by how it ends: coin for a win, the ransom a broken enemy adds, and whether a trophy can be taken from it slain.
function stakes(S, F, c) { F = F || S.fight; c = c || S.ctx || {}; if (!F) return null; const f = F.foe, K = Fight.FOES[f.id], L = law(S), boss = c.kind === 'boss', coin = L.pays === false && !boss ? 0 : c.pays ? c.pays.coin[0] + c.pays.coin[1] * f.lvl : boss ? 22 + 4 * f.lvl : c.kind === 'gate' ? 8 + 2 * f.lvl : 11 + 2 * f.lvl;
  const T = K.trophy && Fight.CARDS[K.trophy]; return { breaksAt: Fight.breaksAt(f), coin, ransom: K.ransom || Math.ceil(coin / 2), yields: !!K.yields, trophy: !!(T && !S.me.deck.some(x => x.id === K.trophy) && !(T.tier === 4 && (S.trophies || {})[K.trophy])) }; }
function fightOver(S) { const F = S.fight; if (!F || !F.done) return false; const how = F.done, c = S.ctx || {}, f = F.foe, K = Fight.FOES[f.id], pl = S.place, L = law(S), out = [], m = S.me; S.fight = null; S.ctx = null; refresh(S);
  S.stats.fights++; if (how === 'dead') { die(S, `Killed by ${f.name}${pl ? ' at ' + pl.name : S.map && landAt(S) ? ' in ' + landAt(S).name : ''}.`); return true; }
  if (S.map ? won(how) : c.kind === 'gate') delete S.carry.noHeal; let title = f.name, text = '';
  if (how === 'yield') { const n = Math.ceil(m.coin / 2); m.coin -= n; text = K.yields || 'You yield.'; out.push({ say: 'You yielded. The enemy takes half your coin.' }, { k: 'coin', n: -n });
    if (S.map && c.site != null && S.map.busy) { S.map.busy.back = true; out.push({ say: 'You go back to the site you came from. The enemy stays at this site.' }); } }
  else if (how === 'left') text = `${f.name} ${K.plural ? 'withdraw' : 'withdraws'}. Nobody has won this fight, and it pays nothing.`;
  else { how === 'slain' ? S.stats.slain++ : S.stats.broke++; text = (c.errand == null && K.end && K.end[how]) || (how === 'slain' ? `${f.name} ${K.plural ? 'are' : 'is'} dead.` : `${f.name} ${K.plural ? 'break and run' : 'breaks and runs'}.`);
    // Slain or broken: a broken enemy buys its way out (the ransom), and only a slain one leaves its trophy.
    const boss = c.kind === 'boss', st = stakes(S, F, c), ransom = how === 'broke' ? st.ransom : 0, pay = st.coin ? st.coin + Math.floor(rand(S) * 5) + ransom : ransom;
    if (how === 'broke') out.push({ say: `The enemy broke and was not slain.${ransom ? ` The enemy pays a ransom of ${ransom} coin.` : ''}${K.trophy ? ' A broken enemy leaves no trophy.' : ''}` });
    if (pay) apply(S, [['coin', pay + (f.took || 0)]], out); const T = c.term && D.terms.find(t => t.id === c.term); if (T && T.win) apply(S, T.win, out); if (c.win) apply(S, c.win, out);
    if (L.pays !== false || boss) { const P = c.pays || null, cards = drawCards(S, P ? { n: P.cards.n, tier: P.cards.tier, lift: P.cards.lift || 0 } : boss ? { tier: [1, 3], lift: 1 } : {}), tr = how === 'slain' && st.trophy && f.showed.includes(K.signature) && (P ? P.trophy >= 1 || rand(S) < P.trophy : boss || rand(S) < .5) ? [{ id: K.trophy, trophy: true }] : [];
      if (tr.length && Fight.CARDS[K.trophy].tier === 4) (S.trophies = S.trophies || {})[K.trophy] = true;   // a mythic trophy is offered once in a run
      if (cards.length + tr.length) push(S, { kind: 'cards', title: boss ? (S.map ? 'What the lord leaves' : 'What the way out pays') : 'Spoils', cards: cards.concat(tr) }); }
    if (boss) { S.stats.bosses++; push(S, { kind: 'gear', title: `Taken from ${f.name}`, ids: drawGear(S, c.pays && c.pays.gear ? c.pays.gear : { n: 2, tier: [1, band(S) === 'early' ? 2 : 3] }) }); if (S.stats.bosses === 3 || (S.stats.bosses > 3 && S.stats.bosses % 6 === 0)) apply(S, [['school']], out); if (S.map) lordFalls(S); }
    else if (c.pays && c.pays.gear) push(S, { kind: 'gear', title: `Taken from ${f.name}`, ids: drawGear(S, c.pays.gear) }); }
  if (c.errand != null && S.map) { if (won(how)) keepErrand(S, c.errand); else breakErrand(S, c.errand, how === 'yield' ? 'yield' : 'left', out); }   // a hunt: kept by a win, broken by any other end
  if (L.after) L.after(S, F, how, c, out); if (S.over) return true;
  const first = { kind: 'result', title, text, how, who: K.fig || null, out }; if (S.modal) { S.queue.unshift(S.modal); S.modal = first; } else S.modal = first; return true; }

// ---- sheets by name: what a map, a camp or any other screen lays before the player ----
// Run.open(S, what) lays one sheet over whatever is shown. It asks for no place and no step. It returns true if a sheet was laid.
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
  if (w.event) { const e = typeof w.event === 'string' ? eventById(w.event) : w.event; if (!e || !e.options) return false; push(S, Object.assign(eventModal(e, w.from), w.title ? { title: w.title } : null)); return true; }
  if (w.doors) { const ds = asDoors(S, w.doors); if (!ds.length) return false; push(S, { kind: 'doors', title: w.title || 'Doors', ids: ds.map(d => d.id), doors: ds, reveal: !!w.reveal, leave: !!w.leave }); return true; }
  if (w.service) { const V = D.services[w.service]; if (!V) return false; push(S, { kind: 'shop', title: w.title || V.name || 'A service', line: w.line || V.line || '', who: w.who || V.who || null, service: w.service, offers: newVisit(w.offers || serviceOffers(S, w.service)) }); return true; }
  if (w.reward) { const out = apply(S, settle(S, w.reward), []); if (S.over) return true; const X = { kind: 'result', title: w.title || 'What you found', text: w.text || '', who: w.who || null, out }; if (S.modal) { S.queue.unshift(S.modal); S.modal = X; } else S.modal = X; return true; }
  if (w.cards) { const cards = Array.isArray(w.cards) ? w.cards.filter(c => c && Fight.CARDS[c.id]) : drawCards(S, w.cards); if (!cards.length) return false; push(S, Object.assign({ kind: 'cards', title: w.title || 'Something learned', cards }, w.price ? { price: w.price } : null)); return true; }
  if (w.gear) { const ids = Array.isArray(w.gear) ? w.gear.filter(id => D.gear[id]) : drawGear(S, w.gear); if (!ids.length) return false; push(S, Object.assign({ kind: 'gear', title: w.title || 'Something to carry', ids }, w.take > 1 ? { left: w.take } : null)); return true; }
  return false; }
// A fight begun by name, with no place: Run.fight(S, enemy, { lvl, kind: 'fight' | 'gate' | 'boss', terms, win }). `lvl` is the whole level of the enemy.
function fight(S, foe, o) { o = o || {}; if (!S || S.over || S.fight || !Fight.FOES[foe]) return false; return openFight(S, { type: o.kind || 'fight', foe, lvl: o.lvl != null ? o.lvl : levelNow(S), terms: o.terms, win: o.win, deep: o.deep || 0, asked: true }); }

// ---- moving on ----
function advance(S) { for (let guard = 0; guard < 40; guard++) { if (S.over) return;
    S.modal = S.queue.shift() || null; if (S.modal) { if ((S.modal.kind === 'gear' && !S.modal.ids.length) || (S.modal.kind === 'deck' && !S.me.deck.some(c => eligible(S, c)))) continue; return; }
    const pl = S.place;   // no place: sheets laid by name, and the run on the map. With a place: the old flow
    if (!pl) { const p = S.pending; if (!p) { if (S.map && S.map.busy) { siteStep(S); if (S.fight || S.modal) return; if (S.pending || S.map.busy) continue; } return; }   // on the map: the site you stand on goes on to its next step
      S.pending = null; if (p.node) { if (p.n) { openFight(S, p.n); if (S.fight || S.modal) return; } continue; }   // sheets laid by name, with no place under them: the fight an option set off is fought, and nothing more is owed
      openFight(S, { type: (p.o && p.o.kind) || 'fight', foe: p.foe, lvl: levelNow(S), up: p.o.lvl || 0, terms: p.o.terms, win: p.o.win, deep: p.o.deep || 0, asked: true }); if (S.fight || S.modal) return; continue; }
    if (S.pending) { const p = S.pending, n = nodeAt(S); S.pending = null; if (p.node) { openFight(S, n); } else { openFight(S, { type: 'fight', foe: p.foe, lvl: pl.lvl, up: p.o.lvl || 0, terms: p.o.terms, win: p.o.win, deep: p.o.deep || 0, asked: true }); } if (S.fight || S.modal) return; continue; }
    if (pl.busy) { const n = nodeAt(S), L = law(S); pl.busy = false; n.done = true; if (n.type === 'go' && L.went && !n.went) { n.went = true; L.went(S, n); if (S.modal) { pl.busy = true; return; } } }
    if (pl.at < pl.cols.length && nodeAt(S) && nodeAt(S).done) { pl.at++; pl.pos = null; }
    if (pl.at < pl.cols.length) return;
    if (!pl.parted) { pl.parted = true; const L = law(S), P = place(S); const X = L.parting ? L.parting(S) : null; if (X) { push(S, Object.assign({ kind: 'event', title: P.parting.name, parting: true }, X)); return; } }
    if (law(S).leave) law(S).leave(S); if (S.carry.noDread === 1) delete S.carry.noDread; else if (S.carry.noDread) S.carry.noDread = 1;   // no Dread: it holds through the next place, then ends
    S.stats.places++; S.been.push(pl.kind); S.depth++; dealRoads(S); return; } }

// ---- OLD FLOW (to be removed): the laws of the places, as the steps of a place had them. The laws of the lands on the map are LAND, below. ----
const opt = (label, hint, fx, text, more) => Object.assign({ label, hint, fx, text }, more);
const LAWS = {
  'market-town': { init(S, pl) { pl.vars.bought = 0; }, buyOff: S => S.place.vars.bought ? null : [30, 40, 60][['early', 'mid', 'late'].indexOf(band(S))],
    terms(S, n, t) { if (n.type === 'boss') { if (S.place.vars.bought) t.foeGuard = 14; else t.breakMore = 7; } },
    parting(S) { return { text: 'The market is closing. 3 things from the stalls are offered once more, each at half its price.', options: [opt('See what is left', 'A shop opens with 3 things at half price.', [['law', 'closing']], ''), opt('Walk on', null, [], 'The shutters come down behind you.')] }; },
    do: { closing(S) { const g = drawGear(S, { n: 1, tier: [0, 2] })[0], c = drawCards(S, { n: 2 }), offers = c.map(x => ({ ware: 'card', id: x.id, price: Math.ceil(cardPrice(x) / 2), once: true })).concat(g ? [{ ware: 'gear', id: g, price: Math.ceil(gearPrice(g) / 2), once: true }] : []);
        const pl = S.place; pl.cols.push({ type: 'gone', nodes: [{ type: 'gone', name: 'The closing bell', offers, done: true }] }); push(S, { kind: 'shop', title: 'The closing bell', line: 'Each thing here costs half its usual price.', at: [pl.cols.length - 1, 0] }); pl.at = pl.cols.length; } } },
  'pilgrim-road': { init(S, pl) { Object.assign(pl.vars, { coin: 0, blood: 0, cards: 0, stations: 0, left: 0 }); },
    went(S, n) { S.place.vars.stations++; push(S, { kind: 'event', title: 'The station', text: 'You pass a station of the road. What you leave here is answered at the shrine, if you win the fight at the way out. If you leave something at every station, the enemy at the way out plays no card in round 1.', options: [
      opt('Leave coin', 'At the shrine, 1 Wound is removed from your deck for every 8 coin left.', [['coin', -8], ['var', 'coin', 1], ['var', 'left', 1]], 'The coin drops a long way before it lands.', { need: { coin: 8 } }),
      opt('Leave blood', 'At the shrine, your maximum Health rises by 1 for every 4 Health given.', [['body', -4], ['var', 'blood', 1], ['var', 'left', 1]], 'The stone is dark where others have done the same.'),
      opt('Lay down a card', 'At the shrine, you are offered 3 better cards for each card laid down, and may take 1 of them.', [['remove', { n: 1 }], ['var', 'cards', 1], ['var', 'left', 1]], 'You leave it face down in the niche.', { need: { card: {} } }),
      opt('Leave nothing', 'The enemy at the way out has 6 more Health for each station where you leave nothing.', [], 'The saint is used to it.')] }); },
    terms(S, n, t) { const v = S.place.vars; if (n.type === 'boss') { t.extraBody = 6 * (v.stations - v.left); if (v.stations && v.left >= v.stations) t.idle = 1; } },
    after(S, F, how, c, out) { const v = S.place.vars; if (c.kind !== 'boss' || how === 'yield') return; if (v.coin) mend(S, 'wound', v.coin, out); if (v.blood) apply(S, [['max', v.blood]], out); for (let i = 0; i < v.cards; i++) apply(S, [['cards', { tier: [1, 3], lift: 1, title: 'The shrine answers' }]], out); },
    parting(S) { return { text: 'The shrine has answered. You may keep the vigil: a night awake on the stones before it.', options: [opt('Keep the vigil', 'You cannot be healed until you have passed the next gate.', [['upgrade', { n: 1 }], ['carry', 'noHeal', true]], 'Cold, and long, and you are better for it.'), opt('Sleep', null, [], 'You sleep like the dead, which is a kind of prayer.')] }; } },
  'old-road': { init(S, pl) { pl.vars.piles = null; pl.vars.guard = 0; },
    terms(S, n, t) { const v = S.place.vars; if (v.piles) t.piles = v.piles; if (v.guard) t.guard = v.guard; },
    before(S, n) { const v = S.place.vars, k = v.piles ? v.piles.spent.length : 0; return n.type === 'boss' && k ? { kind: 'event', title: 'The last milestone', text: `${plural(k, 'card')} of yours ${k === 1 ? 'is' : 'are'} used up and ${k === 1 ? 'is' : 'are'} not in your deck for the fight at the way out. You can stop to gather your deck. The enemy attacks you while you do.`,
      options: [opt('Gather the deck', 'Every card of yours is back in your deck for the fight at the way out.', [['body', -10], ['law', 'gather']], 'You take it on the shoulder, and have every card again.'), opt('March on', null, [], 'With what the road has left you.')] } : null; },
    after(S, F, how) { const v = S.place.vars, ids = l => l.map(c => ({ id: c.id, up: c.up })); v.piles = { draw: ids(F.draw), discard: ids(F.discard.concat(F.hand)), spent: ids(F.spent) }; v.guard = Math.min(15, F.me.guard); },
    parting(S) { const a = drawCards(S, { n: 1, tier: [0, 0] }), b = drawCards(S, { n: 1, tier: [1, 1] }), c = drawCards(S, { n: 3, tier: [0, 1] }).filter(x => ![a[0], b[0]].some(y => y && y.id === x.id)).slice(0, 1), cards = a.concat(b, c);
      return { text: `Under the last milestone travellers leave the cards they are tired of carrying. ${plural(cards.length, 'card')} lie there. You may leave 1 card of your own for good and take 1 of them.`, options: [opt('Leave a card and take one', 'A Burden cannot be left here.', [['law', 'swap', cards]], '', { need: { card: {} },
        gives: [{ k: 'remove', n: 1, burden: false, type: null, text: 'Choose 1 card in your deck. It stays here for the rest of the run.' }, { k: 'cards', n: cards.length, ids: cards.map(x => x.id), text: `Then you may add 1 of these ${cards.length} cards to your deck.` }] }), opt('Leave it be', null, [], 'Somebody else’s luck.')] }; },
    do: { gather(S) { S.place.vars.piles = null; }, swap(S, out, cards) { cards = cards || drawCards(S, { n: 3, tier: [0, 1] }); push(S, { kind: 'deck', why: 'leave', n: 1, title: 'Leave one under the stone', must: false, then: [['law', 'took', cards]] }); }, took(S, out, cards) { push(S, { kind: 'cards', title: 'Under the milestone', cards }); } } },
  'standing-stones': { arrive(S) { const a = S.me.attr, K = Object.keys(ATTRS), options = [], v = k => a[k] || 0;
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (v(K[i]) !== v(K[j])) { const x = K[i], y = K[j], item = (k, n) => Object.assign({ k: 'attr', id: k, n, text: `Your ${ATTRS[k]} is ${v(k) + n} while you are inside the ring.` }, n < 0 ? { bad: true } : null);
        options.push(opt(`${ATTRS[x]} and ${ATTRS[y]}`, null, [['law', 'swap', x, y]], 'Something in you is not where it was.', { gives: [item(x, v(y) - v(x)), item(y, v(x) - v(y))] })); }
      options.push(opt('Step in as you are', null, [], 'The ring lets you. It has time.')); push(S, { kind: 'event', title: 'Nothing where it was', text: 'Choose 2 of your attributes. Their values change places for as long as you are inside the ring.', options }); },
    terms(S, n, t) { if (n.type === 'boss') t.ring = true; },
    parting(S) { const v = S.place.vars, a = S.me.attr; if (!v.swap) return null; const [x, y] = v.swap;
      return { text: 'You step out of the ring. The 2 attributes you exchanged go back to their old values, unless you keep them as they are now.', options: [opt('Leave them exchanged', `Your ${ATTRS[x]} stays ${a[x] || 0} and your ${ATTRS[y]} stays ${a[y] || 0} for the rest of the run.`, [['law', 'keep']], 'You walk out a little differently than you walked in.'),
        opt('Take back what was yours', `Your ${ATTRS[x]} is ${a[y] || 0} again and your ${ATTRS[y]} is ${a[x] || 0} again.`, [], 'It settles, like a joint going back in.')] }; },
    leave(S) { const v = S.place.vars; if (v.swap && !v.kept) LAWS['standing-stones'].do.swap(S, [], v.swap[0], v.swap[1]); },
    do: { swap(S, out, x, y) { const a = S.me.attr, t = a[x] || 0; a[x] = a[y] || 0; a[y] = t; S.place.vars.swap = [x, y]; refresh(S); }, keep(S) { S.place.vars.kept = true; } } },
  heath: { oneFight: true, reveal: true, terms(S, n, t) { t.foeGuard = (t.foeGuard || 0) + 6; if (n.type === 'boss') t.foresee = 3; },
    parting(S) { return { text: 'A night in the open. Nothing hides on the heath, and that includes you.', options: [opt('Sleep', null, [['heal', 8], ['nerve', 9]], 'Gorse roots burn slow. You wake before the fire is out.'), opt('Walk through the night', null, [['carry', 'gateIdle', true]], 'You are at the next gate before its keeper has his boots on.')] }; } },
  ferry: { init(S, pl) { pl.vars.fares = []; }, pays: true,
    fare(S, price) { const tier = price <= 12 ? 0 : price <= 25 ? 1 : 2, ok = S.me.deck.some(c => !c.bound && Fight.def(c).type !== 'burden' && Fight.def(c).tier >= tier); return { tier, label: ['A card of yours', 'An Uncommon card or better', 'A Rare card or better'][tier], off: ok ? null : `Costs ${['a card', 'an Uncommon card or better', 'a Rare card or better'][tier]}.` }; },
    foe(S, n, foe) { return n.type === 'boss' ? (S.place.vars.fares.length && Fight.FOES.ferryman ? 'ferryman' : foe === 'ferryman' ? place(S).wayout.find(f => f !== 'ferryman') || foe : foe) : foe; },
    terms(S, n, t) { if (n.type === 'boss' && S.place.vars.fares.length) t.deck = S.place.vars.fares.map(c => c.id).filter(id => Fight.CARDS[id].fx); },
    parting(S) { const v = S.place.vars; if (!v.fares.length) return { text: 'You paid the ferryman no card on the crossing, so his chest stays shut.', options: [opt('Step ashore', null, [], 'He is already poling back.')] };
      const mine = v.fares.slice(-2).map(c => ({ id: c.id, up: c.up })), rare = drawCards(S, { n: 1, tier: [2, 2], school: 'open' }), more = drawCards(S, { n: 2, tier: [0, 1] }), cards = mine.concat(rare, more).filter((c, i, all) => all.findIndex(x => x.id === c.id) === i);
      return { text: 'The ferryman’s chest holds every card he has taken as a fare. The last cards you paid are on top.', options: [opt('Take one card from the chest', null, [['law', 'chest', cards]], '', { gives: [{ k: 'cards', n: cards.length, ids: cards.map(c => c.id), ups: cards.map(c => !!c.up), text: `You may add 1 of these ${cards.length} cards to your deck.` }] }), opt('Leave it shut', null, [], 'He nods. Few do.')] }; },
    do: { paid(S, out, at, j) { const v = S.place.vars, n = S.place.cols[at[0]].nodes[at[1]], o = n.offers[j]; v.fares.push(S.picked); if (o.once || o.ware) o.used = true; else o.fx = settle(S, o.fx, false, true); },
      chest(S, out, cards) { if (!cards) { const v = S.place.vars; cards = v.fares.slice(-2).map(c => ({ id: c.id, up: c.up })).concat(drawCards(S, { n: 1, tier: [2, 2], school: 'open' }), drawCards(S, { n: 2, tier: [0, 1] })).filter((c, i, all) => all.findIndex(x => x.id === c.id) === i); } push(S, { kind: 'cards', title: 'The ferryman’s chest', cards }); } } },
  garrison: { terms(S, n, t) { t.maxPlays = 3; t.roundGuard = 5; if (n.type === 'boss') t.allyHits = 4; },
    parting(S) { const n = (S.me.attr.presence || 0) >= 4 ? 4 : 3; return { text: `6 lots go into a helmet. 2 give a choice of gear, 2 give 10 coin each, and 2 are blank. You draw ${n} of them. With Presence 4 or more you draw 4.`, options: [opt('Draw', null, [['law', 'lots', n]], 'The helmet goes round.')] }; },
    do: { lots(S, out, n) { for (const x of shuffle(S, ['gear', 'gear', 'coin', 'coin', 'blank', 'blank']).slice(0, n)) { if (x === 'coin') apply(S, [['coin', 10]], out); else if (x === 'gear') apply(S, [['gears', { n: 2, tier: [0, 2], title: 'Your lot' }]], out); else out.push({ say: 'A blank lot. It gives nothing.' }); } } } },
  'fallen-hall': { init(S, pl) { const K = Fight.FOES['revenant-knight']; Object.assign(pl.vars, { body: 90 + (K ? K.body[1] : 8) * pl.lvl, max: 90 + (K ? K.body[1] : 8) * pl.lvl, hex: 0, fear: 0, met: 0, down: false }); }, pays: false,
    foe(S, n) { return S.place.vars.down ? null : 'revenant-knight'; }, empty: () => 'The Revenant Knight is slain. There is no fight here.',
    terms(S, n, t) { const v = S.place.vars; Object.assign(t, { body: v.body, max: v.max, hex: v.hex, fear: v.fear, noBreak: true, noYield: true }); if (n.type !== 'boss') t.leaveAfter = 3; },
    after(S, F, how, c, out) { const v = S.place.vars, f = F.foe; v.met++; v.body = Math.max(1, f.body); v.hex = f.hex; v.fear = f.fear; if (how === 'slain') { v.down = true; apply(S, [['coin', (12 + 2 * f.lvl) * (c.kind === 'boss' ? Math.max(0, v.met - 1) : v.met)]], out); if (c.kind !== 'boss') { out.push({ say: `The Revenant Knight is slain. You are paid for all ${plural(v.met, 'fight')} against him at once.` }); push(S, { kind: 'cards', title: 'Spoils', cards: drawCards(S, { tier: [1, 3], lift: 1 }) }); } } },
    parting(S) { const can = (S.me.attr.will || 0) >= 3 || S.me.followers.some(f => /pilgrim|priest/.test(f)); return { text: 'The Revenant Knight is down. You can give him rest, or take his armour.', options: [
      opt('Say the words that relieve a sentry', 'Needs Will 3, or The Pilgrim or The Hedge-Priest as a follower.', [['mend', 'dread', 'all'], ['carry', 'noDread', true]], 'He lets go of the watch. So does something in you.', { off: can ? null : 'Needs Will 3, or The Pilgrim or The Hedge-Priest as a follower.' }),
      opt('Strip him', null, [['gears', { n: 2, tier: [2, 2], slot: 'body', title: 'His harness' }], ['burden', 'guilt', 1]], 'It comes off in pieces, and so does something of yours.', { foul: true }), opt('Leave him as he lies', null, [], 'You close the door. It does not stay closed.')] }; } },
  battlefield: { terms(S, n, t) { t.noBreak = true; t.noYield = true; if (n.type === 'boss') t.foeHeal = 5; },
    after(S, F, how, c, out) { if (how === 'slain' && c.kind !== 'boss') apply(S, [['gears', { n: 2, tier: [0, 1], title: 'From the fallen' }]], out); },
    parting(S) { const ids = drawGear(S, { n: 2, tier: [1, 1] }).concat(drawGear(S, { n: 1, tier: [2, 2] })); return { text: 'The captain who held the hill is dead, and his harness lies with him. Each piece you take replaces what you carry in its slot.', options: [
      opt('Arm yourself', null, [['law', 'harness', ids]], '', { gives: ids.length ? [{ k: 'gears', n: ids.length, take: Math.min(3, ids.length), ids, text: `You may take up to ${Math.min(3, ids.length)} of these ${plural(ids.length, 'piece')} of gear.` }] : [] }), opt('Leave the dead their own', null, [], 'The crows do not thank you.')] }; },
    do: { harness(S, out, ids) { ids = ids || drawGear(S, { n: 2, tier: [1, 1] }).concat(drawGear(S, { n: 1, tier: [2, 2] })); push(S, { kind: 'gear', title: 'The victor’s harness', ids: ids.slice(), left: 3 }); } } },
  mine: { init(S, pl) { pl.vars.level = 0; pl.vars.pay = 0; },
    terms(S, n, t) { if (n.type === 'boss' && !S.me.kit.light) t.hidden = true; },
    after(S, F, how, c, out) { const v = S.place.vars, pay = [8, 16, 32]; if (how === 'yield' || how === 'dead') return; if (c.deep) { v.pay += pay[c.deep - 1]; out.push({ say: `You have reached level ${c.deep}. The seam pays you ${v.pay} coin when you leave the mine.` }); }
      if ((c.kind === 'fight' || c.deep) && v.level < 3) push(S, { kind: 'event', title: 'Deeper', text: `You may go down 1 level. That is 1 more fight at once, with no rest before it, against an enemy ${plural(v.level + 1, 'level')} stronger than the others here.`, options: [
        opt('Go down', `Level ${v.level + 1} of 3.`, [['law', 'down']], 'The air gets warmer. That is not a comfort.', { gives: [{ k: 'fight', foe: null, lvl: v.level + 1, rules: [], text: `A fight against an enemy of this place. The enemy is ${plural(v.level + 1, 'level')} stronger than the others here.`,
          win: [{ k: 'coin', n: pay[v.level], text: `The seam pays ${pay[v.level]} coin more when you leave the mine.` }] }] }), opt('Turn back', null, [], 'You have seen enough dark for one day.')] }); },
    foe(S, n, foe) { return foe; }, bossUp: S => S.place.vars.level,
    parting(S) { const v = S.place.vars, last = v.level ? [8, 16, 32][v.level - 1] : 0; if (!v.pay) return { text: 'You went down no level of the mine, so the seam pays you nothing.', options: [opt('Go', null, [], 'Daylight is free.')] };
      return { text: `The seam owes you ${v.pay} coin. You can take all of it as coin, or give up the ${last} coin of the deepest level and have a Rare piece of gear made from it.`, options: [opt('Take the coin', null, [['coin', v.pay]], 'Counted twice, by both of you.'), opt('Have it worked', null, [['coin', v.pay - last], ['gears', { n: 2, tier: [2, 2], title: 'Worked from the seam' }]], 'It is still warm when he hands it over.')] }; },
    do: { down(S) { const v = S.place.vars; v.level++; S.pending = { foe: 'local', o: { lvl: v.level, deep: v.level } }; } } },
  'ice-road': { init(S, pl) { pl.vars.hand = []; }, terms(S, n, t) { t.keepHand = true; t.hand = n.type === 'boss' ? 2 : 3; if (n.type === 'boss') t.startHand = S.place.vars.hand; },
    after(S, F) { S.place.vars.hand = F.hand.map(c => c.id); },
    parting(S) { return { text: 'A fire on the far shore. Your hands come back to you slowly.', options: [opt('Thaw by the fire', 'The card you choose is Held in every fight from now on.', [['heal', 6], ['hold']], 'Your fingers close properly again.'), opt('Keep walking', null, [], 'The cold walks with you a while yet.')] }; } },
  catacomb: { init(S, pl) { pl.vars.wake = 0; }, terms(S, n, t) { const w = Math.floor(S.place.vars.wake / 3); if (w) { t.extraBody = 12 * w; t.extraHit = 2 * w; } if (n.type === 'boss') t.curseHeals = 4; },
    after(S, F, how, c, out) { const v = S.place.vars, was = Math.floor(v.wake / 3); v.wake += F.heavies; if (Math.floor(v.wake / 3) > was) out.push({ say: 'Another of the dead has risen. Every enemy you meet here from now on has 12 more Health and deals 2 more damage with each attack.' }); },
    parting(S) { return { text: 'You come up holding a bone of the saint, and three buyers are waiting.', options: [opt('The Bishop’s man', null, [['mend', 'any', 2]], 'He takes it in a silk cloth and does not look at you again.', { need: { burden: 'any' } }), opt('The relic-thief', null, [['coin', 40]], 'He counts it out quickly. He has another buyer already.', { foul: true }),
      opt('The hooded one', null, [['cards', { n: 2, tier: [2, 2], type: 'curse', school: 'any', title: 'What the hooded one gives' }]], 'She does not say what she wants it for.'), opt('Keep it', null, [['max', 3]], 'All three will remember.')] }; } },
};

// ======== the run on the map ========
// One continent, roamed site by site (MAP.md). A run is on the map when a world was handed in: Run.use({ world, land }). `world` is the run's
// world W, or a function that deals it from the run's seed (seed => World.deal(G, seed)); `land` is land.js. The world is not in the saved
// game: S.map keeps the run's seed, and the world is dealt from it again. A run on the map is save version 2 (S.v).
//   S.map = { run, at, from, day, moves, seen: { [site]: 0..4 }, done: { [site]: true }, lands: { [land]: { vars, entered, lordDown } },
//             shops: { [site:service]: offers }, told: { [site]: true }, busy, dealt, lords, camps, errands, favour, boards }   (the last three: “errands and favour”, below)
//   busy is the site being resolved, { site, ... }, and null while the player is free to travel, to make camp, or to enter a town again.
// The calls: ways(S) · travel(S, site) · camp(S) · visit(S) · shop(S, i) in a town · know(S, site) · sight(S, site) · days(S) · world(S) · standing(S)
const DECLINE = 12;                               // every 12 days every enemy grows 1 level stronger
const CAMP = { days: 2, part: 4, nerve: 1 };      // a camp takes 2 days and heals a quarter of your maximum Health and 1 Nerve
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
  heath:    { land: 'heath', within: 2, level: 2, text: 'In open ground nothing hides. You know the kind of every site of a heath that lies within 2 moves of you.' },
  carried:  [{ gear: 'outriders-boots', within: 2, level: 2, text: 'With Outrider’s Boots you know the kind of every site within 2 moves of you.' }] };
const SITE_WORDS = { fight: ['enemy', 'enemies'], fights: ['enemy', 'enemies'], elite: ['stronger enemy', 'stronger enemies'], lord: ['seat of a lord', 'seats of lords'], event: ['event', 'events'], service: ['service', 'services'], town: ['town', 'towns'], cache: ['cache', 'caches'], crossing: ['crossing', 'crossings'],
  healer: ['healer', 'healers'], rest: ['place to rest', 'places to rest'], smith: ['smith', 'smiths'], trader: ['trader', 'traders'], trainer: ['trainer', 'trainers'], shrine: ['shrine', 'shrines'] };
const MAP_CARRY = { noGate: 'The next enemy that bars your way lets you pass.', gateIdle: 'The enemy in your next fight plays no card in round 1.', noHeal: 'You cannot be healed until you have won your next fight.', noDread: 'No Dread is added to your deck until you have left the next land you enter.' };
const carryWords = (S, id) => (S.map && MAP_CARRY[id]) || CARRY_WORDS[id];

// ---- the world of the run ----
const WORLDS = new Map(); let LANDDATA = null;
function worldOf(S) { const M = S && S.map, w = D.world; if (!M || !w) return null; if (typeof w !== 'function') return w; let W = WORLDS.get(M.run); if (!W) { W = w(M.run); WORLDS.clear(); WORLDS.set(M.run, W); } return W; }
const landData = () => LANDDATA || (LANDDATA = D.data || { places: D.places, foes: Fight.FOES, cards: Fight.CARDS, events: D.events, terms: D.terms, gear: D.gear, services: D.services, followers: D.followers, traits: D.traits, schools: D.schools, heroes: D.heroes });
const landOf = (W, id) => { const L = W.lands || [], l = L[id]; return l && l.id === id ? l : L.find(x => x && x.id === id) || null; };
const siteAt = S => worldOf(S).sites[S.map.at];
const landAt = S => { const W = worldOf(S); return W ? landOf(W, W.sites[S.map.at].land) : null; };
const landLaw = S => { const l = landAt(S); return (l && LAND[l.kind]) || {}; };
const landVars = S => { const l = landAt(S), v = l && S.map.lands[l.id]; return v ? v.vars : {}; };
const lawWords = kind => { const P = D.places[kind]; return P ? { kind, name: P.lawName || '', text: P.law || '', short: P.lawShort || P.law || '' } : null; };
const near = (W, id) => (W.sites[id].edges || []).map(k => { const e = W.edges[k]; return { site: e.a === id ? e.b : e.a, edge: k }; });
// every site within so many moves, with its distance, nearest first
function within(W, id, steps) { const d = new Map([[id, 0]]), q = [id]; for (let i = 0; i < q.length; i++) { const n = d.get(q[i]); if (n >= steps) continue; for (const nb of near(W, q[i])) if (!d.has(nb.site)) { d.set(nb.site, n + 1); q.push(nb.site); } } return d; }
const decline = S => S.map ? Math.floor(S.map.day / DECLINE) : 0;                 // how many levels every enemy has grown
const siteLevel = S => (siteAt(S).level || 0) + decline(S);                        // the level of where you stand: a fight an event sets off, the cards on offer, the pay
const dealt = (S, site) => D.land.deal(worldOf(S), site, landData());              // what a site holds (land.js)
const localFoe = S => { const l = landAt(S), P = l && D.places[l.kind]; return P && P.foes.length ? pick(S, P.foes) : null; };
const idleNow = S => !!S && !S.over && !S.modal && !S.fight && !S.pending && !(S.map && S.map.busy);

// ---- knowledge ----
const know = (S, id) => S.map.done[id] ? 4 : S.map.seen[id] || 0;
function learn(S, id, lvl) { const M = S.map; if ((M.seen[id] || 0) >= lvl) return false; M.seen[id] = lvl; return true; }
// what you see from where you stand: the rules `near`, `landmark`, `heath`, `carried`, and `wits`
function look(S) { const W = worldOf(S), M = S.map, K = KNOW, worn = Object.values(S.me.gear), far = Math.max(1, K.landmark.within, K.heath.within, ...K.carried.map(c => c.within));
  for (const [id, d] of within(W, M.at, far)) { const s = W.sites[id], land = landOf(W, s.land);
    if (d <= 1) learn(S, id, K.near.level);
    if (d <= K.landmark.within && (s.landmark || K.landmark.kinds.includes(s.kind))) learn(S, id, K.landmark.level);
    if (d <= K.heath.within && land && land.kind === K.heath.land) learn(S, id, K.heath.level);
    for (const c of K.carried) if (d <= c.within && ((c.gear && worn.includes(c.gear)) || (c.follower && S.me.followers.includes(c.follower)))) learn(S, id, c.level); }
  const n = Math.floor((S.me.attr.wits || 0) / K.wits.per); if (n <= 0) return;
  const dark = shuffle(S, near(W, M.at).map(x => x.site).filter(id => know(S, id) < K.wits.level)); dark.sort((a, b) => K.wits.first.includes(W.sites[b].kind) - K.wits.first.includes(W.sites[a].kind));
  for (const id of dark.slice(0, n)) learn(S, id, K.wits.level); }
// The effect ['reveal', { n, within, level, kind }]: n sites within so many moves of you that you know less of are raised to `level` (2 their kind, 3 what they hold).
// With `kind` (a kind of site, a sort of service, or 'fights') the nearest of that kind are shown. Without it, any of them. Returns the sites, or null where there is no map.
function reveal(S, o) { o = o || {}; const M = S.map, W = worldOf(S); if (!M || !W) return null; const lvl = o.level || 2, k = o.kind || null, fit = s => !k || s.kind === k || s.sub === k || (k === 'fights' && FIGHTS.includes(s.kind));
  let ids = [...within(W, o.from != null ? o.from : M.at, o.within || 4).keys()].filter(id => know(S, id) < lvl && fit(W.sites[id])); if (!k) ids = shuffle(S, ids);
  ids = ids.slice(0, o.n || 1); for (const id of ids) learn(S, id, lvl); return ids; }
// What the player knows of a site, for the map's panel. `holds` is what land.js deals there, once it is known.
function sight(S, id) { const W = worldOf(S), M = S && S.map, s = W && W.sites[id]; if (!s) return null; const lvl = know(S, id), land = landOf(W, s.land), l = land && M.lands[land.id];
  const o = { site: id, level: lvl, here: id === M.at, done: !!M.done[id], way: ways(S).find(x => x.site === id) || null, kind: null, sub: null, name: null, holds: null, foeLevel: null,
    land: land ? { id: land.id, name: land.name, kind: land.kind, law: lawWords(land.kind), entered: l ? l.entered : 0, lordDown: !!(l && l.lordDown) } : null };
  if (lvl >= 2) { o.kind = s.kind; o.sub = s.sub || null; o.name = s.name || null; }
  if (lvl >= 3 && D.land) { o.holds = dealt(S, s); if (o.holds.foe) o.foeLevel = (o.holds.level || 0) + decline(S); }
  o.errands = openErrands(S).filter(e => e.to === id || (e.at === id && (e.found || lvl >= 3)) || (!e.found && e.at != null && know(S, e.at) < 3 && errandMaybe(S, e).includes(id))).map(e => errandView(S, e)); o.favour = favourOf(S, id);
  return o; }

// ---- days ----
function pass(S, n, out) { const M = S.map, was = decline(S); M.day += n; const up = decline(S) - was; if (up > 0) out.push({ say: `Day ${M.day}. All enemies have grown ${plural(up, 'level')} stronger.` });
  for (const e of (M.errands || []).filter(e => M.day > e.last)) breakErrand(S, e.id, 'late'); }
function days(S) { const M = S && S.map; if (!M) return null; const next = DECLINE - M.day % DECLINE; return { day: M.day, every: DECLINE, grown: decline(S), next, text: `Day ${M.day}. Every ${DECLINE} days all enemies grow 1 level stronger. Next: in ${plural(next, 'day')}.` }; }
const tally = S => { const M = S.map, l = landAt(S), kept = S.stats.kept || 0, broken = S.stats.unkept || 0; return { days: M.day, sites: M.dealt, lords: M.lords, moves: M.moves, camps: M.camps, kept, broken, land: l ? l.name : null, score: M.dealt * 3 + M.lords * 25 + kept * 10 + Math.floor(S.stats.coin / 10) }; };

// ---- setting out, moving, making camp ----
function setOut(S) { S.v = 2; S.phase = 'map'; S.roads = []; const M = S.map = { run: S.seed, at: null, from: null, day: 0, moves: 0, seen: {}, done: {}, lands: {}, shops: {}, told: {}, busy: null, dealt: 0, lords: 0, camps: 0, errands: [], favour: {}, boards: {} }, W = worldOf(S);
  if (!W || !W.sites || !D.land) throw new Error('A run on the map needs a world and land.js: Run.use({ world, land }).');
  M.at = W.start != null && typeof W.start === 'object' ? W.start.id : W.start; M.done[M.at] = true; M.seen[M.at] = 4; enterLand(S, W.sites[M.at].land); look(S); return S; }
function enterLand(S, id) { const M = S.map, land = landOf(worldOf(S), id); if (!land) return; const L = LAND[land.kind] || {}; let l = M.lands[id]; if (!l) { l = M.lands[id] = { vars: {}, entered: 0, lordDown: false }; if (L.init) L.init(S, l.vars, land); } l.entered++; if (L.enter) L.enter(S, l.vars, land); }
function leaveLand(S, id) { const M = S.map, land = landOf(worldOf(S), id), l = M.lands[id]; if (!land || !l) return; const L = LAND[land.kind] || {}; if (L.leave) L.leave(S, l.vars, land);
  if (S.carry.noDread === 1) delete S.carry.noDread; else if (S.carry.noDread) S.carry.noDread = 1; }   // no Dread: it holds through the next land you enter, then ends
function move(S, to) { const M = S.map, W = worldOf(S), a = W.sites[M.at].land, b = W.sites[to].land; if (a !== b) leaveLand(S, a); M.at = to; if (a !== b) enterLand(S, b); }
// The ways that lead from where you stand: the neighbouring site, the way and its days, and what you know of the site.
function ways(S) { const W = worldOf(S), M = S && S.map; if (!W || !M) return []; return near(W, M.at).map(({ site, edge }) => { const e = W.edges[edge], s = W.sites[site], k = know(S, site);
    return { site, edge, way: e.kind || 'road', days: e.days || 1, known: k, kind: k >= 2 ? s.kind : null, sub: k >= 2 ? s.sub || null : null, name: k >= 2 ? s.name || null : null, done: !!M.done[site], land: s.land }; }); }
// You go to a neighbouring site. The days of the way pass, you see what can be seen from there, and what the site holds is laid before you.
function travel(S, id) { const M = S && S.map; if (!M || !idleNow(S)) return false; const w = ways(S).find(x => x.site === id); if (!w) return false; const out = [], knew = know(S, id) >= 3;
  pass(S, w.days, out); M.from = M.at; M.moves++; S.note = out; move(S, id); learn(S, id, 2); look(S);
  for (const key in M.shops) if (key.split(':')[0] === String(id)) newVisit(M.shops[key]);            // a new visit: what is sold once per visit can be had again
  errandsArrive(S, id);                                                                                // a promise that ends here is kept, or what was lost is found, before the site's own business
  if (M.done[id]) return true;                                                                         // dealt with: you pass freely. A town or a service is entered again with visit()
  M.busy = { site: id, knew }; if (!S.modal) siteStep(S); return true; }
// On a site you have dealt with you may make camp, as often as you like: the days pass, and you heal.
const campOff = S => !S || !S.map ? 'There is no map.' : !idleNow(S) ? 'You cannot make camp now.' : !S.map.done[S.map.at] ? 'You can make camp only on a site you have dealt with.' : null;
function camp(S) { if (campOff(S)) return false; const M = S.map, m = S.me, out = [], was = m.nerve; pass(S, CAMP.days, out); heal(S, Math.ceil(m.max / CAMP.part), out); m.nerve = Math.min(m.nerveMax, m.nerve + CAMP.nerve); if (m.nerve > was) out.push({ k: 'nerve', n: m.nerve - was }); M.camps++; S.note = out; return true; }
// A town or a service you have dealt with can be entered again while you stand on it, and so can a door you left shut. What is sold once per visit comes back only when you arrive anew.
// A site you stand on that is not dealt with holds a door you left shut: you may go to the door again.
const visitOff = S => { if (!S || !S.map || !idleNow(S)) return 'You cannot enter now.'; const s = siteAt(S); return S.map.done[s.id] && s.kind !== 'town' && s.kind !== 'service' ? 'There is nothing to enter here.' : null; };
function visit(S) { if (visitOff(S)) return false; S.map.busy = { site: S.map.at, again: true }; siteStep(S); return true; }
// In a town: open one of its services. Leaving the service leads back to the town.
function shop(S, i) { const X = S.modal; if (!S.map || !X || X.kind !== 'town') return false; const s = X.shops[i]; if (!s || !D.services[s.id]) return false; S.modal = Object.assign(shopSheet(S, X.site, s), { town: X }); return true; }
// For tests and the development page: you stand on a site at once, and no days pass. With `meetIt`, what the site holds is laid before you as on arrival.
function jump(S, id, meetIt) { const M = S && S.map, W = worldOf(S); if (!M || !W || !W.sites[id] || !idleNow(S)) return false; M.from = M.at; move(S, id); learn(S, id, 2); look(S); if (meetIt) { errandsArrive(S, id); if (!M.done[id]) { M.busy = { site: id, knew: false }; if (!S.modal) siteStep(S); } } return true; }
// Where you stand, for the page: the site, its land and law, and what you may do there.
function standing(S) { const M = S && S.map, W = worldOf(S); if (!M || !W) return null; const s = W.sites[M.at], land = landOf(W, s.land), l = land && M.lands[land.id];
  return { site: s.id, kind: s.kind, sub: s.sub || null, name: s.name || null, done: !!M.done[s.id], busy: !!M.busy, land: land ? { id: land.id, name: land.name, kind: land.kind, law: lawWords(land.kind), vars: l ? l.vars : {}, entered: l ? l.entered : 0, lordDown: !!(l && l.lordDown) } : null, level: siteLevel(S), campOff: campOff(S), visitOff: visitOff(S), again: visitOff(S) ? null : !M.done[s.id] ? 'door' : s.kind }; }

// ---- a site, resolved step by step. Each step may lay a sheet or begin a fight; advance() comes back here when that is over. ----
const fightItem = (S, d) => { const E = Fight.FOES[d.foe]; return { k: 'fight', foe: d.foe, lvl: 0, rules: [], win: [], text: `A fight against ${E ? E.name : 'the enemy'}.` }; };
function shopSheet(S, site, s) { const M = S.map, key = site + ':' + s.id; if (!M.shops[key]) M.shops[key] = serviceOffers(S, s.id); return { kind: 'shop', title: s.name || D.services[s.id].name, line: s.line || D.services[s.id].line || '', who: s.who || D.services[s.id].who || null, service: s.id, key, offers: M.shops[key] }; }
// an event of a site or a town: a choice with all its options, or one door with its one option, to open or to leave
function layEvent(S, d, from, site) { const e = d.event ? eventById(d.event) : null; if (!e) return false;
  if (d.option != null && d.door) { const note = {}, door = Object.assign({}, d.door, { fx: settle(S, d.door.fx, true, false, note) }); if (note.foul) door.foul = true;
    push(S, { kind: 'doors', title: from || e.name, ids: [door.id], doors: [door], reveal: !!(site && S.map.busy && S.map.busy.knew), leave: true, site: !!site }); }
  else push(S, Object.assign(eventModal(e, from), { options: d.options || e.options }));
  return true; }
// what a town has told, in words: 'You are told the kind of 4 sites: 2 enemies, 1 cache, and 1 healer.'
function toldWords(S, told) { if (!told.length) return 'Nobody here knows of a site that you do not know already.'; const W = worldOf(S), n = {}, key = s => s.kind === 'service' && SITE_WORDS[s.sub] ? s.sub : s.kind; for (const t of told) { const k = key(W.sites[t.site]); n[k] = (n[k] || 0) + 1; }
  const parts = Object.keys(n).map(k => `${n[k]} ${SITE_WORDS[k] ? SITE_WORDS[k][n[k] === 1 ? 0 : 1] : n[k] === 1 ? 'site' : 'sites'}`), deep = told.filter(t => t.level >= 3).length, all = parts.length > 2 ? parts.slice(0, -1).join(', ') + ', and ' + parts[parts.length - 1] : parts.join(' and ');
  return `You are told the kind of ${plural(told.length, 'site')}: ${all}. ${told.length === 1 ? 'It is' : 'They are'} shown on the map.${deep ? ` You are also told what ${deep} of them ${deep === 1 ? 'holds' : 'hold'}.` : ''}`; }
const nobody = (S, title) => push(S, { kind: 'result', title: title || 'Nobody is here', text: 'Nobody is here, and nothing happens.', out: [] });
function meet(S, site, b) { const M = S.map, id = site.id, k = site.kind, L = law(S), l = M.lands[site.land], d = dealt(S, site), land = landAt(S);
  const hunt = k === 'fight' ? openErrands(S).find(e => ERRANDS.kinds[e.kind].keep === 'win' && e.to === id) : null;
  if (hunt) { learn(S, id, 3); b.fight = true; b.hunt = hunt.id; return; }   // the enemy of a hunt: no price buys this fight off
  if (FIGHTS.includes(k)) { learn(S, id, 3); if (k === 'lord' && l && l.lordDown) return push(S, { kind: 'result', title: site.name || 'An empty seat', text: 'The lord of this land is beaten. Nobody holds this seat.', out: [] });
    b.fight = true; const price = k === 'fight' && L.buyOff ? L.buyOff(S) : null, foe = L.foe ? L.foe(S, { type: 'fight' }, d.foe) : d.foe, E = Fight.FOES[foe];
    if (price != null && E && S.me.coin >= price) push(S, { kind: 'event', from: land.name, title: lawWords(land.kind).name, who: E.fig || null, text: `${E.name} ${E.plural ? 'bar' : 'bars'} your way. Under the law of this land you may pay ${price} coin, and the enemy lets you pass. The price rises by ${BUY_OFF.more} coin each time you pay it in this land.`, options: [
      opt(`Pay ${price} coin`, 'You do not fight. This site pays no coin and no cards.', [['coin', -price], ['law', 'bought']], 'The coin is counted, and you are waved through.', { need: { coin: price } }), opt('Fight', null, [], '', { gives: [fightItem(S, { foe })] })] });
    return; }
  if (k === 'crossing') { learn(S, id, 3); b.fight = true; const foe = L.foe ? L.foe(S, { type: 'gate' }, d.foe) : d.foe, E = Fight.FOES[foe];
    if (d.toll && E) push(S, { kind: 'event', from: 'A crossing', title: d.title || 'A crossing', who: d.who || E.fig || null, text: `A toll of ${d.toll.coin} coin is asked here. You pay it once, and the crossing is free for the rest of the run. You may fight ${E.name} instead, or turn back.`, options: [
      opt('Pay the toll', null, [['coin', -d.toll.coin], ['law', 'pass']], 'You pay, and you cross.', { need: { coin: d.toll.coin } }), opt(`Fight ${E.name}`, null, [], '', { gives: [fightItem(S, { foe })] }),
      opt('Turn back', 'You go back to the site you came from. No more days pass.', [['law', 'back']], '')] });
    return; }
  if (k === 'event') { if (d.option == null) learn(S, id, 3); if (!layEvent(S, d, land ? land.name : null, true)) nobody(S, d.title); return; }
  if (k === 'service') { learn(S, id, 3); const s = (d.shops || [])[0]; if (s && D.services[s.id]) push(S, shopSheet(S, id, s)); else nobody(S, d.title); return; }
  if (k === 'town') { learn(S, id, 3); const size = KNOW[d.sub] ? d.sub : 'village', r = KNOW[size]; let told = [];
    const first = !b.again && !M.told[id]; if (first) { M.told[id] = true; const ids = reveal(S, { n: r.n, within: r.within, level: r.level, from: id }); ids.slice(0, r.holds).forEach(x => learn(S, x, 3)); told = ids.map((x, i) => ({ site: x, level: i < r.holds ? 3 : r.level })); if (d.event) layEvent(S, d, site.name || d.title, false); }
    boardOf(S, id); push(S, { kind: 'town', title: site.name || d.title || 'A town', size, site: id, line: d.holds || '', shops: (d.shops || []).filter(s => D.services[s.id]), told, first, said: first ? toldWords(S, told) : 'This town has told you what it knows.', rule: r.text }); return; }
  if (k === 'cache') { learn(S, id, 3); if (d.cache && d.cache.fx) open(S, { reward: d.cache.fx, title: d.title || 'A cache', text: d.holds || '' }); return; } }
function siteFight(S, site, d, b) { const e = b && b.hunt != null ? errandById(S, b.hunt) : null, h = e && Fight.FOES[e.foe] ? e : null;   // a hunt: the enemy it names, so many levels stronger, under the name the errand gave
  return openFight(S, Object.assign({ type: d.role === 'boss' ? 'boss' : d.role === 'guard' ? 'gate' : 'fight', role: site.kind, foe: h ? h.foe : d.foe, lvl: (d.level || 0) + decline(S) + (h ? ERRANDS.kinds[h.kind].up || 0 : 0), term: h ? null : d.term || null, pays: d.pays || null, site: site.id }, h ? { errand: h.id, name: h.band || null } : null)); }
function siteStep(S) { const M = S.map, b = M.busy; if (!b) return; const site = worldOf(S).sites[b.site], id = site.id, L = law(S);
  if (b.back) { M.busy = null; if (M.from != null && M.from !== M.at) { const to = M.from; M.from = null; move(S, to); } return; }      // you yielded or turned back: you stand where you came from, and the site is as it was
  if (!b.met) { b.met = true; meet(S, site, b); if (S.modal || S.fight || S.pending) return; }
  if (b.fight && !b.free && !b.begun) { b.begun = true; siteFight(S, site, dealt(S, site), b); if (S.modal || S.fight || S.pending) return; }
  if (b.left) { M.busy = null; return; }                                                                                              // a door left shut: you may come back to it
  if (!M.done[id]) { M.done[id] = true; M.seen[id] = 4; M.dealt++; if (L.went && !b.fight) { L.went(S, site); if (S.modal) return; } }
  if (b.lord && !b.parted) { b.parted = true; const land = landAt(S), P = land && D.places[land.kind], X = L.parting ? L.parting(S) : null; if (X) { push(S, Object.assign({ kind: 'event', title: (P && P.parting && P.parting.name) || 'The lord is beaten', parting: true }, X)); return; } }
  M.busy = null; }
// the lord of the land you stand in is beaten: the land's parting choice is owed, and no seat of this land is held any more
function lordFalls(S) { const M = S.map, land = landAt(S), l = land && M.lands[land.id]; if (!l || l.lordDown) return; l.lordDown = true; M.lords++; if (M.busy) M.busy.lord = true; }
const walkOn = (S, X) => { if (S.map && S.map.busy && X.site) S.map.busy.left = true; };
// deeds every land knows, for the effect ['law', deed]
const DEEDS = { pass(S) { if (S.map.busy) S.map.busy.free = true; }, back(S) { if (S.map.busy) S.map.busy.back = true; } };

// ---- the laws of the lands: what each of the twelve changes on the map ----
// A land is what a place was. Its counters (vars) are kept for the whole run in S.map.lands and are not reset when you leave and come back.
// The fight at the seat of the land's lord is n.type 'boss' (what the way out was), the guard of a crossing is 'gate', every other fight is 'fight'.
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
  'pilgrim-road': { init(S, v) { Object.assign(v, { coin: 0, blood: 0, cards: 0, stations: 0, left: 0 }); },
    went(S) { const v = landVars(S), l = S.map.lands[landAt(S).id]; if (l.lordDown) return; v.stations++; push(S, { kind: 'event', title: 'The station', text: 'You pass a station of the road. What you leave here is repaid when you win the fight at the seat of this land’s lord. If you have left something at every station, the lord plays no card in round 1.', options: [
      opt('Leave coin', 'When you are repaid, 1 Wound is removed from your deck for every 8 coin left.', [['coin', -8], ['var', 'coin', 1], ['var', 'left', 1]], 'The coin drops a long way before it lands.', { need: { coin: 8 } }),
      opt('Leave blood', 'When you are repaid, your maximum Health rises by 1 for every 4 Health given.', [['body', -4], ['var', 'blood', 1], ['var', 'left', 1]], 'The stone is dark where others have done the same.'),
      opt('Lay down a card', 'When you are repaid, you are offered 3 better cards for each card laid down, and may add 1 of them to your deck.', [['remove', { n: 1 }], ['var', 'cards', 1], ['var', 'left', 1]], 'You leave it face down in the niche.', { need: { card: {} } }),
      opt('Leave nothing', 'The lord of this land has 6 more Health for each station where you leave nothing (36 at most).', [], 'The saint is used to it.')] }); },
    terms(S, n, t) { const v = landVars(S); if (n.type === 'boss') { t.extraBody = Math.min(36, 6 * Math.max(0, v.stations - v.left)); if (v.stations && v.left >= v.stations) t.idle = 1; } },
    after(S, F, how, c, out) { const v = landVars(S); if (c.kind !== 'boss' || !won(how)) return; if (v.coin) mend(S, 'wound', v.coin, out); if (v.blood) apply(S, [['max', v.blood]], out); for (let i = 0; i < v.cards; i++) apply(S, [['cards', { tier: [1, 3], lift: 1, title: 'The shrine answers' }]], out); },
    parting(S) { return { text: 'The shrine has answered. You may keep the vigil: a night awake on the stones before it.', options: [opt('Keep the vigil', 'You cannot be healed until you have won your next fight.', [['upgrade', { n: 1 }], ['carry', 'noHeal', true]], 'Cold, and long, and you are better for it.'), opt('Sleep', null, [], 'You sleep like the dead, which is a kind of prayer.')] }; } },
  'old-road': { init(S, v) { v.piles = null; v.guard = 0; }, leave(S, v) { v.piles = null; v.guard = 0; },
    terms(S, n, t) { const v = landVars(S); if (v.piles) t.piles = v.piles; if (v.guard) t.guard = v.guard; },
    before(S, n) { const v = landVars(S), k = v.piles ? v.piles.spent.length : 0; return n.type === 'boss' && k ? { kind: 'event', title: 'The last milestone', text: `${plural(k, 'card')} of yours ${k === 1 ? 'is' : 'are'} set aside and ${k === 1 ? 'is' : 'are'} not in your deck for the fight against the lord of this land. You can stop to gather your deck. The enemy attacks you while you do.`,
      options: [opt('Gather the deck', 'Every card of yours is back in your deck for this fight.', [['body', -10], ['law', 'gather']], 'You take it on the shoulder, and have every card again.'), opt('March on', null, [], 'With what the road has left you.')] } : null; },
    after(S, F) { const v = landVars(S), ids = l => l.map(c => ({ id: c.id, up: c.up })); v.piles = { draw: ids(F.draw), discard: ids(F.discard.concat(F.hand)), spent: ids(F.spent) }; v.guard = Math.min(15, F.me.guard); },
    parting(S) { const a = drawCards(S, { n: 1, tier: [0, 0] }), b = drawCards(S, { n: 1, tier: [1, 1] }), c = drawCards(S, { n: 3, tier: [0, 1] }).filter(x => ![a[0], b[0]].some(y => y && y.id === x.id)).slice(0, 1), cards = a.concat(b, c);
      return { text: `Under the last milestone travellers leave the cards they are tired of carrying. ${plural(cards.length, 'card')} lie there. You may leave 1 card of your own for good and take 1 of them.`, options: [opt('Leave a card and take one', 'A Burden cannot be left here.', [['law', 'swap', cards]], '', { need: { card: {} },
        gives: [{ k: 'remove', n: 1, burden: false, type: null, text: 'Choose 1 card in your deck. It stays here for the rest of the run.' }, { k: 'cards', n: cards.length, ids: cards.map(x => x.id), text: `Then you may add 1 of these ${cards.length} cards to your deck.` }] }), opt('Leave it be', null, [], 'Somebody else’s luck.')] }; },
    do: { gather(S) { landVars(S).piles = null; }, swap(S, out, cards) { cards = cards || drawCards(S, { n: 3, tier: [0, 1] }); push(S, { kind: 'deck', why: 'leave', n: 1, title: 'Leave one under the stone', must: false, then: [['law', 'took', cards]] }); }, took(S, out, cards) { push(S, { kind: 'cards', title: 'Under the milestone', cards }); } } },
  'standing-stones': { enter(S, v) { if (v.swap) return; const a = S.me.attr, K = Object.keys(ATTRS), options = [], val = k => a[k] || 0;
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (val(K[i]) !== val(K[j])) { const x = K[i], y = K[j], item = (k, n) => Object.assign({ k: 'attr', id: k, n, text: `Your ${ATTRS[k]} is ${val(k) + n} while you are in this land.` }, n < 0 ? { bad: true } : null);
        options.push(opt(`${ATTRS[x]} and ${ATTRS[y]}`, null, [['law', 'swap', x, y]], 'Something in you is not where it was.', { gives: [item(x, val(y) - val(x)), item(y, val(x) - val(y))] })); }
      options.push(opt('Enter as you are', null, [], 'The stones let you. They have time.')); push(S, { kind: 'event', title: 'Nothing where it was', text: 'You enter a land of standing stones. Choose 2 of your attributes. Their values change places for as long as you are in this land.', options }); },
    leave(S, v) { if (!v.swap) return; const [x, y] = v.swap, a = S.me.attr, t = a[x] || 0; a[x] = a[y] || 0; a[y] = t; v.swap = null; refresh(S); },
    terms(S, n, t) { if (n.type === 'boss') t.ring = true; },
    parting(S) { const v = landVars(S), a = S.me.attr; if (!v.swap) return null; const [x, y] = v.swap;
      return { text: 'The lord of the stones is beaten. The 2 attributes you exchanged change back when you leave this land, unless you keep them as they are now.', options: [opt('Keep them exchanged', `Your ${ATTRS[x]} stays ${a[x] || 0} and your ${ATTRS[y]} stays ${a[y] || 0} for the rest of the run.`, [['law', 'keep']], 'You walk on a little differently than you came.'),
        opt('Let them change back', `When you leave this land, your ${ATTRS[x]} is ${a[y] || 0} again and your ${ATTRS[y]} is ${a[x] || 0} again.`, [], 'It will settle, like a joint going back in.')] }; },
    do: { swap(S, out, x, y) { const a = S.me.attr, t = a[x] || 0; a[x] = a[y] || 0; a[y] = t; landVars(S).swap = [x, y]; refresh(S); }, keep(S) { landVars(S).swap = null; } } },
  heath: { terms(S, n, t) { t.foeGuard = (t.foeGuard || 0) + 6; if (n.type === 'boss') t.foresee = 3; },
    parting(S) { return { text: 'The lord of the heath is beaten, and night comes on. Nothing hides on the heath, and that includes you.', options: [opt('Sleep', null, [['heal', 8], ['nerve', 9]], 'Gorse roots burn slow. You wake before the fire is out.'), opt('Walk through the night', null, [['carry', 'gateIdle', true]], 'You come upon your next enemy before the watch is set.')] }; } },
  ferry: { init(S, v) { v.fares = []; }, pays: true,
    fare(S, price) { const tier = price <= 12 ? 0 : price <= 25 ? 1 : 2, ok = S.me.deck.some(c => !c.bound && Fight.def(c).type !== 'burden' && Fight.def(c).tier >= tier); return { tier, label: ['A card of yours', 'An Uncommon card or better', 'A Rare card or better'][tier], off: ok ? null : `Costs ${['a card', 'an Uncommon card or better', 'a Rare card or better'][tier]}.` }; },
    terms(S, n, t) { const v = landVars(S); if (n.type === 'boss' && v.fares && v.fares.length) t.deck = v.fares.map(c => c.id).filter(id => Fight.CARDS[id] && Fight.CARDS[id].fx); },
    parting(S) { const v = landVars(S); if (!v.fares.length) return { text: 'You paid no card as a fare in this land, so the ferryman’s chest stays shut.', options: [opt('Walk on', null, [], 'The chest is already back under the thwart.')] };
      const mine = v.fares.slice(-2).map(c => ({ id: c.id, up: c.up })), rare = drawCards(S, { n: 1, tier: [2, 2], school: 'open' }), more = drawCards(S, { n: 2, tier: [0, 1] }), cards = mine.concat(rare, more).filter((c, i, all) => all.findIndex(x => x.id === c.id) === i);
      return { text: 'The ferryman’s chest holds every card taken as a fare. The last cards you paid are on top.', options: [opt('Take one card from the chest', null, [['law', 'chest', cards]], '', { gives: [{ k: 'cards', n: cards.length, ids: cards.map(c => c.id), ups: cards.map(c => !!c.up), text: `You may add 1 of these ${cards.length} cards to your deck.` }] }), opt('Leave it shut', null, [], 'Few do.')] }; },
    do: { paid(S, out, at, j) { const v = landVars(S), X = S.queue.find(m => m && m.kind === 'shop'), o = X && X.offers && X.offers[j]; if (v.fares && S.picked) v.fares.push(S.picked); if (!o) return; if (o.once || o.ware) o.used = true; else { if (heals(o.fx)) o.taken = true; o.fx = settle(S, o.fx, false, true); } },
      chest(S, out, cards) { if (cards && cards.length) push(S, { kind: 'cards', title: 'The ferryman’s chest', cards }); } } },
  garrison: { terms(S, n, t) { t.maxPlays = 3; t.roundGuard = 5; if (n.type === 'boss') t.allyHits = 4; },
    parting(S) { const n = (S.me.attr.presence || 0) >= 4 ? 4 : 3; return { text: `The lord of the garrison is beaten, and what was his is shared by lot. 6 lots go into a helmet. 2 give a choice of gear, 2 give 10 coin each, and 2 are blank. You draw ${n} of them. With Presence 4 or more you draw 4.`, options: [opt('Draw', null, [['law', 'lots', n]], 'The helmet goes round.')] }; },
    do: { lots(S, out, n) { for (const x of shuffle(S, ['gear', 'gear', 'coin', 'coin', 'blank', 'blank']).slice(0, n)) { if (x === 'coin') apply(S, [['coin', 10]], out); else if (x === 'gear') apply(S, [['gears', { n: 2, tier: [0, 2], title: 'Your lot' }]], out); else out.push({ say: 'A blank lot. It gives nothing.' }); } } } },
  'fallen-hall': { init(S, v, land) { const K = Fight.FOES['revenant-knight'], body = 90 + (K ? K.body[1] : 8) * ((land.level || 0) + decline(S)); Object.assign(v, { body, max: body, hex: 0, fear: 0, met: 0, down: false }); }, pays: false,
    foe(S, n, foe) { return landVars(S).down ? null : Fight.FOES['revenant-knight'] ? 'revenant-knight' : foe; }, empty: () => 'The Revenant Knight is slain. There is no fight here.',
    terms(S, n, t) { const v = landVars(S); Object.assign(t, { body: v.body, max: v.max, hex: v.hex, fear: v.fear, noBreak: true, noYield: true }); if (n.type !== 'boss') t.leaveAfter = 3; },
    after(S, F, how, c, out) { const v = landVars(S), f = F.foe; if (f.id !== 'revenant-knight' || v.down) return; v.met++; v.body = Math.max(1, f.body); v.hex = f.hex; v.fear = f.fear; if (how !== 'slain') return;
      v.down = true; apply(S, [['coin', (12 + 2 * f.lvl) * (c.kind === 'boss' ? Math.max(0, v.met - 1) : v.met)]], out); if (c.kind === 'boss') return;
      out.push({ say: `The Revenant Knight is slain. You are paid for all ${plural(v.met, 'fight')} against this enemy at once.` }); push(S, { kind: 'cards', title: 'Spoils', cards: drawCards(S, { tier: [1, 3], lift: 1 }) });
      S.stats.bosses++; if (S.stats.bosses === 3 || (S.stats.bosses > 3 && S.stats.bosses % 6 === 0)) apply(S, [['school']], out); lordFalls(S); },
    parting(S) { const can = (S.me.attr.will || 0) >= 3 || S.me.followers.some(f => /pilgrim|priest/.test(f)); return { text: 'The Revenant Knight is down. You can give him rest, or take his armour.', options: [
      opt('Say the words that relieve a sentry', 'Needs Will 3, or The Pilgrim or The Hedge-Priest as a follower.', [['mend', 'dread', 'all'], ['carry', 'noDread', true]], 'He lets go of the watch. So does something in you.', { off: can ? null : 'Needs Will 3, or The Pilgrim or The Hedge-Priest as a follower.' }),
      opt('Strip him', null, [['gears', { n: 2, tier: [2, 2], slot: 'body', title: 'His harness' }], ['burden', 'guilt', 1]], 'It comes off in pieces, and so does something of yours.', { foul: true }), opt('Leave him as he lies', null, [], 'You close the door. It does not stay closed.')] }; } },
  battlefield: { terms(S, n, t) { t.noBreak = true; t.noYield = true; if (n.type === 'boss') t.foeHeal = 5; },
    after(S, F, how, c, out) { if (how === 'slain' && c.kind !== 'boss') apply(S, [['gears', { n: 2, tier: [0, 1], title: 'From the fallen' }]], out); },
    parting(S) { const ids = drawGear(S, { n: 2, tier: [1, 1] }).concat(drawGear(S, { n: 1, tier: [2, 2] })); return { text: 'The captain who held the field is dead, and his harness lies with him. Each piece you take replaces what you carry in its slot.', options: [
      opt('Arm yourself', null, [['law', 'harness', ids]], '', { gives: ids.length ? [{ k: 'gears', n: ids.length, take: Math.min(3, ids.length), ids, text: `You may take up to ${Math.min(3, ids.length)} of these ${plural(ids.length, 'piece')} of gear.` }] : [] }), opt('Leave the dead their own', null, [], 'The crows do not thank you.')] }; },
    do: { harness(S, out, ids) { ids = ids || drawGear(S, { n: 2, tier: [1, 1] }).concat(drawGear(S, { n: 1, tier: [2, 2] })); push(S, { kind: 'gear', title: 'The victor’s harness', ids: ids.slice(), left: 3 }); } } },
  mine: { init(S, v) { v.deepest = 0; }, pay: [8, 16, 32],
    terms(S, n, t) { if (n.type === 'boss' && !S.me.kit.light) t.hidden = true; }, bossUp: S => landVars(S).deepest || 0,
    after(S, F, how, c, out) { const v = landVars(S), pay = LAND.mine.pay, at = c.deep || 0; if (!won(how)) return; if (at) { v.deepest = Math.max(v.deepest || 0, at); out.push({ say: `You have won on level ${at} of the mine. The seam pays you ${pay[at - 1]} coin.` }); apply(S, [['coin', pay[at - 1]]], out); }
      if (c.kind === 'boss' || (!at && c.site == null) || at >= 3) return;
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

// ======== errands and favour ========
// An errand is a promise (MAP.md, “Errands and favour”). A town asks for something to be done at a place on the map by a day. While you hold the
// promise, the card A Promise lies in your deck. Kept, the card becomes a card of your choice. Broken, it becomes a Broken Oath.
//   S.map.errands = [errand]                  the promises you hold: each is the offer it was, with `took` (the day you promised) and `last` (its last day)
//   S.map.favour  = { [realm id]: -3..3 }     how each realm regards you. A realm that is not in it stands at 0
//   S.map.boards  = { [town site]: { p, offers } }   the board of a town as it was dealt in the period p (a period is the 12 days between two declines)
// An offer has one shape, whoever makes it. A town's board makes them now; an event or a lord can hand one to the effect ['errand', 'take', offer]:
//   { id, kind, by (the site of the giver), realm (whose favour it moves, or null), to (the site to reach, or null), land, at (find: the site that
//     holds what is lost, which the player is not told), among (find: the 3 sites marked on the map, of which `at` is one), days (the shortest way when it was offered, for a
//     find the shortest way over all 3), lvl, coin, tier (1 Uncommon, 2 Rare, or
//     null: it pays no card), and what its kind adds: thing, news, foe, band, lost }
// Where your favour is −2 or less, a board holds 1 errand, without coin and without a card. It is the way back (B.amends, dealt when it is first asked for).
// The kinds are rows of ERRANDS.kinds: the words, how the target is picked (target: which sites, how many moves away, and how many days the shortest way may take), what keeps the promise (keep: 'arrive', 'win', or 'choose'),
// how much time is given (slack: so many times the days of the shortest way, and ERRANDS.rest days on top, for a camp), and what is paid (pay). A new kind is a new row, as long as it is kept in one of those three ways.
// The calls: errands(S) · board(S) from a town's sheet · boardOf(S, town) · take(S, j) on the board · giveUp(S, id) · favourOf(S, site) · wayTo(S, site)
const ERRANDS = { limit: 3,                       // the promises you can hold at a time
  long: 13,                                       // an errand whose shortest way took 13 days or more when it was offered pays a Rare card. A shorter one pays an Uncommon card
  rest: 2,                                        // days given on top of the slack: 1 camp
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
      title: 'A price on {band}', line: '{band} {has} been seen at a site in {land}. Go there and win the fight.', kept: '{band} {is} beaten.',
      names: ['Wulfric', 'Osric', 'Aldith', 'Hild', 'Godric', 'Leofwin', 'Eadgyth', 'Sigeric', 'Thurstan', 'Cutha', 'Mildrith', 'Brand'],
      bynames: ['the Lame', 'Red-Hand', 'the Quiet', 'Half-Ear', 'the Tall', 'Blackthumb', 'the Younger', 'No-Coat', 'the Crow'], bands: ['Men', 'Dogs', 'Lot', 'Brothers', 'Crows', 'Kin'] },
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
// Favour: how a realm regards you. `opposed` is for later: pairs of realm ids [a, b], where what one gains the other loses. None yet.
const FAVOUR = { min: -3, max: 3, good: 2, bad: -2, cheaper: 15, dearer: 25, more: 1, opposed: [] };
const errandKeys = S => { const M = S.map; if (!M.errands) M.errands = []; if (!M.favour) M.favour = {}; if (!M.boards) M.boards = {}; return M; };   // a game saved before there were errands
const openErrands = S => (S && S.map && S.map.errands) || [];
const errandById = (S, id) => openErrands(S).find(e => e.id === id) || null;
const period = S => Math.floor(S.map.day / DECLINE);
const signed = n => n > 0 ? '+' + n : n < 0 ? '\u2212' + -n : '0';

// ---- favour ----
const realmAt = (W, site) => { const s = W.sites[site], id = s ? s.realm : null, L = W.realms || []; return id == null || id < 0 ? null : (L[id] && L[id].id === id ? L[id] : L.find(r => r && r.id === id)) || null; };
const realmById = (W, id) => { const L = W.realms || []; return id == null || id < 0 ? null : (L[id] && L[id].id === id ? L[id] : L.find(r => r && r.id === id)) || null; };
// the days given for an errand taken at a site: enough for the shortest way, for some steps aside, and for a camp
const timeFor = (S, e, from) => Math.max(1, Math.ceil(errandDays(S, e, from) * ERRANDS.kinds[e.kind].slack)) + (ERRANDS.rest || 0);
const favourNow = (S, realm) => (S.map.favour && S.map.favour[realm]) || 0;
const favourSet = (S, realm, n) => { errandKeys(S).favour[realm] = Math.max(FAVOUR.min, Math.min(FAVOUR.max, n)); };
// your favour with a realm rises or falls. Returns what the page shows: { k: 'favour', realm, name, n, now, text }
function moveFavour(S, realm, n) { const R = realmById(worldOf(S), realm); if (!R || !n) return null; const was = favourNow(S, realm); favourSet(S, realm, was + n); const now = favourNow(S, realm);
  for (const [a, b] of FAVOUR.opposed) { const other = a === realm ? b : b === realm ? a : null; if (other != null) favourSet(S, other, favourNow(S, other) - n); }
  const text = now === was ? `Your favour with ${R.name} is already ${signed(now)}. It cannot ${n > 0 ? 'rise' : 'fall'} further.` : `Your favour with ${R.name} ${n > 0 ? 'rises' : 'falls'} by ${Math.abs(now - was)}. It is now ${signed(now)}.`;
  return Object.assign({ k: 'favour', realm, name: R.name, n: now - was, now, text }, n < 0 ? { bad: true } : null); }
// what a service in a town costs you, by your favour with the town's realm
function favourPrice(S, site, price) { const R = realmAt(worldOf(S), site), n = R ? favourNow(S, R.id) : 0; if (!price) return price; return n >= FAVOUR.good ? Math.ceil(price * (100 - FAVOUR.cheaper) / 100) : n <= FAVOUR.bad ? Math.ceil(price * (100 + FAVOUR.dearer) / 100) : price; }
const FAVOUR_WORDS = { rule: `Favour is how a realm regards you, from ${signed(FAVOUR.min)} to ${signed(FAVOUR.max)}. It begins at 0. It rises by 1 when you keep a promise made in a town of that realm, and falls by 1 when you break one.`,
  good: `At ${signed(FAVOUR.good)} or more, services in the towns of that realm cost you ${FAVOUR.cheaper}% less, and the boards of those towns hold ${FAVOUR.more} more errand.`,
  bad: `At ${signed(FAVOUR.bad)} or less, services in the towns of that realm cost you ${FAVOUR.dearer}% more, and the boards of those towns hold only 1 errand for you. It pays no coin and no card.` };
// Your favour with the realm a site lies in, for the page: null in a land of no realm.
function favourOf(S, site) { const W = worldOf(S), M = S && S.map; if (!W || !M) return null; const R = realmAt(W, site != null ? site : M.at); if (!R) return null; const n = favourNow(S, R.id), good = n >= FAVOUR.good, bad = n <= FAVOUR.bad;
  return { realm: R.id, name: R.name, ruler: R.ruler || null, n, mark: signed(n), good, bad, line: `Favour with ${R.name}: ${signed(n)}`,
    now: good ? `Now: services in the towns of this realm cost you ${FAVOUR.cheaper}% less, and the boards of those towns hold ${FAVOUR.more} more errand.` : bad ? `Now: services in the towns of this realm cost you ${FAVOUR.dearer}% more, and the boards of those towns hold only 1 errand for you. It pays no coin and no card.` : 'Now: it changes nothing.',
    rules: [FAVOUR_WORDS.rule, FAVOUR_WORDS.good, FAVOUR_WORDS.bad] }; }

// ---- the shortest way: the fewest days, as World.route reckons them, but never through the seat of a lord who still holds it ----
// Arriving at such a seat begins a fight that cannot be yielded, so no errand is reckoned through one. A seat may be the end of a way. A lord beaten opens the way through.
const REACH = new WeakMap();   // by the world's list of ways: from a site and the seats that are free, the days to every site and the way back
const heldSeat = (S, s) => s.kind === 'lord' && !S.map.done[s.id] && !((S.map.lands[s.land] || {}).lordDown);
function reckon(S, from) { const W = worldOf(S), M = S.map; let C = REACH.get(W.edges); if (!C) REACH.set(W.edges, C = { seats: W.sites.filter(s => s.kind === 'lord'), m: new Map() });
  const held = new Set(C.seats.filter(s => heldSeat(S, s)).map(s => s.id)), key = from + ':' + C.seats.filter(s => !held.has(s.id)).map(s => s.id).join(','); let X = C.m.get(key); if (X) return X; if (C.m.size > 48) C.m.clear();
  const N = W.sites.length, d = new Float64Array(N).fill(1e9), via = new Int32Array(N).fill(-1), by = new Int32Array(N).fill(-1), hk = [0], hv = [from]; d[from] = 0; void M;
  const put = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
  const take = () => { const k0 = hk[0], v0 = hv[0], k = hk.pop(), v = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; } return [k0, v0]; };
  while (hk.length) { const [k, v] = take(); if (k > d[v] || (v !== from && held.has(v))) continue; for (const ei of W.sites[v].edges || []) { const e = W.edges[ei], u = e.a === v ? e.b : e.a, c = k + (e.days || 1); if (c < d[u]) { d[u] = c; via[u] = v; by[u] = ei; put(c, u); } } }
  X = { d, via, by }; C.m.set(key, X); return X; }
// the shortest way between two sites: { days, moves, sites: [from … to], edges: [the ways, in order] }, or null where no way leads
function wayBetween(S, from, to) { const W = worldOf(S), X = reckon(S, from); if (to == null || !W.sites[to] || X.d[to] >= 1e9) return null; const sites = [to], edges = []; for (let v = to; v !== from; v = X.via[v]) { edges.push(X.by[v]); sites.push(X.via[v]); } return { days: X.d[to], moves: edges.length, sites: sites.reverse(), edges: edges.reverse() }; }
const landsNear = (W, id) => { const out = [id], land = landOf(W, id); for (const s of land ? land.sites : []) for (const nb of near(W, s)) { const l = W.sites[nb.site].land; if (!out.includes(l)) out.push(l); } return out; };

// ---- the words of an errand ----
const siteWord = (W, s) => s.kind === 'town' ? ({ village: 'a village', town: 'a town', city: 'a city' }[s.sub] || 'a town') : s.kind === 'lord' ? 'the seat of a lord' : s.kind === 'crossing' ? ({ bridge: 'a bridge', ford: 'a ford', ferry: 'a ferry', pass: 'a pass' }[s.sub] || 'a crossing') : 'a site';
function errandWords(S, e) { const W = worldOf(S), K = ERRANDS.kinds[e.kind], C = K.lost ? K.lost[e.lost] : null, to = e.to != null ? W.sites[e.to] : null, land = landOf(W, e.land), by = W.sites[e.by], E = e.foe ? Fight.FOES[e.foe] : null, many = !!(E && (E.plural || E.band));
  const v = { to: to ? to.name || 'that site' : '', land: land ? land.name : 'that land', by: by && by.name ? by.name : 'the town', thing: K.thing ? K.thing[(e.thing || 0) % K.thing.length] : '', news: K.news ? K.news[(e.news || 0) % K.news.length] : '',
    band: e.band || (E ? E.name : 'The enemy'), has: many ? 'have' : 'has', is: many ? 'are' : 'is', lost: C ? C.name : '', it: C ? C.it : 'it' };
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
function errandView(S, e) { const W = worldOf(S), M = S.map, K = ERRANDS.kinds[e.kind], w = errandWords(S, e), held = e.last != null, R = realmById(W, e.realm), land = landOf(W, e.land), X = reckon(S, M.at), to = e.to != null ? W.sites[e.to] : null;
  let shown = e.to != null ? e.to : e.found || know(S, e.at) >= 3 ? e.at : null, maybe = null, near = null; if (shown == null) { maybe = errandMaybe(S, e); if (maybe.length === 1) { shown = maybe[0]; maybe = null; } else for (const id of maybe) if (X.d[id] < 1e9 && (near == null || X.d[id] < near)) near = X.d[id]; }
  const way = shown != null ? wayBetween(S, M.at, shown) : wayOver(S, M.at, maybe), among = maybe ? maybe.length : 0;
  const last = held ? e.last : M.day + timeFor(S, e, M.at), left = last - M.day, need = way ? way.days : null, lvl = to && K.keep === 'win' ? (dealt(S, to).level || 0) + decline(S) + (K.up || 0) : null, E = e.foe ? Fight.FOES[e.foe] : null;
  const seat = !!to && heldSeat(S, to), landName = land ? land.name : 'that land';
  const fav = dir => R ? ` Your favour with ${R.name} ${dir} by 1.` : '', dayWord = n => n === 1 ? '1 day is' : `${n} days are`;
  const says = { where: to && to.name ? `${to.name}, ${siteWord(W, to)} in ${landName}.` : shown != null ? `A site in ${landName}. It is marked on the map.` : `1 of ${among} sites in ${landName}. ${held ? 'They are' : 'They will be'} marked on the map.`,
    day: held ? (left > 0 ? `The last day is day ${last}. ${dayWord(left)} left.` : `The last day is day ${last}. That is today.`) : `If you promise it today, the last day is day ${last}. That is ${plural(left, 'day')} from today.`,
    way: !way ? 'No way leads there from where you stand.' : shown == null ? `The shortest way over all ${among} sites takes ${plural(way.days, 'day')} from where you stand. The nearest of them is ${plural(near, 'day')} away.` : way.days ? `The shortest way from where you stand takes ${plural(way.days, 'day')}.` : 'You stand on this site.',
    reward: e.tier == null ? `This errand pays no coin and no card. When you keep the promise, A Promise is removed from your deck.${fav('rises')}` : `When you keep the promise, you gain ${e.coin} coin, and A Promise becomes 1 of 3 ${RARITY[e.tier]} cards of your choice.${fav('rises')}`,
    broken: `If the last day passes, or if you give the errand up, A Promise becomes a Broken Oath.${fav('falls')}`,
    more: K.keep === 'arrive' ? `The promise is kept when you arrive at ${to && to.name ? to.name : 'that site'}.${seat ? ' A lord holds this seat. Your errand ends at the gate, and you may turn back there.' : to && to.kind === 'crossing' && !M.done[to.id] ? ' The crossing then asks its toll of you, or its guard bars your way, as for any traveller.' : ''}`
      : K.keep === 'win' ? `The enemy is ${E ? E.name : 'an enemy of that land'}, at level ${lvl}. That is ${plural(K.up || 0, 'level')} stronger than the other enemies of that site. The promise is kept when you win this fight. If you yield, the promise is broken.`
      : shown != null ? 'You know which site holds it. When you arrive there, you choose what to do with what you find.' : `It is at 1 of these ${among} sites. You are not told which. A site is out of the search when you have been there, or when you know what it holds. When you find it, you choose what to do with it.`,
    late: need != null && need > left ? (shown != null ? 'The shortest way takes more days than are left.' : 'The shortest way over all of these sites takes more days than are left.') : null };
  return { id: e.id, kind: e.kind, name: K.name, title: w.title, line: w.line, held, by: { site: e.by, name: (W.sites[e.by] || {}).name || null }, realm: R ? { id: R.id, name: R.name } : null, to: to ? { site: to.id, name: to.name || null, kind: to.kind, sub: to.sub || null } : null,
    land: land ? { id: land.id, name: land.name } : null, shown, hidden: shown == null, found: !!e.found, took: held ? e.took : null, last, left, need, can: need == null ? null : need <= left, way, near, maybe, coin: e.coin, tier: e.tier, rarity: e.tier == null ? null : RARITY[e.tier], pays: e.tier != null, level: lvl, foe: e.foe || null, band: e.band || null, lost: w.lost, says }; }

// ---- the board of a town ----
// Dealt from the run's seed, the town, and the period, by dice of its own: the same three give the same board, whatever else the run has drawn.
const mix32 = (a, b) => { let h = (Math.imul(a | 0, 0x9E3779B1) ^ Math.imul((b | 0) + 0x7F4A7C15, 0x85EBCA6B)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0xC2B2AE35) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
const dice = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
function dealOffer(S, town, kind, r, X, offers, far) { const W = worldOf(S), M = S.map, K = ERRANDS.kinds[kind], T = far ? Object.assign({}, K.target, { days: ERRANDS.far.days }, K.target.moves ? { moves: ERRANDS.far.moves } : null) : K.target, here = W.sites[town], one = l => l[Math.floor(r() * l.length)], all = offers.concat(openErrands(S));
  const taken = new Set(all.map(o => o.to != null ? o.to : o.at)), nearL = T.near ? landsNear(W, here.land) : null, [dLo, dHi] = T.days || [1, 1e8], realm = realmAt(W, town), o = { id: null, kind, by: town, realm: realm ? realm.id : null, to: null, land: null, days: 0, lvl: 0, coin: 0, tier: 1 };
  if (T.named) { const [lo, hi] = T.moves, l = []; for (const [id, mv] of within(W, town, hi)) { const s = W.sites[id], land = landOf(W, s.land); if (mv < lo || !s.name || taken.has(id) || X.d[id] < dLo || X.d[id] > dHi) continue; if (T.named.includes(s.kind) || (T.lands && land && T.lands.includes(land.kind))) l.push(id); }
    if (!l.length) return null; o.to = one(l); if (K.thing) o.thing = Math.floor(r() * K.thing.length); if (K.news) o.news = Math.floor(r() * K.news.length); }
  else if (T.fight) { const [lo, hi] = T.moves, l = []; for (const [id, mv] of within(W, town, hi)) { const s = W.sites[id], land = landOf(W, s.land), P = land && D.places[land.kind]; if (mv < lo || s.kind !== 'fight' || M.done[id] || taken.has(id) || X.d[id] < dLo || X.d[id] > dHi || !nearL.includes(s.land) || !P || (LAND[land.kind] || {}).foe || !P.foes.some(f => Fight.FOES[f])) continue; l.push(id); }
    if (!l.length) return null; o.to = one(l); const land = landOf(W, W.sites[o.to].land); o.foe = one(D.places[land.kind].foes.filter(f => Fight.FOES[f])); const E = Fight.FOES[o.foe]; o.band = E.plural || E.band ? `${one(K.names)}’s ${one(K.bands)}` : `${one(K.names)} ${one(K.bynames)}`; }
  else if (T.hidden) { const used = id => know(S, id) >= 3 || id === M.at || taken.has(id), l = nearL.filter(id => !all.some(q => q.kind === kind && q.land === id)).flatMap(id => { const land = landOf(W, id), L = land ? land.sites.filter(x => T.hidden.includes(W.sites[x].kind) && !used(x) && X.d[x] < 1e9) : []; return L.length >= T.among ? L.map(x => ({ x, L, id })) : []; });
    for (let n = 0; n < 12 && l.length; n++) { const c = l.splice(Math.floor(r() * l.length), 1)[0], a = W.sites[c.x], far2 = x => (W.sites[x].x - a.x) ** 2 + (W.sites[x].y - a.y) ** 2, among = c.L.slice().sort((x, y) => far2(x) - far2(y) || x - y).slice(0, T.among).sort((x, y) => x - y), d = errandDays(S, { among }, town); if (d < dLo || d > dHi) continue;
      o.among = among; o.at = one(among); o.land = c.id; o.lost = one(Object.keys(K.lost)); break; }   // sites that lie close together, and it is at any one of them
    if (o.at == null) return null; }
  else return null;
  const t = W.sites[o.to != null ? o.to : o.at]; if (o.land == null) o.land = t.land; o.lvl = (t.level || 0) + decline(S); o.days = errandDays(S, o, town);
  o.coin = Math.round(K.pay.base + K.pay.day * o.days + K.pay.level * o.lvl); o.tier = o.days >= ERRANDS.long ? 2 : 1; return o; }
function dealBoard(S, town) { const W = worldOf(S), M = S.map, s = W.sites[town], n = (ERRANDS.board[s.sub] || ERRANDS.board.village) + FAVOUR.more, p = period(S), r = dice(mix32(mix32(M.run, town), p)), X = reckon(S, town), kinds = Object.keys(ERRANDS.kinds), offers = [];
  for (let i = 0; i < n; i++) { const left = kinds.slice(), order = []; while (left.length) { let t = 0; for (const k of left) t += ERRANDS.kinds[k].weight || 1; let x = r() * t, j = 0; for (; j < left.length - 1; j++) { x -= ERRANDS.kinds[left[j]].weight || 1; if (x < 0) break; } order.push(left.splice(j, 1)[0]); }
    const had = k => offers.filter(o => o.kind === k).length; order.sort((a, b) => had(a) - had(b)); const far = r() < ERRANDS.far.chance;   // a kind the board does not hold yet comes first
    for (const k of order) { const o = (far && dealOffer(S, town, k, r, X, offers, true)) || dealOffer(S, town, k, r, X, offers); if (o) { o.id = `${town}.${p}.${i}`; offers.push(o); break; } } }
  return offers; }
// the 1 errand of a board where your favour is low: no coin and no card, and your favour rises when it is kept. By dice of its own, and never a long way.
function dealAmends(S, town, p) { const r = dice(mix32(mix32(S.map.run, town), p + 5077)), X = reckon(S, town), kinds = ERRANDS.amends.slice(); if (r() < .5) kinds.reverse(); for (const k of kinds.concat(Object.keys(ERRANDS.kinds).filter(k => !kinds.includes(k) && ERRANDS.kinds[k].keep !== 'choose'))) { const o = dealOffer(S, town, k, r, X, []); if (o) return Object.assign(o, { id: `${town}.${p}.a`, coin: 0, tier: null }); } return null; }
// the offers of a board as they are laid now, in the order they are shown: the 1 errand of low favour, or as many of those dealt as the town asks
function laidOn(S, s) { const M = S.map, p = period(S), f = favourOf(S, s.id); let B = M.boards[s.id]; if (!B || B.p !== p) B = M.boards[s.id] = { p, offers: dealBoard(S, s.id) };
  if (f && f.bad) { if (B.amends === undefined) B.amends = dealAmends(S, s.id, p); return B.amends ? [B.amends] : []; } return B.offers.slice(0, (ERRANDS.board[s.sub] || ERRANDS.board.village) + (f && f.good ? FAVOUR.more : 0)); }
// why an offer cannot be taken now, in a sentence, or null
function offerOff(S, o) { const M = S.map; if (o.taken) return errandById(S, o.id) ? 'You have promised this.' : 'This errand is no longer offered.'; if ((o.to != null && ERRANDS.kinds[o.kind].keep === 'win' && M.done[o.to]) || (o.at != null && M.done[o.at])) return 'This errand is no longer offered.';
  if (openErrands(S).length >= ERRANDS.limit) return `You hold ${plural(ERRANDS.limit, 'promise')}. You cannot hold more at a time.`; return null; }
// The board of a town, for the page: { site, name, n, low (your favour is −2 or less: 1 errand without pay), held, limit, favour, changes (the day it is dealt anew), text, offers: [view + { j, off }] }. Null where there is no town.
function boardOf(S, town) { const W = worldOf(S), M = S && S.map; if (!W || !M) return null; const s = W.sites[town != null ? town : M.at]; if (!s || s.kind !== 'town') return null; errandKeys(S);
  const f = favourOf(S, s.id), low = !!(f && f.bad), name = s.name || 'this town', changes = (period(S) + 1) * DECLINE, held = M.errands.length, offers = laidOn(S, s).map((o, j) => Object.assign(errandView(S, o), { j, off: offerOff(S, o) }));
  return { site: s.id, name, size: s.sub || 'village', n: low ? 1 : (ERRANDS.board[s.sub] || ERRANDS.board.village) + (f && f.good ? FAVOUR.more : 0), low, held, limit: ERRANDS.limit, favour: f, changes, offers,
    text: `${offers.length ? `${name} asks ${plural(offers.length, 'errand')} of you.` : `${name} asks nothing of you now.`} The board is dealt anew on day ${changes}.${low ? ` It holds only 1 errand, without pay, because your favour with ${f.name} is ${f.mark}. If you keep that promise, your favour rises by 1.` : f && f.good ? ` It holds ${FAVOUR.more} more errand, because your favour with ${f.name} is ${f.mark}.` : ''}`,
    rule: `An errand taken is a promise. The card A Promise is added to your deck and stays there until the promise is kept or broken. You can hold ${plural(ERRANDS.limit, 'promise')} at a time. You hold ${held}.` }; }
// From a town's sheet: its board. Leaving the board leads back to the town.
function board(S) { const X = S && S.modal; if (!S || !S.map || !X || X.kind !== 'town' || !boardOf(S, X.site)) return false; S.modal = { kind: 'board', site: X.site, title: X.title, town: X }; return true; }
// On the board: you take the errand j, and it is a promise.
function take(S, j) { const X = S && S.modal; if (!X || X.kind !== 'board') return false; const B = boardOf(S, X.site), v = B && B.offers[j]; if (!v || v.off) return false; const raw = laidOn(S, worldOf(S).sites[X.site])[j]; if (!takeErrand(S, raw)) return false; raw.taken = true;
  S.last = { sheet: 'board', site: X.site, offer: j, id: raw.id, kind: raw.kind }; return true; }

// ---- a promise made, kept, and broken ----
function takeErrand(S, o, out) { if (!S.map || !o || !ERRANDS.kinds[o.kind]) return false; const M = errandKeys(S), K = ERRANDS.kinds[o.kind]; if (M.errands.length >= ERRANDS.limit || (o.id != null && M.errands.some(e => e.id === o.id))) return false;
  const e = JSON.parse(JSON.stringify(o)); delete e.taken; if (e.id == null) e.id = `x${M.day}.${M.moves}.${M.errands.length}`; e.took = M.day; e.last = M.day + timeFor(S, e, M.at);
  M.errands.push(e); S.me.deck.push({ id: ERRANDS.card, errand: e.id }); if (e.to != null) learn(S, e.to, K.keep === 'win' ? 3 : 2); for (const id of e.among || []) learn(S, id, 1); if (out) out.push({ k: 'burden', id: ERRANDS.card, n: 1 }); return true; }
// What is lost is found: the choice is laid. It stays open in a saved game like any other sheet.
function foundErrand(S, e) { const K = ERRANDS.kinds[e.kind], C = K.lost[e.lost], w = errandWords(S, e); e.found = true;
  const gain = o => [].concat(o.coin ? [['coin', Math.round(e.coin * o.coin)]] : [], o.gear ? [['gears', Object.assign({}, o.gear)]] : [], o.max ? [['max', o.max]] : []);
  push(S, { kind: 'event', from: `Your errand: ${w.title}`, title: `You have found ${C.name}`, text: w.found, errand: e.id,
    options: C.options.map(o => o.keep ? opt(o.label, null, [['errand', 'keep', e.id]], o.text) : opt(o.label, null, gain(o).concat([['errand', 'break', e.id, 'chosen']]), o.text, o.foul ? { foul: true } : null)) }); }
// You arrive at a site: a promise that ends here is kept, and what was lost here is found. At the seat of a lord who still holds it, the errand ends at the gate.
function errandsArrive(S, id) { const M = S.map, W = worldOf(S), site = W.sites[id]; let kept = false;
  for (const e of openErrands(S).slice()) { const K = ERRANDS.kinds[e.kind]; if (K.keep === 'arrive' && e.to === id) kept = keepErrand(S, e.id) || kept; else if (K.keep === 'choose' && e.at === id) foundErrand(S, e); }
  if (kept && heldSeat(S, site)) { const d = dealt(S, site), L = law(S), foe = L.foe ? L.foe(S, { type: 'boss' }, d.foe) : d.foe;
    push(S, { kind: 'event', from: 'Your errand ends at the gate', title: site.name || 'The seat of a lord', who: (Fight.FOES[foe] || {}).fig || null, text: 'The lord of this land holds this seat. If you go in, the fight against the lord begins, and you cannot yield to the lord of a land. You may turn back at the gate.',
      options: [opt('Turn back', 'You go back to the site you came from. No more days pass.', [['law', 'back']], ''), opt('Go in', null, [], '', { gives: foe && Fight.FOES[foe] ? [fightItem(S, { foe })] : [] })] }); }
  return kept; }
function keepErrand(S, id) { const M = S.map, i = openErrands(S).findIndex(e => e.id === id); if (i < 0) return false; const e = M.errands[i], w = errandWords(S, e), m = S.me, out = []; M.errands.splice(i, 1);
  const k = m.deck.findIndex(c => c.id === ERRANDS.card && c.errand === id); if (k >= 0) m.deck.splice(k, 1);
  if (e.coin) apply(S, [['coin', e.coin]], out); const f = moveFavour(S, e.realm, 1); if (f) out.push(f); S.stats.kept = (S.stats.kept || 0) + 1;
  let cards = e.tier == null ? [] : drawCards(S, { n: 3, tier: [e.tier, e.tier] }); if (e.tier != null && cards.length < 3) cards = drawCards(S, { n: 3, tier: [Math.max(0, e.tier - 1), e.tier] });
  if (cards.length) push(S, { kind: 'cards', title: 'A promise kept', label: cards.length > 1 ? `A Promise becomes 1 of these ${cards.length} cards. Choose 1, or none.` : 'A Promise becomes this card, if you take it.', text: `${w.kept} The promise is kept: ${w.title}.`, out, cards, kept: id });
  else push(S, { kind: 'result', title: 'A promise kept', text: `${w.kept} The promise is kept: ${w.title}. A Promise is removed from your deck.`, out, kept: id });
  return true; }
const BROKEN = { late: e => `Day ${e.last} has passed.`, given: () => 'You gave the errand up.', yield: () => 'You yielded.', left: () => 'The fight ended, and you did not win it.', chosen: () => '' };
// A promise is broken. With `out` (a fight's result, a choice's result) it is told there. Otherwise it has a sheet of its own.
function breakErrand(S, id, why, out) { const M = S.map, i = openErrands(S).findIndex(e => e.id === id); if (i < 0) return false; const e = M.errands[i], w = errandWords(S, e), m = S.me, l = []; M.errands.splice(i, 1);
  const c = m.deck.find(c => c.id === ERRANDS.card && c.errand === id); if (c) { c.id = ERRANDS.broken; delete c.errand; delete c.up; delete c.hold; } else m.deck.push({ id: ERRANDS.broken });
  l.push({ k: 'turned', id: ERRANDS.broken, was: ERRANDS.card, text: 'A Promise in your deck has become a Broken Oath.' }); const f = moveFavour(S, e.realm, -1); if (f) l.push(f); S.stats.unkept = (S.stats.unkept || 0) + 1;
  const lead = (BROKEN[why] || BROKEN.chosen)(e), text = `${lead ? lead + ' ' : ''}The promise is broken: ${w.title}.`;
  if (out) { out.push({ say: text }); for (const x of l) out.push(x); return true; }
  push(S, { kind: 'result', title: 'A promise broken', text, out: l, broke: id }); return true; }
// what the effect ['errand', what, x] does, in a sentence (for gives)
function errandSays(S, what, x) { const e = what === 'take' ? x : S.map ? errandById(S, x) : null, R = e && S.map ? realmById(worldOf(S), e.realm) : null, fav = dir => R ? ` Your favour with ${R.name} ${dir} by 1.` : '';
  if (what === 'keep') return e && e.tier == null ? `The promise is kept. A Promise is removed from your deck.${fav('rises')}` : e ? `The promise is kept. You gain ${e.coin} coin, and A Promise becomes 1 of 3 ${RARITY[e.tier]} cards of your choice.${fav('rises')}` : 'A promise is kept. A Promise in your deck becomes a card of your choice.';
  if (what === 'break') return `The promise is broken. A Promise in your deck becomes a Broken Oath.${fav('falls')}`;
  return `You make a promise. The card A Promise is added to your deck. You can hold ${plural(ERRANDS.limit, 'promise')} at a time.`; }
// In the journal: you give an errand up. The promise is broken.
const giveUpOff = (S, id) => !S || !S.map ? 'There is no map.' : !idleNow(S) ? 'You cannot give an errand up now.' : !errandById(S, id) ? 'You do not hold this promise.' : null;
function giveUp(S, id) { if (giveUpOff(S, id)) return false; S.last = { sheet: 'journal', id, gaveUp: true }; return breakErrand(S, id, 'given'); }
// The journal, for the page: the promises you hold, and how many you kept and broke.
function errands(S) { const M = S && S.map; if (!M || !worldOf(S)) return null; errandKeys(S); return { limit: ERRANDS.limit, long: ERRANDS.long, held: M.errands.map(e => errandView(S, e)), kept: S.stats.kept || 0, broken: S.stats.unkept || 0,
  rule: `You can hold ${plural(ERRANDS.limit, 'promise')} at a time. An errand pays a Rare card if its shortest way took ${ERRANDS.long} days or more when it was offered. A shorter one pays an Uncommon card.`, way: WAY_RULE }; }
const WAY_RULE = 'The shortest way is the way of the fewest days that does not pass the seat of a lord who still holds it.';

const api = { ATTRS, SLOTS, RARITY, D, LAWS, use, refresh, fits, idle, gearPrice, room, oathbound, burdens, band, law, place, nodeAt, newRun, die, drawCards, drawGear, cardPrice, apply, needs, lack, gives, settle, dealDoor, doorOption, doorLack, doorsOf, nodeDoors, tidy, open, fight, serviceOffers, heals, upgradable, dealRoads, takeRoad, makePlace, enter, door, choose, next, offersOf, buy, eligible, pickCard, takeCard, takeGear, stakes, fightOver, advance,
  // the run on the map
  DECLINE, CAMP, KNOW, LAND, world: worldOf, ways, travel, camp, campOff, visit, visitOff, shop, know, sight, days, standing, reveal, within: (S, id, n) => within(worldOf(S), id, n), dealt: (S, id) => dealt(S, worldOf(S).sites[id]), decline, lawWords, carryWords, jump,
  // errands and favour
  ERRANDS, FAVOUR, errands, board, boardOf, take, takeErrand, giveUp, giveUpOff, favourOf, wayTo: (S, to, from) => S && S.map && worldOf(S) ? wayBetween(S, from != null ? from : S.map.at, to) : null,
  buyOff(S, i) { const pl = S.place, L = law(S), p = L.buyOff && L.buyOff(S), n = pl && !pl.busy && pl.cols[pl.at] && pl.cols[pl.at].nodes[i]; if (!p || !n || n.type === 'go' || S.modal || S.fight || S.me.coin < p) return false; S.me.coin -= p; pl.vars.bought = 1; pl.pos = i; pl.busy = true; push(S, { kind: 'result', title: 'The peace of the market', text: 'You pay, and the fight does not take place. A fight bought off pays no coin and no cards.', out: [{ k: 'coin', n: -p }] }); return true; } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Run = api;
})(typeof self !== 'undefined' ? self : this);
