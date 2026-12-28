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
function use(d) { for (const k in d) D[k] = d[k]; }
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
const GEAR_PRICE = [12, 22, 40, 70, 99];
const gearPrice = id => D.gear[id].price || GEAR_PRICE[D.gear[id].tier] || 20;
const band = S => S.depth < 3 ? 'early' : S.depth < 7 ? 'mid' : 'late';
const law = S => (S.place && LAWS[S.place.kind]) || {};
const eventById = id => D.events.find(e => e.id === id) || null;
const levelNow = S => S.place ? S.place.lvl : S.lvl != null ? S.lvl : S.depth;   // how hard a fight is where no place says so

function newRun(seed, hero) { const H = D.heroes[hero]; if (!H) throw new Error('No such character: ' + hero);
  const S = { v: 1, seed: seed | 0, phase: 'roads', depth: 0, place: null, roads: [], modal: null, queue: [], pending: null, fight: null, ctx: null, seen: {}, met: {}, carry: {}, been: [], usedEvents: [], note: null, over: null,
    stats: { fights: 0, slain: 0, broke: 0, bosses: 0, places: 0, coin: 0, cards: 0 },
    me: { hero, name: H.name, fig: H.fig || null, body: H.body, max: H.body, max0: H.body, nerve: 9, nerveMax: 2, nerve0: 0, coin: H.coin || 0, attr: Object.assign({ might: 0, finesse: 0, wits: 0, will: 0, presence: 0 }, H.attr), gear: {}, followers: (H.followers || []).slice(), traits: (H.traits || []).slice(), schools: (H.schools || []).slice(), deck: H.deck.map(id => ({ id })), kit: {} } };
  for (const g of H.gear || []) if (D.gear[g]) S.me.gear[D.gear[g].slot] = g; refresh(S); S.me.nerve = S.me.nerveMax; dealRoads(S); return S; }
function die(S, cause) { if (S.over) return; const st = S.stats; S.over = { cause, depth: S.depth, place: S.place ? S.place.name : null, stats: Object.assign({}, st), score: st.places * 10 + st.bosses * 15 + st.fights * 2 + Math.floor(st.coin / 10) }; S.phase = 'over'; S.modal = null; S.queue = []; S.pending = null; S.fight = null; }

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
function heal(S, n, out) { const m = S.me; if (S.carry.noHeal) { out.push({ say: 'You cannot be healed until you have passed the next gate.' }); return; } const was = m.body; m.body = Math.min(m.max, m.body + n); out.push({ k: 'body', n: m.body - was }); }
function equip(S, id, out) { const m = S.me, G = D.gear[id]; if (!G) return; const old = m.gear[G.slot]; m.gear[G.slot] = id; refresh(S); out.push({ k: 'gear', id }); if (old && old !== id) out.push({ k: 'dropped', id: old }); return old; }
function mend(S, id, n, out) { const m = S.me; let left = n === 'all' ? 99 : n || 1, done = 0; for (let i = m.deck.length - 1; i >= 0 && left > 0; i--) { const c = m.deck[i]; if (Fight.def(c).type === 'burden' && !c.bound && (id === 'any' || c.id === id)) { out.push({ k: 'mended', id: c.id }); m.deck.splice(i, 1); left--; done++; } } return done; }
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
      case 'var': { const v = S.place ? S.place.vars : (S.vars = S.vars || {}); v[a] = (v[a] || 0) + (b == null ? 1 : b); break; }
      case 'carry': S.carry[a] = b == null ? true : b; break;
      case 'law': { const f = law(S).do && law(S).do[a]; if (f) f(S, out, b, c); break; }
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
  if (n.burden) ask('burden', burdens(S, n.burden).length, n.burden === 'any' ? 'Needs a Burden in your deck.' : `Needs ${an(Fight.CARDS[n.burden] ? Fight.CARDS[n.burden].name : n.burden)} in your deck.`, { id: n.burden });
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
function tidy(S) { if (!S || S.over) return S; doorsOf(S); if (S.place) for (const c of S.place.cols || []) for (const n of c.nodes || []) nodeDoors(S, n); return S; }

