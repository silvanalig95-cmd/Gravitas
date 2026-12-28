// Gravitas — the run: the character, the roads, the places and what is in them. Pure rules, no page.
// A run is a line of places. Each place has a law, a gate fight, places to go and fights by turns, a fight at the way out, and a parting.
// Everything the page shows on top of the map is one thing at a time: S.modal. What follows it waits in S.queue. The whole of S is plain data, so it can be saved at any moment.
(function (root) {
'use strict';
const Fight = typeof module !== 'undefined' && module.exports ? require('./fight.js') : root.Fight;
const { rand, pick, shuffle } = Fight;

const ATTRS = { might: 'Might', finesse: 'Finesse', wits: 'Wits', will: 'Will', presence: 'Presence' };
const SLOTS = { hand: 'Hand', off: 'Off hand', body: 'Body', feet: 'Feet', charm: 'Charm', pack: 'Pack' };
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
function push(S, modal) { if (!modal) return; if (S.modal) S.queue.push(modal); else S.modal = modal; }
function heal(S, n, out) { const m = S.me; if (S.carry.noHeal) { out.push({ say: 'Nothing heals you here, not until the next gate is behind you.' }); return; } const was = m.body; m.body = Math.min(m.max, m.body + n); out.push({ k: 'body', n: m.body - was }); }
function equip(S, id, out) { const m = S.me, G = D.gear[id]; if (!G) return; const old = m.gear[G.slot]; m.gear[G.slot] = id; refresh(S); out.push({ k: 'gear', id }); if (old && old !== id) out.push({ k: 'dropped', id: old }); return old; }
function mend(S, id, n, out) { const m = S.me; let left = n === 'all' ? 99 : n || 1, done = 0; for (let i = m.deck.length - 1; i >= 0 && left > 0; i--) { const c = m.deck[i]; if (Fight.def(c).type === 'burden' && !c.bound && (id === 'any' || c.id === id)) { out.push({ k: 'mended', id: c.id }); m.deck.splice(i, 1); left--; done++; } } return done; }
function apply(S, fx, out) { const m = S.me; out = out || [];
  for (const e of fx || []) { if (S.over) return out; const [k, a, b, c, d] = e;
    switch (k) {
      case 'coin': { const n = a < 0 ? -Math.min(m.coin, -a) : a; m.coin += n; if (n > 0) S.stats.coin += n; out.push({ k: 'coin', n }); break; }
      case 'body': if (a >= 0) heal(S, a, out); else { m.body += a; out.push({ k: 'body', n: a }); if (m.body <= 0) die(S, 'Died of it.'); } break;
      case 'heal': heal(S, a, out); break;
      case 'max': m.max0 = Math.max(1, m.max0 + a); if (a > 0) m.body += a; refresh(S); out.push({ k: 'max', n: a }); break;
      case 'nerve': { const was = m.nerve; m.nerve = Math.max(0, Math.min(m.nerveMax, m.nerve + a)); out.push({ k: 'nerve', n: m.nerve - was }); break; }
      case 'nerveMax': m.nerve0 += a; refresh(S); if (a > 0) m.nerve = Math.min(m.nerveMax, m.nerve + a); out.push({ k: 'nerveMax', n: a }); break;
      case 'attr': m.attr[a] = Math.max(0, (m.attr[a] || 0) + b); refresh(S); out.push({ k: 'attr', id: a, n: b }); break;
      case 'card': if (Fight.CARDS[a]) { m.deck.push(b && b.up ? { id: a, up: true } : { id: a }); S.stats.cards++; out.push({ k: 'card', id: a, up: !!(b && b.up) }); } break;
      case 'cards': { const cards = drawCards(S, a); if (cards.length) push(S, { kind: 'cards', title: (a && a.title) || 'Something learned', cards }); break; }
      case 'remove': push(S, { kind: 'deck', why: 'remove', n: (a && a.n) || 1, burden: a ? a.burden || false : false, type: a && a.type }); break;
      case 'upgrade': if (a && a.random) { for (const c of shuffle(S, m.deck.filter(c => upgradable(c) && (!a.type || Fight.def(c).type === a.type))).slice(0, a.n || 1)) { c.up = true; out.push({ k: 'upgraded', id: c.id }); } } else push(S, { kind: 'deck', why: 'upgrade', n: (a && a.n) || 1, type: a && a.type }); break;
      case 'hold': push(S, { kind: 'deck', why: 'hold', n: 1 }); break;
      case 'burden': if (Fight.CARDS[a]) { if (a === 'dread' && S.carry.noDread) break; for (let i = 0; i < (b || 1); i++) m.deck.push({ id: a }); out.push({ k: 'burden', id: a, n: b || 1 }); } break;
      case 'mend': mend(S, a, b, out); break;
      case 'gear': equip(S, a, out); break;
      case 'gears': { const ids = drawGear(S, a); if (ids.length) push(S, { kind: 'gear', title: (a && a.title) || 'Something to carry', ids }); break; }
      case 'follower': if (D.followers[a] && !m.followers.includes(a)) { if (room(S) > 0) { m.followers.push(a); refresh(S); out.push({ k: 'follower', id: a }); } else out.push({ say: `${D.followers[a].name} would follow you, but you lead as many as you can.` }); } break;
      case 'dismiss': if (m.followers.length === 1) apply(S, [['unfollow', m.followers[0]]], out); else if (m.followers.length) push(S, { kind: 'event', title: 'Who goes?', text: 'One of them leaves you here.', options: m.followers.map(f => ({ label: D.followers[f].name, fx: [['unfollow', f]] })) }); break;
      case 'unfollow': m.followers = m.followers.filter(f => f !== a); refresh(S); out.push({ k: 'left', id: a }); break;
      case 'trait': if (D.traits[a] && !m.traits.includes(a)) { m.traits.push(a); refresh(S); out.push({ k: 'trait', id: a }); } break;
      case 'untrait': if (m.traits.includes(a)) { m.traits = m.traits.filter(t => t !== a); refresh(S); out.push({ k: 'untrait', id: a }); } break;
      case 'school': { const ids = shuffle(S, Object.keys(D.schools).filter(id => !m.schools.includes(id) && !D.schools[id].closed)).slice(0, 3); if (ids.length) push(S, { kind: 'event', title: 'A new school', text: 'One of these is open to you from now on: its cards will be among those you are offered.', options: ids.map(id => ({ label: D.schools[id].name, hint: D.schools[id].line, fx: [['open', id]] })) }); break; }
      case 'open': if (!m.schools.includes(a)) { m.schools.push(a); out.push({ k: 'school', id: a }); } break;
      case 'fight': S.pending = { foe: a, o: b || {} }; break;
      case 'chance': apply(S, rand(S) < a ? b : c, out); break;
      case 'test': apply(S, (m.attr[a] || 0) >= b ? c : d, out); break;
      case 'pick': push(S, { kind: 'event', title: (b && b.title) || 'A choice', text: (b && b.text) || '', options: a }); break;
      case 'say': out.push({ say: a }); break;
      case 'var': S.place.vars[a] = (S.place.vars[a] || 0) + (b == null ? 1 : b); break;
      case 'carry': S.carry[a] = b == null ? true : b; break;
      case 'law': { const f = law(S).do && law(S).do[a]; if (f) f(S, out, b, c); break; }
      default: throw new Error('Unknown effect: ' + k);
    } }
  return out; }
const upgradable = c => !c.up && !!Fight.CARDS[c.id].up && Fight.CARDS[c.id].type !== 'burden';

// why an option cannot be taken, or null
function lack(S, o) { const m = S.me, n = o.need || {};
  if (o.foul && oathbound(S)) return 'You are Oathbound. You will not.';
  if (n.coin != null && m.coin < n.coin) return `Needs ${n.coin} coin.`; if (n.body != null && m.body <= n.body) return `Needs more than ${n.body} Body.`; if (n.nerve != null && m.nerve < n.nerve) return `Needs ${n.nerve} Nerve.`;
  if (n.attr && (m.attr[n.attr[0]] || 0) < n.attr[1]) return `Needs ${ATTRS[n.attr[0]]} ${n.attr[1]}.`; if (n.trait && !m.traits.includes(n.trait)) return `Only for the ${(D.traits[n.trait] || { name: n.trait }).name}.`; if (n.notTrait && m.traits.includes(n.notTrait)) return `Not for the ${(D.traits[n.notTrait] || { name: n.notTrait }).name}.`;
  if (n.card && !m.deck.some(c => { const K = Fight.def(c); return K.type !== 'burden' && !c.bound && (!n.card.type || K.type === n.card.type) && (!n.card.school || K.school === n.card.school) && (n.card.tier == null || K.tier >= n.card.tier); })) return `Needs ${n.card.type ? (/^[aeiou]/.test(n.card.type) ? 'an ' : 'a ') + n.card.type + ' card' : 'a card'}${n.card.tier ? ' of some worth' : ''} in your deck.`;
  if (n.burden && !burdens(S, n.burden).length) return n.burden === 'any' ? 'You carry no burden.' : `You carry no ${Fight.CARDS[n.burden] ? Fight.CARDS[n.burden].name : n.burden}.`;
  if (n.follower && !(n.follower === true ? m.followers.length : m.followers.includes(n.follower))) return 'Needs a follower.'; if (n.room && room(S) < 1) return 'You lead as many as you can.';
  if (n.gear && !(m.gear[n.gear] || Object.values(m.gear).includes(n.gear))) return 'You do not carry what it needs.';
  const cost = (function sum(fx) { let t = 0; for (const e of fx || []) { if (e[0] === 'body' && e[1] < 0) t -= e[1]; else if (e[0] === 'test') t += sum((m.attr[e[1]] || 0) >= e[2] ? e[3] : e[4]); else if (e[0] === 'chance') t += Math.max(sum(e[2]), sum(e[3])); else if (e[0] === 'pick') t += Math.min(...e[1].map(x => sum(x.fx))); } return t; })(o.fx); if (cost && cost >= m.body) return 'You would not live through it.';
  return null; }

// ---- roads ----
function dealRoads(S) { const b = band(S), order = ['early', 'mid', 'late'], kinds = Object.keys(D.places).filter(id => !D.places[id].closed);
  const w = id => { const P = D.places[id], i = order.indexOf(P.depth), j = order.indexOf(b); return (S.been.slice(-2).includes(id) ? .15 : 1) * (P.depth === 'any' ? 2 : i === j ? 3 : i < j ? 1 : i === j + 1 && S.depth >= 2 ? .6 : 0); };
  S.roads = drawN(S, kinds.filter(id => w(id) > 0), 3, w).map(kind => { const P = D.places[kind]; return { kind, name: pick(S, P.names), gate: pick(S, P.gate), lvl: S.depth }; }); S.phase = 'roads'; S.place = null; }
function takeRoad(S, i) { const r = S.roads[i]; if (S.phase !== 'roads' || !r || S.over) return false; const out = []; if (S.depth > 0) { heal(S, 5, out); S.me.nerve = Math.min(S.me.nerveMax, S.me.nerve + 1); }
  makePlace(S, r); S.phase = 'place'; S.roads = []; S.note = out; const L = law(S); if (L.arrive) L.arrive(S); return true; }

// ---- a place ----
const fightNode = (type, foe, lvl) => ({ type, foe, lvl });
function serviceOffers(S, id) { const V = D.services[id]; return V.offers.map(o => { if (!o.ware) return Object.assign({}, o);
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
  if (L.reveal) for (const col of pl.cols) for (const n of col.nodes) { if (n.step === 'door') n.doors = drawEvents(S, 'door', 3).map(e => e.id); if (n.step === 'unknown') { const e = drawEvents(S, 'unknown', 1)[0]; n.event = e ? e.id : null; } }
  return pl; }
const place = S => D.places[S.place.kind];
const nodeAt = S => { const pl = S.place, col = pl && pl.cols[pl.at]; return col && pl.pos != null ? col.nodes[pl.pos] : null; };
function drawEvents(S, group, n) { const pl = S.place, b = band(S), ok = e => e.group === group && !e.wants && (e.fits.includes('any') || e.fits.includes(pl.family)) && (e.depth === 'any' || !e.depth || e.depth === b || (b === 'late' && e.depth === 'mid'));
  let list = D.events.filter(e => ok(e) && !S.usedEvents.includes(e.id)); if (list.length < n) { S.usedEvents = S.usedEvents.filter(id => !D.events.some(e => e.id === id && ok(e))); list = D.events.filter(ok); }
  const got = drawN(S, list, n, e => [5, 3, 1.5, .7, .25][e.tier || 0] * (e.fits.includes(pl.family) ? 2 : 1)); for (const e of got) S.usedEvents.push(e.id); return got; }
const eventModal = (e, from) => ({ kind: 'event', id: e.id, title: e.name, text: e.text || e.line, who: e.who || null, art: e.art || null, options: e.options, from: from || null });

function enter(S, i) { const pl = S.place; if (S.phase !== 'place' || S.modal || S.fight || S.over || pl.busy) return false; const col = pl.cols[pl.at], n = col && col.nodes[i]; if (!n) return false; pl.pos = i; pl.busy = true; S.note = null;
  if (n.type !== 'go') return openFight(S, n);
  if (n.step === 'service') push(S, { kind: 'shop', title: n.name, line: D.services[n.service].line || n.holds, who: n.who, at: [pl.at, i] });
  else if (n.step === 'door') { const ev = n.doors ? n.doors.map(id => D.events.find(e => e.id === id)) : drawEvents(S, 'door', 3); push(S, ev.length ? { kind: 'doors', title: n.name, ids: ev.map(e => e.id), reveal: !!law(S).reveal } : { kind: 'result', title: n.name, text: 'Nothing here but the wind.', out: [] }); }
  else { const e = n.event !== undefined ? D.events.find(e => e.id === n.event) : drawEvents(S, 'unknown', 1)[0]; push(S, e ? eventModal(e, n.name) : { kind: 'result', title: n.name, text: 'Nobody is here. Nothing happens, which is rare enough.', out: [] }); }
  return true; }
function door(S, j) { const X = S.modal; if (!X || X.kind !== 'doors') return false; const e = D.events.find(e => e.id === X.ids[j]); if (!e) return false; S.modal = eventModal(e, X.title); return true; }
function choose(S, j) { const X = S.modal; if (!X || X.kind !== 'event') return false; const o = X.options[j]; if (!o || lack(S, o)) return false; const out = apply(S, o.fx, []); if (S.over) return true;
  if (o.text || out.length) S.modal = { kind: 'result', title: X.title, text: o.text || '', who: X.who || null, out }; else advance(S); return true; }
function next(S) { const X = S.modal; if (!X || (X.kind !== 'result' && X.kind !== 'shop')) return false; advance(S); return true; }

// a shop stays open while you buy. What a purchase sets off is shown first, and the shop comes back after it.
function offersOf(S) { const X = S.modal; if (!X || X.kind !== 'shop') return []; const n = S.place.cols[X.at[0]].nodes[X.at[1]], L = law(S);
  return n.offers.map(o => { const price = L.price ? L.price(S, o.price || 0) : o.price || 0, fare = L.fare ? L.fare(S, price) : null;
    const off = o.used ? 'Gone.' : (fare ? fare.off : S.me.coin < price ? `Costs ${price} coin.` : null) || lack(S, o) || idle(S, o.fx); return Object.assign({}, o, { price, fare: fare ? fare.label : null, off }); }); }
// an offer that would do nothing: no card to upgrade, to remove or to hold, no burden to lift
function idle(S, fx) { const any = X => S.me.deck.some(c => fits(S, c, X)); for (const e of fx || []) { const a = e[1] || {};
    if (e[0] === 'upgrade' && !a.random && !any({ why: 'upgrade', type: a.type })) return 'No card of yours can be upgraded.'; if (e[0] === 'remove' && !any({ why: 'remove', burden: a.burden || false, type: a.type })) return 'You have no card for it.';
    if (e[0] === 'hold' && !any({ why: 'hold' })) return 'No card of yours can be Held.'; if (e[0] === 'mend' && !burdens(S, a).length) return a === 'any' ? 'You carry no burden.' : `You carry no ${Fight.CARDS[a] ? Fight.CARDS[a].name : a}.`; } return null; }
function buy(S, j) { const X = S.modal, o = offersOf(S)[j]; if (!o || o.off) return false; const n = S.place.cols[X.at[0]].nodes[X.at[1]], raw = n.offers[j], L = law(S), out = [];
  const fx = o.ware === 'card' ? [['card', o.id]] : o.ware === 'gear' ? [['gear', o.id]] : o.fx || [];
  if (L.fare) { S.modal = { kind: 'deck', why: 'fare', n: 1, tier: L.fare(S, o.price).tier, title: 'The fare', then: fx.concat([['law', 'paid', X.at, j]]), must: false }; S.queue.unshift(X); return true; }
  S.me.coin -= o.price; if (o.once || o.ware) raw.used = true; n.bought = (n.bought || 0) + 1; apply(S, fx, out); S.note = out; if (S.over) return true;
  if (S.queue.length) { S.queue.push(X); S.modal = S.queue.shift(); } return true; }

// choosing from the deck: to remove, to upgrade, to hold, to pay with
// A card that comes with gear, a follower or a trait can be upgraded or made Held (it stays so while its source is carried). It cannot be removed or paid with.
function fits(S, c, X) { const K = Fight.def(c), burden = K.type === 'burden';
  if (X.why === 'upgrade') return upgradable(c) && (!X.type || K.type === X.type); if (X.why === 'hold') return !burden && !c.hold && !(K.traits || []).includes('held') && K.cost != null;
  if (c.bound) return false;
  if (X.why === 'remove') return (X.burden === 'only' ? burden : X.burden ? true : !burden) && (!X.type || K.type === X.type); return !burden && (X.tier == null || K.tier >= X.tier) && (!X.type || K.type === X.type); }
function eligible(S, c) { const X = S.modal; return !!X && X.kind === 'deck' && fits(S, c, X); }
function pickCard(S, i) { const X = S.modal, m = S.me; if (!X || X.kind !== 'deck') return false; const out = [];
  if (i == null) { if (X.must && m.deck.some(c => eligible(S, c))) return false; advance(S); return true; }
  const c = m.deck[i]; if (!c || !eligible(S, c)) return false;
  if (X.why === 'upgrade') { c.up = true; out.push({ k: 'upgraded', id: c.id }); } else if (X.why === 'hold') { c.hold = true; out.push({ k: 'held', id: c.id }); } else { m.deck.splice(i, 1); out.push({ k: 'lost', id: c.id, up: !!c.up }); }
  S.picked = { id: c.id, up: !!c.up }; X.n--; S.note = out; if (X.n > 0 && m.deck.some(c => eligible(S, c))) return true; if (X.then) apply(S, X.then, out); if (!S.over) advance(S); return true; }
function takeCard(S, j) { const X = S.modal; if (!X || X.kind !== 'cards') return false; if (j != null) { const c = X.cards[j]; if (!c) return false; if (X.price && S.me.coin < X.price) return false; S.me.deck.push({ id: c.id, up: c.up || undefined }); S.stats.cards++; S.note = [{ k: 'card', id: c.id, up: !!c.up }]; if (X.then) apply(S, X.then, S.note); } advance(S); return true; }
function takeGear(S, j) { const X = S.modal; if (!X || X.kind !== 'gear') return false; if (j != null) { if (!X.ids[j]) return false; S.note = []; equip(S, X.ids[j], S.note); X.ids.splice(j, 1); X.left = (X.left || 1) - 1; if (X.left > 0 && X.ids.length) return true; } advance(S); return true; }

// ---- fights ----
function termsFor(S, n, extra) { const T = n.term ? D.terms.find(t => t.id === n.term) : null, t = Object.assign({}, T && T.terms, extra), L = law(S); if (n.type === 'boss') t.noYield = true;
  if (n.type === 'gate' && S.carry.gateIdle) { t.idle = Math.max(t.idle || 0, 1); delete S.carry.gateIdle; } if (L.terms) L.terms(S, n, t); return t; }
function openFight(S, n) { const L = law(S), pl = S.place; let foe = n.foe === 'local' ? pick(S, place(S).foes) : n.foe; if (L.foe) foe = L.foe(S, n, foe);
  if (n.type === 'gate' && S.carry.noGate) { delete S.carry.noGate; foe = null; }
  if (!foe || !Fight.FOES[foe]) { push(S, { kind: 'result', title: n.type === 'gate' ? 'The gate' : 'Nobody bars the way', text: (L.empty && L.empty(S, n)) || 'Nobody bars the way.', out: [] }); return true; }
  const ask = L.before && L.before(S, n, foe); if (ask && !n.asked) { n.asked = true; S.pending = { node: true }; push(S, ask); return true; }
  S.ctx = { kind: n.type, term: n.term || null, win: n.win || null, deep: n.deep || 0 }; Fight.begin(S, foe, n.lvl + (n.up || 0) + (n.type === 'boss' && L.bossUp ? L.bossUp(S) : 0), termsFor(S, n, n.terms)); return true; }
// What the fight under way pays, by how it ends: coin for a win, the ransom a broken enemy adds, and whether a trophy can be taken from it slain.
function stakes(S, F, c) { F = F || S.fight; c = c || S.ctx || {}; if (!F) return null; const f = F.foe, K = Fight.FOES[f.id], L = law(S), boss = c.kind === 'boss', coin = L.pays === false && !boss ? 0 : boss ? 22 + 4 * f.lvl : c.kind === 'gate' ? 8 + 2 * f.lvl : 11 + 2 * f.lvl;
  const T = K.trophy && Fight.CARDS[K.trophy]; return { breaksAt: Fight.breaksAt(f), coin, ransom: K.ransom || Math.ceil(coin / 2), yields: !!K.yields, trophy: !!(T && !S.me.deck.some(x => x.id === K.trophy) && !(T.tier === 4 && (S.trophies || {})[K.trophy])) }; }
function fightOver(S) { const F = S.fight; if (!F || !F.done) return false; const how = F.done, c = S.ctx || {}, f = F.foe, K = Fight.FOES[f.id], pl = S.place, L = law(S), out = [], m = S.me; S.fight = null; S.ctx = null; refresh(S);
  S.stats.fights++; if (how === 'dead') { die(S, `Killed by ${f.name}${pl ? ' at ' + pl.name : ''}.`); return true; }
  if (c.kind === 'gate') delete S.carry.noHeal; let title = f.name, text = '';
  if (how === 'yield') { const n = Math.ceil(m.coin / 2); m.coin -= n; text = K.yields || 'You yield.'; out.push({ k: 'coin', n: -n }); }
  else if (how === 'left') text = 'It withdraws. This is not finished.';
  else { how === 'slain' ? S.stats.slain++ : S.stats.broke++; text = (K.end && K.end[how]) || (how === 'slain' ? `${f.name} is dead.` : `${f.name} breaks and runs.`);
    // Slain or broken: a broken enemy buys its way out (the ransom), and only a slain one leaves its trophy.
    const boss = c.kind === 'boss', st = stakes(S, F, c), ransom = how === 'broke' ? st.ransom : 0, pay = st.coin ? st.coin + Math.floor(rand(S) * 5) + ransom : ransom;
    if (how === 'broke') out.push({ say: ransom ? `Broken, not slain: ${ransom} coin more for letting ${K.plural ? 'them' : 'it'} go${K.trophy ? ', and no trophy' : ''}.` : 'Broken, not slain.' });
    if (pay) apply(S, [['coin', pay + (f.took || 0)]], out); const T = c.term && D.terms.find(t => t.id === c.term); if (T && T.win) apply(S, T.win, out); if (c.win) apply(S, c.win, out);
    if (L.pays !== false || boss) { const cards = drawCards(S, boss ? { tier: [1, 3], lift: 1 } : {}), tr = how === 'slain' && st.trophy && f.showed.includes(K.signature) && (boss || rand(S) < .5) ? [{ id: K.trophy, trophy: true }] : [];
      if (tr.length && Fight.CARDS[K.trophy].tier === 4) (S.trophies = S.trophies || {})[K.trophy] = true;   // a mythic trophy is offered once in a run
      if (cards.length + tr.length) push(S, { kind: 'cards', title: boss ? 'What the way out pays' : 'Spoils', cards: cards.concat(tr) }); }
    if (boss) { S.stats.bosses++; push(S, { kind: 'gear', title: `Taken from ${f.name}`, ids: drawGear(S, { n: 2, tier: [1, band(S) === 'early' ? 2 : 3] }) }); if (S.stats.bosses === 3 || (S.stats.bosses > 3 && S.stats.bosses % 6 === 0)) apply(S, [['school']], out); } }
  if (L.after) L.after(S, F, how, c, out); if (S.over) return true;
  const first = { kind: 'result', title, text, how, who: K.fig || null, out }; if (S.modal) { S.queue.unshift(S.modal); S.modal = first; } else S.modal = first; return true; }

// ---- moving on ----
function advance(S) { for (let guard = 0; guard < 40; guard++) { if (S.over) return;
    S.modal = S.queue.shift() || null; if (S.modal) { if ((S.modal.kind === 'gear' && !S.modal.ids.length) || (S.modal.kind === 'deck' && !S.me.deck.some(c => eligible(S, c)))) continue; return; }
    const pl = S.place; if (!pl) return;
    if (S.pending) { const p = S.pending, n = nodeAt(S); S.pending = null; if (p.node) { openFight(S, n); } else { openFight(S, { type: 'fight', foe: p.foe, lvl: pl.lvl, up: p.o.lvl || 0, terms: p.o.terms, win: p.o.win, deep: p.o.deep || 0, asked: true }); } if (S.fight || S.modal) return; continue; }
    if (pl.busy) { const n = nodeAt(S), L = law(S); pl.busy = false; n.done = true; if (n.type === 'go' && L.went && !n.went) { n.went = true; L.went(S, n); if (S.modal) { pl.busy = true; return; } } }
    if (pl.at < pl.cols.length && nodeAt(S) && nodeAt(S).done) { pl.at++; pl.pos = null; }
    if (pl.at < pl.cols.length) return;
    if (!pl.parted) { pl.parted = true; const L = law(S), P = place(S); const X = L.parting ? L.parting(S) : null; if (X) { push(S, Object.assign({ kind: 'event', title: P.parting.name, parting: true }, X)); return; } }
    if (law(S).leave) law(S).leave(S); S.stats.places++; S.been.push(pl.kind); S.depth++; dealRoads(S); return; } }

// ---- the laws of the places: what each one changes ----
const opt = (label, hint, fx, text, more) => Object.assign({ label, hint, fx, text }, more);
const LAWS = {
  'market-town': { init(S, pl) { pl.vars.bought = 0; }, buyOff: S => S.place.vars.bought ? null : [30, 40, 60][['early', 'mid', 'late'].indexOf(band(S))],
    terms(S, n, t) { if (n.type === 'boss') { if (S.place.vars.bought) t.foeGuard = 14; else t.breakMore = 7; } },
    parting(S) { return { text: 'The market is closing. The stalls you walked past make their last offers, at half the price.', options: [opt('See what is left', 'Three things, at half price', [['law', 'closing']], ''), opt('Walk on', null, [], 'The shutters come down behind you.')] }; },
    do: { closing(S) { const g = drawGear(S, { n: 1, tier: [0, 2] })[0], c = drawCards(S, { n: 2 }), offers = c.map(x => ({ ware: 'card', id: x.id, price: Math.ceil(cardPrice(x) / 2), once: true })).concat(g ? [{ ware: 'gear', id: g, price: Math.ceil(gearPrice(g) / 2), once: true }] : []);
        const pl = S.place; pl.cols.push({ type: 'gone', nodes: [{ type: 'gone', name: 'The closing bell', offers, done: true }] }); push(S, { kind: 'shop', title: 'The closing bell', line: 'Half price, and no time to think.', at: [pl.cols.length - 1, 0] }); pl.at = pl.cols.length; } } },
  'pilgrim-road': { init(S, pl) { Object.assign(pl.vars, { coin: 0, blood: 0, cards: 0, stations: 0, left: 0 }); },
    went(S, n) { S.place.vars.stations++; push(S, { kind: 'event', title: 'The station', text: 'A stone, a niche, a box with a slot. What is left here is answered in kind at the shrine, if you reach it.', options: [
      opt('Leave coin', '8 coin', [['coin', -8], ['var', 'coin', 1], ['var', 'left', 1]], 'For every 8 coin left, the shrine mends a Wound.', { need: { coin: 8 } }), opt('Leave blood', '4 Body', [['body', -4], ['var', 'blood', 1], ['var', 'left', 1]], 'For every 4 Body given, your greatest Body rises by 1.'),
      opt('Lay down a card', 'A card of your choice, for good', [['remove', { n: 1 }], ['var', 'cards', 1], ['var', 'left', 1]], 'For each card laid down, the shrine offers one of three better ones.', { need: { card: {} } }), opt('Leave nothing', null, [], 'The saint is used to it.')] }); },
    terms(S, n, t) { const v = S.place.vars; if (n.type === 'boss') { t.extraBody = 6 * (v.stations - v.left); if (v.stations && v.left >= v.stations) t.idle = 1; } },
    after(S, F, how, c, out) { const v = S.place.vars; if (c.kind !== 'boss' || how === 'yield') return; if (v.coin) mend(S, 'wound', v.coin, out); if (v.blood) apply(S, [['max', v.blood]], out); for (let i = 0; i < v.cards; i++) apply(S, [['cards', { tier: [1, 3], lift: 1, title: 'The shrine answers' }]], out); },
    parting(S) { return { text: 'After the shrine has answered you may keep the vigil: a night on the stones, and nothing heals you until you have passed the next gate.', options: [opt('Keep the vigil', 'One card is upgraded; no healing until the next gate', [['upgrade', { n: 1 }], ['carry', 'noHeal', true]], 'Cold, and long, and you are better for it.'), opt('Sleep', null, [], 'You sleep like the dead, which is a kind of prayer.')] }; } },
  'old-road': { init(S, pl) { pl.vars.piles = null; pl.vars.guard = 0; },
    terms(S, n, t) { const v = S.place.vars; if (v.piles) t.piles = v.piles; if (v.guard) t.guard = v.guard; },
    before(S, n) { const v = S.place.vars; return n.type === 'boss' && v.piles && v.piles.spent.length ? { kind: 'event', title: 'The last milestone', text: `${plural(v.piles.spent.length, 'card')} of yours ${v.piles.spent.length === 1 ? 'is' : 'are'} used up and will not come back in this fight. You can stop to gather your deck. They will not wait while you do.`,
      options: [opt('Gather the deck', 'Lose 10 Body', [['body', -10], ['law', 'gather']], 'You take it on the shoulder, and have every card again.'), opt('March on', null, [], 'With what the road has left you.')] } : null; },
    after(S, F, how) { const v = S.place.vars, ids = l => l.map(c => ({ id: c.id, up: c.up })); v.piles = { draw: ids(F.draw), discard: ids(F.discard.concat(F.hand)), spent: ids(F.spent) }; v.guard = Math.min(15, F.me.guard); },
    parting(S) { return { text: 'Under the last milestone travellers leave what they are tired of carrying. Three cards lie there. Leave one of your own and take one.', options: [opt('Leave a card and take one', 'Burdens cannot be left', [['law', 'swap']], '', { need: { card: {} } }), opt('Leave it be', null, [], 'Somebody else’s luck.')] }; },
    do: { gather(S) { S.place.vars.piles = null; }, swap(S) { const a = drawCards(S, { n: 1, tier: [0, 0] }), b = drawCards(S, { n: 1, tier: [1, 1] }), c = drawCards(S, { n: 3, tier: [0, 1] }).filter(x => ![a[0], b[0]].some(y => y && y.id === x.id)).slice(0, 1);
        push(S, { kind: 'deck', why: 'leave', n: 1, title: 'Leave one under the stone', must: false, then: [['law', 'took', a.concat(b, c)]] }); }, took(S, out, cards) { push(S, { kind: 'cards', title: 'Under the milestone', cards }); } } },
  'standing-stones': { arrive(S) { const a = S.me.attr, K = Object.keys(ATTRS), options = []; for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if ((a[K[i]] || 0) !== (a[K[j]] || 0)) options.push(opt(`${ATTRS[K[i]]} and ${ATTRS[K[j]]}`, `${ATTRS[K[i]]} ${a[K[j]] || 0}, ${ATTRS[K[j]]} ${a[K[i]] || 0}`, [['law', 'swap', K[i], K[j]]], 'Something in you is not where it was.'));
      options.push(opt('Step in as you are', null, [], 'The ring lets you. It has time.')); push(S, { kind: 'event', title: 'Nothing where it was', text: 'At the edge of the ring, choose two of your attributes. They change places for as long as you are inside.', options }); },
    terms(S, n, t) { if (n.type === 'boss') t.ring = true; },
    parting(S) { const v = S.place.vars; return v.swap ? { text: 'As you step out of the ring, what was moved goes back to its place. Or it does not.', options: [opt('Leave them exchanged', 'For good', [['law', 'keep']], 'You walk out a little differently than you walked in.'), opt('Take back what was yours', null, [], 'It settles, like a joint going back in.')] } : null; },
    leave(S) { const v = S.place.vars; if (v.swap && !v.kept) LAWS['standing-stones'].do.swap(S, [], v.swap[0], v.swap[1]); },
    do: { swap(S, out, x, y) { const a = S.me.attr, t = a[x] || 0; a[x] = a[y] || 0; a[y] = t; S.place.vars.swap = [x, y]; refresh(S); }, keep(S) { S.place.vars.kept = true; } } },
  heath: { oneFight: true, reveal: true, terms(S, n, t) { t.foeGuard = (t.foeGuard || 0) + 6; if (n.type === 'boss') t.foresee = 3; },
    parting(S) { return { text: 'A night in the open. Nothing hides on the heath, and that includes you.', options: [opt('Sleep', 'Heal 8, and your Nerve is whole', [['heal', 8], ['nerve', 9]], 'Gorse roots burn slow. You wake before the fire is out.'), opt('Walk through the night', 'The next gate is not ready for you', [['carry', 'gateIdle', true]], 'You are at the next gate before its keeper has his boots on.')] }; } },
  ferry: { init(S, pl) { pl.vars.fares = []; }, pays: true,
    fare(S, price) { const tier = price <= 12 ? 0 : price <= 25 ? 1 : 2, ok = S.me.deck.some(c => !c.bound && Fight.def(c).type !== 'burden' && Fight.def(c).tier >= tier); return { tier, label: ['A Common card', 'An Uncommon card', 'A Rare card'][tier], off: ok ? null : `Costs ${['a card', 'an Uncommon card', 'a Rare card'][tier]}.` }; },
    foe(S, n, foe) { return n.type === 'boss' ? (S.place.vars.fares.length && Fight.FOES.ferryman ? 'ferryman' : foe === 'ferryman' ? place(S).wayout.find(f => f !== 'ferryman') || foe : foe) : foe; },
    terms(S, n, t) { if (n.type === 'boss' && S.place.vars.fares.length) t.deck = S.place.vars.fares.map(c => c.id).filter(id => Fight.CARDS[id].fx); },
    parting(S) { const v = S.place.vars; if (!v.fares.length) return { text: 'You paid him nothing the whole crossing. The chest stays shut.', options: [opt('Step ashore', null, [], 'He is already poling back.')] };
      return { text: 'His chest holds every fare he ever took. Yours are on top.', options: [opt('Take one card from the chest', 'One of your fares back, or a stranger’s', [['law', 'chest']], ''), opt('Leave it shut', null, [], 'He nods. Few do.')] }; },
    do: { paid(S, out, at, j) { const v = S.place.vars, n = S.place.cols[at[0]].nodes[at[1]], o = n.offers[j]; v.fares.push(S.picked); if (o.once || o.ware) o.used = true; },
      chest(S) { const v = S.place.vars, mine = v.fares.slice(-2).map(c => ({ id: c.id, up: c.up })), rare = drawCards(S, { n: 1, tier: [2, 2], school: 'open' }), more = drawCards(S, { n: 2, tier: [0, 1] }); push(S, { kind: 'cards', title: 'The ferryman’s chest', cards: mine.concat(rare, more).filter((c, i, all) => all.findIndex(x => x.id === c.id) === i) }); } } },
  garrison: { terms(S, n, t) { t.maxPlays = 3; t.roundGuard = 5; if (n.type === 'boss') t.allyHits = 4; },
    parting(S) { const n = (S.me.attr.presence || 0) >= 4 ? 4 : 3; return { text: `Six lots go into a helmet: 2 of gear, 2 of 10 coin, 2 blank. You draw ${n}.`, options: [opt('Draw', null, [['law', 'lots', n]], 'The helmet goes round.')] }; },
    do: { lots(S, out, n) { for (const x of shuffle(S, ['gear', 'gear', 'coin', 'coin', 'blank', 'blank']).slice(0, n)) { if (x === 'coin') apply(S, [['coin', 10]], out); else if (x === 'gear') apply(S, [['gears', { n: 2, tier: [0, 2], title: 'Your lot' }]], out); else out.push({ say: 'A blank.' }); } } } },
  'fallen-hall': { init(S, pl) { const K = Fight.FOES['revenant-knight']; Object.assign(pl.vars, { body: 90 + (K ? K.body[1] : 8) * pl.lvl, max: 90 + (K ? K.body[1] : 8) * pl.lvl, hex: 0, fear: 0, met: 0, down: false }); }, pays: false,
    foe(S, n) { return S.place.vars.down ? null : 'revenant-knight'; }, empty: () => 'The hall is silent. He kept his watch as long as he could.',
    terms(S, n, t) { const v = S.place.vars; Object.assign(t, { body: v.body, max: v.max, hex: v.hex, fear: v.fear, noBreak: true, noYield: true }); if (n.type !== 'boss') t.leaveAfter = 3; },
    after(S, F, how, c, out) { const v = S.place.vars, f = F.foe; v.met++; v.body = Math.max(1, f.body); v.hex = f.hex; v.fear = f.fear; if (how === 'slain') { v.down = true; apply(S, [['coin', (12 + 2 * f.lvl) * (c.kind === 'boss' ? Math.max(0, v.met - 1) : v.met)]], out); if (c.kind !== 'boss') { out.push({ say: 'He pays for every meeting at once.' }); push(S, { kind: 'cards', title: 'Spoils', cards: drawCards(S, { tier: [1, 3], lift: 1 }) }); } } },
    parting(S) { const can = (S.me.attr.will || 0) >= 3 || S.me.followers.some(f => /pilgrim|priest/.test(f)); return { text: 'He is down. He could be given rest, or relieved of his harness.', options: [opt('Say the words that relieve a sentry', 'Will 3, or a holy follower', [['mend', 'dread', 'all'], ['carry', 'noDread', true]], 'Every Dread leaves you, and none will take hold before the next way out.', { off: can ? null : 'Needs Will 3, or a holy follower.' }), opt('Strip him', 'A Rare piece of armour, and a Guilt', [['gears', { n: 2, tier: [2, 2], slot: 'body', title: 'His harness' }], ['burden', 'guilt', 1]], 'It comes off in pieces, and so does something of yours.', { foul: true }), opt('Leave him as he lies', null, [], 'You close the door. It does not stay closed.')] }; } },
  battlefield: { terms(S, n, t) { t.noBreak = true; t.noYield = true; if (n.type === 'boss') t.foeHeal = 5; },
    after(S, F, how, c, out) { if (how === 'slain' && c.kind !== 'boss') apply(S, [['gears', { n: 2, tier: [0, 1], title: 'From the fallen' }]], out); },
    parting(S) { return { text: 'The man who held the hill has no more use for his harness. Arm yourself from it, piece for piece; what you take off stays on the field.', options: [opt('Arm yourself', 'Up to three pieces; one of them is Rare', [['law', 'harness']], ''), opt('Leave the dead their own', null, [], 'The crows do not thank you.')] }; },
    do: { harness(S) { const ids = drawGear(S, { n: 2, tier: [1, 1] }).concat(drawGear(S, { n: 1, tier: [2, 2] })); push(S, { kind: 'gear', title: 'The victor’s harness', ids, left: 3 }); } } },
  mine: { init(S, pl) { pl.vars.level = 0; pl.vars.pay = 0; },
    terms(S, n, t) { if (n.type === 'boss' && !S.me.kit.light) t.hidden = true; }, 
    after(S, F, how, c, out) { const v = S.place.vars; if (how === 'yield' || how === 'dead') return; if (c.deep) { v.pay += [8, 16, 32][c.deep - 1]; out.push({ say: `Level ${c.deep} reached. The seam owes you ${v.pay} coin.` }); }
      if ((c.kind === 'fight' || c.deep) && v.level < 3) push(S, { kind: 'event', title: 'Deeper', text: `The ladder goes on down. One more fight, with no rest before it, against something a level stronger. The seam pays ${[8, 16, 32][v.level]} coin for the level, weighed out when you come up.`, options: [opt('Go down', `Level ${v.level + 1} of 3`, [['law', 'down']], 'The air gets warmer. That is not a comfort.'), opt('Turn back', null, [], 'You have seen enough dark for one day.')] }); },
    foe(S, n, foe) { return foe; }, bossUp: S => S.place.vars.level,
    parting(S) { const v = S.place.vars, last = v.level ? [8, 16, 32][v.level - 1] : 0; if (!v.pay) return { text: 'You bring up nothing, and the tally-man writes that down too.', options: [opt('Go', null, [], 'Daylight is free.')] };
      return { text: `The tally-man weighs out your ore: ${v.pay} coin. Or the smith will work the best of it.`, options: [opt('Take the coin', `${v.pay} coin`, [['coin', v.pay]], 'Counted twice, by both of you.'), opt('Have it worked', `${v.pay - last} coin, and a Rare piece of gear`, [['coin', v.pay - last], ['gears', { n: 2, tier: [2, 2], title: 'Worked from the seam' }]], 'It is still warm when he hands it over.')] }; },
    do: { down(S) { const v = S.place.vars; v.level++; S.pending = { foe: 'local', o: { lvl: v.level, deep: v.level } }; } } },
  'ice-road': { init(S, pl) { pl.vars.hand = []; }, terms(S, n, t) { t.keepHand = true; t.hand = n.type === 'boss' ? 2 : 3; if (n.type === 'boss') t.startHand = S.place.vars.hand; },
    after(S, F) { S.place.vars.hand = F.hand.map(c => c.id); },
    parting(S) { return { text: 'A fire on the far shore. Your hands come back to you slowly.', options: [opt('Thaw by the fire', 'Heal 6. One card of yours is Held from now on', [['heal', 6], ['hold']], 'Left in your hand at a round’s end, it stays there, on any road.'), opt('Keep walking', null, [], 'The cold walks with you a while yet.')] }; } },
  catacomb: { init(S, pl) { pl.vars.wake = 0; }, terms(S, n, t) { const w = Math.floor(S.place.vars.wake / 3); if (w) { t.extraBody = 12 * w; t.extraHit = 2 * w; } if (n.type === 'boss') t.curseHeals = 4; },
    after(S, F, how, c, out) { const v = S.place.vars, was = Math.floor(v.wake / 3); v.wake += F.heavies; if (Math.floor(v.wake / 3) > was) out.push({ say: 'Something else has got up down here.' }); },
    parting(S) { return { text: 'You come up holding a bone of the saint, and three buyers are waiting.', options: [opt('The Bishop’s man', 'A pardon: two burdens lifted', [['mend', 'any', 2]], 'He takes it in a silk cloth and does not look at you again.', { need: { burden: 'any' } }), opt('The relic-thief', '40 coin', [['coin', 40]], 'He counts it out quickly. He has another buyer already.', { foul: true }), opt('The hooded one', 'A Rare curse', [['cards', { n: 2, tier: [2, 2], type: 'curse', school: 'any', title: 'What the hooded one gives' }]], 'She does not say what she wants it for.'), opt('Keep it', 'Your greatest Body rises by 3', [['max', 3]], 'All three will remember.')] }; } },
};

const api = { ATTRS, SLOTS, D, LAWS, use, refresh, fits, idle, gearPrice, room, oathbound, burdens, band, law, place, nodeAt, newRun, die, drawCards, drawGear, cardPrice, apply, lack, upgradable, dealRoads, takeRoad, makePlace, enter, door, choose, next, offersOf, buy, eligible, pickCard, takeCard, takeGear, stakes, fightOver, advance,
  buyOff(S, i) { const pl = S.place, L = law(S), p = L.buyOff && L.buyOff(S), n = pl && !pl.busy && pl.cols[pl.at] && pl.cols[pl.at].nodes[i]; if (!p || !n || n.type === 'go' || S.modal || S.fight || S.me.coin < p) return false; S.me.coin -= p; pl.vars.bought = 1; pl.pos = i; pl.busy = true; push(S, { kind: 'result', title: 'The peace of the market', text: 'Coin changes hands, and nobody saw anything. It pays no spoils and teaches nothing.', out: [{ k: 'coin', n: -p }] }); return true; } };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Run = api;
})(typeof self !== 'undefined' ? self : this);