// ---- what an option gives and costs ----
// gives(S, o, { veil }) reads an option of an event, the option behind a door (doorOption), or an offer of a service, and returns what it asks, costs
// and gives as a list for the page to draw: [{ k, text, ... }]. `k` is the kind of thing, `text` says it in one plain sentence, and `bad: true` marks
// what goes against you. Nothing is changed and no chance is taken. The kinds:
//   need      { what, id, n, met }               what the option asks: what is 'foul', 'attr', 'trait', 'notTrait', 'card', 'burden', 'follower', 'room', 'gear', 'coin', 'body' or 'nerve'
//   coin, body, max, nerve, nerveMax   { n }     gained, or lost where n is negative. body is Health, max is your greatest Health. nerve may carry full: true
//   attr      { id, n }
//   card      { id, up }     burden { id, n }    a card that joins your deck
//   cards     { n, ids }     gears { n, ids, take }   a choice of one of n (take: of that many). Before they are dealt: { n, tier, type } and { n, tier, slot }
//   gear, follower, trait, untrait, unfollow, school   { id }
//   remove    { n, burden, type }     upgrade { n, type, random }     hold {}     mend { id, n }     dismiss {}     schools {}
//   fight     { foe, lvl, rules: [sentences], win: [items] }          foe is null where the enemy is one of the place, not yet named
//   chance    { p, yes: [items], no: [items] }
//   test      { attr, n, pass, yes: [items], no: [items] }           pass: how it would go for the character now
//   pick      { options: [{ label, hint, lack, items }] }            a further choice
//   carry     { id }                                                  something that holds at the next place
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
        case 'max': if (a) l.push(a > 0 ? it(k, `Your greatest Health rises by ${a}, and you heal ${a} Health.`, { n: a }) : it(k, `Your greatest Health falls by ${-a}.`, { n: a, bad: true })); break;
        case 'nerve': if (a) l.push(a >= 9 ? it(k, 'All your Nerve is restored.', { n: a, full: true }) : a > 0 ? it(k, `You regain ${a} Nerve.`, { n: a }) : it(k, `You lose ${-a} Nerve.`, { n: a, bad: true })); break;
        case 'nerveMax': if (a) l.push(a > 0 ? it(k, `Your greatest Nerve rises by ${a}.`, { n: a }) : it(k, `Your greatest Nerve falls by ${-a}.`, { n: a, bad: true })); break;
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
        case 'fight': { const L = law(S), o2 = b || {}, lvl = o2.lvl || 0; let foe = a === 'local' ? null : a; if (L.foe && S.place) foe = L.foe(S, { type: 'fight' }, foe); if (foe && !Fight.FOES[foe]) foe = null;
          const up = lvl > 0 ? ` The enemy is ${plural(lvl, 'level')} stronger than the others here.` : '', rules = Object.keys(o2.terms || {}).map(t => TERM_WORDS[t] && o2.terms[t] != null && o2.terms[t] !== false ? TERM_WORDS[t](o2.terms[t]) : null).filter(Boolean);
          if (!foe && L.empty && S.place) l.push(it(k, 'Nobody is left here to fight.', { foe: null, none: true, lvl: 0, rules: [], win: [] }));
          else l.push(it(k, (veil || !foe ? 'A fight against an enemy of this place.' : `A fight against ${Fight.FOES[foe].name}.`) + up, { foe: veil ? null : foe, lvl, rules: veil ? [] : rules, win: read(o2.win) })); break; }
        case 'chance': { const p = Math.round(a * 100); l.push(it(k, `A chance of ${p} in 100 for the first outcome. Otherwise the second.`, { p: a, yes: read(b), no: read(c) })); break; }
        case 'test': { const have = m.attr[a] || 0, pass = have >= b; l.push(it(k, `Tests ${ATTRS[a] || a} ${b}. You have ${have}, so you ${pass ? 'pass' : 'fail'}.`, { attr: a, n: b, pass, yes: read(c), no: read(d) })); break; }
        case 'pick': l.push(it(k, 'After that you choose 1 of these.', { options: a.map(x => ({ label: x.label, hint: x.hint || null, lack: x.off || lack(S, x), items: needs(S, x).concat(read(x.fx)) })) })); break;
        case 'carry': l.push(it(k, CARRY_WORDS[a] || 'Something changes at the next place.', Object.assign({ id: a }, a === 'noHeal' ? { bad: true } : null))); break;
        case 'law': l.push(it(k, '', { id: a })); break;
        case 'say': case 'var': break;
        default: l.push(it('unknown', '', { id: k }));
      } }
    return l; }
  return needs(S, o).concat(read(o.fx), o.gives || []); }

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
function door(S, j) { const X = S.modal; if (!X || X.kind !== 'doors') return false; const ds = doorsOf(S); if (!ds.some(d => !doorLack(S, d))) { S.last = { sheet: 'door', id: null, option: null, door: null, label: null }; advance(S); return true; }
  if (j == null && X.leave) { S.last = { sheet: 'door', id: null, option: null, door: null, label: null }; advance(S); return true; }
  const d = j == null ? null : ds[j], o = d && doorOption(S, d); if (!o || lack(S, o)) return false; const e = o.event, out = apply(S, o.fx, []); if (S.over) return true;
  S.last = { sheet: 'door', id: d.id, option: d.opt, door: j, label: o.label || null };
  S.modal = { kind: 'result', title: e.name, text: o.text || '', who: e.who || null, from: X.title, did: o.label || null, door: true, out }; return true; }
function choose(S, j) { const X = S.modal; if (!X || X.kind !== 'event') return false; const o = X.options[j]; if (!o || o.off || lack(S, o)) return false; const out = apply(S, o.fx, []); S.last = { sheet: 'event', id: X.id || null, title: X.title, option: j, label: o.label || null }; if (S.over) return true;
  if (o.text || out.length) S.modal = { kind: 'result', title: X.title, text: o.text || '', who: X.who || null, from: X.from || null, did: o.label || null, out }; else advance(S); return true; }
function next(S) { const X = S.modal; if (!X || (X.kind !== 'result' && X.kind !== 'shop')) return false; if (X.kind === 'shop') S.last = { sheet: 'service', service: X.service || null, left: true, offers: X.offers || null }; advance(S); return true; }

// a shop stays open while you buy. What a purchase sets off is shown first, and the shop comes back after it.
// The offers of the service that is open are kept by the sheet itself (a service opened by name) or by the step of the place it belongs to.
const shopOf = (S, X) => X.offers ? X : S.place.cols[X.at[0]].nodes[X.at[1]];
// Healing is sold once per visit: an offer that restores Health cannot be taken again until you come back.
const heals = fx => (fx || []).some(e => e[0] === 'heal' || (e[0] === 'body' && e[1] > 0) || (e[0] === 'chance' && (heals(e[2]) || heals(e[3]))) || (e[0] === 'test' && (heals(e[3]) || heals(e[4]))) || (e[0] === 'pick' && e[1].some(o => heals(o.fx))));
const newVisit = offers => { for (const o of offers || []) delete o.taken; return offers; };
function offersOf(S) { const X = S.modal; if (!X || X.kind !== 'shop') return []; const n = shopOf(S, X), L = law(S);
  return n.offers.map(o => { const price = L.price ? L.price(S, o.price || 0) : o.price || 0, fare = L.fare ? L.fare(S, price) : null;
    const off = o.used ? 'Already taken.' : o.taken ? 'Taken: once per visit' : (fare ? fare.off : S.me.coin < price ? `Costs ${price} coin.` : null) || lack(S, o) || idle(S, o.fx); return Object.assign({}, o, { price, fare: fare ? fare.label : null, off, perVisit: !o.ware && !o.once && heals(o.fx) }); }); }
// an offer that would do nothing: no card to upgrade, to remove or to hold, no burden to lift
function idle(S, fx) { const any = X => S.me.deck.some(c => fits(S, c, X)); for (const e of fx || []) { const a = e[1] || {};
    if (e[0] === 'upgrade' && !a.random && !any({ why: 'upgrade', type: a.type })) return 'No card of yours can be upgraded.'; if (e[0] === 'remove' && !any({ why: 'remove', burden: a.burden || false, type: a.type })) return a.burden === 'only' ? 'You have no Burden that can be removed.' : 'You have no card that can be removed.';
    if (e[0] === 'hold' && !any({ why: 'hold' })) return 'No card of yours can be Held.'; if (e[0] === 'mend' && !burdens(S, a).length) return a === 'any' ? 'You have no Burden in your deck.' : `You have no ${Fight.CARDS[a] ? Fight.CARDS[a].name : a} in your deck.`; } return null; }
function buy(S, j) { const X = S.modal, o = offersOf(S)[j]; if (!o || o.off) return false; const n = shopOf(S, X), raw = n.offers[j], L = law(S), out = [];
  const fx = o.ware === 'card' ? [['card', o.id]] : o.ware === 'gear' ? [['gear', o.id]] : o.fx || [];
  if (L.fare) { S.modal = { kind: 'deck', why: 'fare', n: 1, tier: L.fare(S, o.price).tier, title: 'The fare', then: fx.concat(X.at ? [['law', 'paid', X.at, j]] : []), must: false }; S.queue.unshift(X); return true; }
  S.me.coin -= o.price; if (o.once || o.ware) raw.used = true; else { if (o.perVisit) raw.taken = true; raw.fx = settle(S, raw.fx, false, true); }   // what can be bought again is dealt afresh
  n.bought = (n.bought || 0) + 1; apply(S, fx, out); S.note = out; S.last = { sheet: 'service', service: X.service || null, offer: j, label: o.label || null, ware: o.ware || null, id: o.id || null, price: o.price }; if (S.over) return true;
  if (S.queue.length) { S.queue.push(X); S.modal = S.queue.shift(); } return true; }

// choosing from the deck: to remove, to upgrade, to hold, to pay with
// A card that comes with gear, a follower or a trait can be upgraded or made Held (it stays so while its source is carried). It cannot be removed or paid with.
function fits(S, c, X) { const K = Fight.def(c), burden = K.type === 'burden';
  if (X.why === 'upgrade') return upgradable(c) && (!X.type || K.type === X.type); if (X.why === 'hold') return !burden && !c.hold && !(K.traits || []).includes('held') && K.cost != null;
  if (c.bound) return false;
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
  if (n.type === 'gate' && S.carry.gateIdle) { t.idle = Math.max(t.idle || 0, 1); delete S.carry.gateIdle; } if (L.terms) L.terms(S, n, t); return t; }
function openFight(S, n) { const L = law(S), pl = S.place; let foe = n.foe === 'local' ? (pl ? pick(S, place(S).foes) : null) : n.foe; if (L.foe) foe = L.foe(S, n, foe);
  if (n.type === 'gate' && S.carry.noGate) { delete S.carry.noGate; foe = null; }
  if (!foe || !Fight.FOES[foe]) { push(S, { kind: 'result', title: n.type === 'gate' ? 'The gate' : 'Nobody bars the way', text: (L.empty && L.empty(S, n)) || 'Nobody bars the way. There is no fight here.', out: [] }); return true; }
  const ask = L.before && L.before(S, n, foe); if (ask && !n.asked) { n.asked = true; S.pending = { node: true }; push(S, ask); return true; }
  S.ctx = { kind: n.type, term: n.term || null, win: n.win || null, deep: n.deep || 0 }; Fight.begin(S, foe, n.lvl + (n.up || 0) + (n.type === 'boss' && L.bossUp ? L.bossUp(S) : 0), termsFor(S, n, n.terms)); return true; }
// What the fight under way pays, by how it ends: coin for a win, the ransom a broken enemy adds, and whether a trophy can be taken from it slain.
function stakes(S, F, c) { F = F || S.fight; c = c || S.ctx || {}; if (!F) return null; const f = F.foe, K = Fight.FOES[f.id], L = law(S), boss = c.kind === 'boss', coin = L.pays === false && !boss ? 0 : boss ? 22 + 4 * f.lvl : c.kind === 'gate' ? 8 + 2 * f.lvl : 11 + 2 * f.lvl;
  const T = K.trophy && Fight.CARDS[K.trophy]; return { breaksAt: Fight.breaksAt(f), coin, ransom: K.ransom || Math.ceil(coin / 2), yields: !!K.yields, trophy: !!(T && !S.me.deck.some(x => x.id === K.trophy) && !(T.tier === 4 && (S.trophies || {})[K.trophy])) }; }
function fightOver(S) { const F = S.fight; if (!F || !F.done) return false; const how = F.done, c = S.ctx || {}, f = F.foe, K = Fight.FOES[f.id], pl = S.place, L = law(S), out = [], m = S.me; S.fight = null; S.ctx = null; refresh(S);
  S.stats.fights++; if (how === 'dead') { die(S, `Killed by ${f.name}${pl ? ' at ' + pl.name : ''}.`); return true; }
  if (c.kind === 'gate') delete S.carry.noHeal; let title = f.name, text = '';
  if (how === 'yield') { const n = Math.ceil(m.coin / 2); m.coin -= n; text = K.yields || 'You yield.'; out.push({ say: 'You yielded. The enemy takes half your coin.' }, { k: 'coin', n: -n }); }
  else if (how === 'left') text = `${f.name} ${K.plural ? 'withdraw' : 'withdraws'}. Nobody has won this fight, and it pays nothing.`;
  else { how === 'slain' ? S.stats.slain++ : S.stats.broke++; text = (K.end && K.end[how]) || (how === 'slain' ? `${f.name} is dead.` : `${f.name} breaks and runs.`);
    // Slain or broken: a broken enemy buys its way out (the ransom), and only a slain one leaves its trophy.
    const boss = c.kind === 'boss', st = stakes(S, F, c), ransom = how === 'broke' ? st.ransom : 0, pay = st.coin ? st.coin + Math.floor(rand(S) * 5) + ransom : ransom;
    if (how === 'broke') out.push({ say: `The enemy broke and was not slain.${ransom ? ` The enemy pays a ransom of ${ransom} coin.` : ''}${K.trophy ? ' A broken enemy leaves no trophy.' : ''}` });
    if (pay) apply(S, [['coin', pay + (f.took || 0)]], out); const T = c.term && D.terms.find(t => t.id === c.term); if (T && T.win) apply(S, T.win, out); if (c.win) apply(S, c.win, out);
    if (L.pays !== false || boss) { const cards = drawCards(S, boss ? { tier: [1, 3], lift: 1 } : {}), tr = how === 'slain' && st.trophy && f.showed.includes(K.signature) && (boss || rand(S) < .5) ? [{ id: K.trophy, trophy: true }] : [];
      if (tr.length && Fight.CARDS[K.trophy].tier === 4) (S.trophies = S.trophies || {})[K.trophy] = true;   // a mythic trophy is offered once in a run
      if (cards.length + tr.length) push(S, { kind: 'cards', title: boss ? 'What the way out pays' : 'Spoils', cards: cards.concat(tr) }); }
    if (boss) { S.stats.bosses++; push(S, { kind: 'gear', title: `Taken from ${f.name}`, ids: drawGear(S, { n: 2, tier: [1, band(S) === 'early' ? 2 : 3] }) }); if (S.stats.bosses === 3 || (S.stats.bosses > 3 && S.stats.bosses % 6 === 0)) apply(S, [['school']], out); } }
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
    const pl = S.place;
    if (!pl) { const p = S.pending; if (!p) return; S.pending = null; if (p.node) continue;   // sheets laid by name, with no place under them: the fight an option set off is fought, and nothing more is owed
      openFight(S, { type: (p.o && p.o.kind) || 'fight', foe: p.foe, lvl: levelNow(S), up: p.o.lvl || 0, terms: p.o.terms, win: p.o.win, deep: p.o.deep || 0, asked: true }); if (S.fight || S.modal) return; continue; }
    if (S.pending) { const p = S.pending, n = nodeAt(S); S.pending = null; if (p.node) { openFight(S, n); } else { openFight(S, { type: 'fight', foe: p.foe, lvl: pl.lvl, up: p.o.lvl || 0, terms: p.o.terms, win: p.o.win, deep: p.o.deep || 0, asked: true }); } if (S.fight || S.modal) return; continue; }
    if (pl.busy) { const n = nodeAt(S), L = law(S); pl.busy = false; n.done = true; if (n.type === 'go' && L.went && !n.went) { n.went = true; L.went(S, n); if (S.modal) { pl.busy = true; return; } } }
    if (pl.at < pl.cols.length && nodeAt(S) && nodeAt(S).done) { pl.at++; pl.pos = null; }
    if (pl.at < pl.cols.length) return;
    if (!pl.parted) { pl.parted = true; const L = law(S), P = place(S); const X = L.parting ? L.parting(S) : null; if (X) { push(S, Object.assign({ kind: 'event', title: P.parting.name, parting: true }, X)); return; } }
    if (law(S).leave) law(S).leave(S); if (S.carry.noDread === 1) delete S.carry.noDread; else if (S.carry.noDread) S.carry.noDread = 1;   // no Dread: it holds through the next place, then ends
    S.stats.places++; S.been.push(pl.kind); S.depth++; dealRoads(S); return; } }

// ---- the laws of the places: what each one changes ----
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
      opt('Leave blood', 'At the shrine, your greatest Health rises by 1 for every 4 Health given.', [['body', -4], ['var', 'blood', 1], ['var', 'left', 1]], 'The stone is dark where others have done the same.'),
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

const api = { ATTRS, SLOTS, RARITY, D, LAWS, use, refresh, fits, idle, gearPrice, room, oathbound, burdens, band, law, place, nodeAt, newRun, die, drawCards, drawGear, cardPrice, apply, needs, lack, gives, settle, dealDoor, doorOption, doorLack, doorsOf, nodeDoors, tidy, open, fight, serviceOffers, heals, upgradable, dealRoads, takeRoad, makePlace, enter, door, choose, next, offersOf, buy, eligible, pickCard, takeCard, takeGear, stakes, fightOver, advance,
  buyOff(S, i) { const pl = S.place, L = law(S), p = L.buyOff && L.buyOff(S), n = pl && !pl.busy && pl.cols[pl.at] && pl.cols[pl.at].nodes[i]; if (!p || !n || n.type === 'go' || S.modal || S.fight || S.me.coin < p) return false; S.me.coin -= p; pl.vars.bought = 1; pl.pos = i; pl.busy = true; push(S, { kind: 'result', title: 'The peace of the market', text: 'You pay, and the fight does not take place. A fight bought off pays no coin and no cards.', out: [{ k: 'coin', n: -p }] }); return true; } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Run = api;
})(typeof self !== 'undefined' ? self : this);
