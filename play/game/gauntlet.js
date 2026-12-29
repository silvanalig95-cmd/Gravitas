// Gravitas — the Gauntlet: the game without the map. Fight after fight, with things between them, and no decision about where to walk. Pure rules, no page.
// The rules are told in design/gauntlet/GAUNTLET.md. In short: a run is an endless chain of stretches. A stretch is set in one kind of place, has 8 or 9 steps,
// and ends with the fight against its lord. Its steps are dealt when it begins, and the player sees the kind of every one of them from then on.
//
// This file is a driver over run.js and invents no new thing: every step is a fight or a sheet that run.js knows already. Whenever nothing is open (no sheet,
// no fight, nothing waiting), step(S) lays the next one. So whoever runs the game calls step(S) after every choice, and the rest is done by the calls of Run.
//   Gauntlet.newRun(seed, hero, { given })   a new run, with its first sheet laid
//   Gauntlet.step(S)                         goes on to the next sheet or the next fight, if nothing is open. Safe to call at any time
//   Gauntlet.strip(S)                        the stretch as the page shows it: its steps, where you are, its lord
//   Gauntlet.level(S)                        how strong enemies are, and why
// All of the mode is plain data in S.g, so a run can be saved at any moment:
//   S.g = { v, seed, n (the stretch, from 1), kind (of place), name (of the place), steps, at (the step you are at, -1: before the first), order (the kinds of its steps),
//           grade, places, names, lords { [enemy]: times met }, foes { [enemy]: times met }, events (ids used in this run), market (the services of the last one), road (what the last one was), said }
//   a step = { k: 'fight' | 'elite' | 'market' | 'doors' | 'event' | 'camp' | 'lord', s: 0 not laid, 1 laid, 2 its fight is begun, and what it holds:
//             foe, term, called · services · ids, local }
// What a stretch holds is drawn from the run's seed and the number of the stretch, never from the dice of the run (S.seed): the same seed deals the same chain of
// stretches whatever the player does. Only what depends on the character is decided when a step is laid: the wares of a market, the option behind a door.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Fight = node ? require('./fight.js') : root.Fight, Run = node ? require('./run.js') : root.Run, Land = node ? require('./land.js') : root.Land, D = Run.D;

// ---- the numbers of the mode ----
const RULES = {
  growth: { per: 20, fight: 3, lord: 8 },               // points: a fight adds 3 and a lord 8, as on the map, but a level takes 20 of them and not 12, because the enemies' rounds grow too
  cards: { fight: [0, 0, 1, 1, 2, 2, 3], elite: [0, 1, 1, 2, 2, 3, 3], lord: [0, 1, 2, 2, 3, 3, 4], most: 5,   // how many cards more the enemy plays each round, by stretch (the last number holds from there on), and the most a round may hold
    lighter: { one: [0, 3, 4, 5, 5], many: [0, 2, 3, 3, 4] } },   // and what pays for them: by the cards more, how much less damage each attack deals, of an enemy that plays 1 card elsewhere, and of one that plays 2
  up: { fight: 0, elite: 1, lord: 1 },                  // levels above the others
  lordHeal: .25,                                        // after a lord: this part of maximum Health, and all Nerve
  camp: { heal: .3, nerve: 1 },
  term: { fight: [0, 0, .25, .6], elite: [0, 0, 0, .35] },   // how often a condition lies on a fight, by the grade of the stretch (Land.TERM_ODDS)
  grade: n => n <= 2 ? 1 : n <= 4 ? 2 : 3,              // Quiet, Dangerous, Deadly: how good the pay is, which enemies and events may come
  prize: n => Math.min(3, 1 + Math.floor((n - 1) / 2)), // the prize of a fight, as on the map (Land.pays)
  lordStage: n => n < 2 ? 2 : n < 4 ? 3 : 4,            // the hardest lord that may wait at the end of a stretch
  market: { least: 6, most: 8 },
  price: n => Math.min(2, 1 + .2 * (n - 1)),            // the prices of a market: a fifth more with each stretch, at most double
};
const BANDS = ['early', 'early', 'mid', 'late'], TIER_W = [5, 3, 1.5, .7, .25];
// A kind of place with a single enemy of its own borrows the others from its kin, so that no enemy is met twice in a stretch. Its own enemy is its lord.
const KIN = { 'fallen-hall': ['old-road', 'battlefield'] };
// Gear that does nothing, or half of what it says, where there is no map to walk on. It is never offered here (Run.drawGear asks D.mapOnly).
D.mapOnly = ['fen-pattens', 'road-book', 'couriers-satchel', 'lepers-clapper', 'lantern', 'drowned-mans-mail', 'the-restless-boots', 'outriders-boots'];

// ---- the dice of the dealer ----
function dice(seed, word) { let h = (seed >>> 0) ^ 0x9e3779b9; for (let i = 0; i < word.length; i++) { h = Math.imul(h ^ word.charCodeAt(i), 0x01000193); h ^= h >>> 15; } h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); let a = (h ^ (h >>> 16)) >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (r, l) => l[Math.min(l.length - 1, Math.floor(r() * l.length))];
function weighted(r, l, w) { let t = 0; for (const x of l) t += w(x); let at = r() * t; for (const x of l) { at -= w(x); if (at < 0) return x; } return l[l.length - 1]; }
const uniq = l => l.filter((x, i) => l.indexOf(x) === i);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
// those of a list that were met least often: nobody comes back before all the others have been met
const least = (l, count) => { const m = Math.min(...l.map(x => count[x] || 0)); return l.filter(x => (count[x] || 0) === m); };

// ---- what the data holds for a kind of place (land.js reads it) ----
let DATA = null;
const data = () => DATA && DATA.places === D.places ? DATA : DATA = { places: D.places, foes: Fight.FOES, cards: Fight.CARDS, events: D.events, terms: D.terms, gear: D.gear, services: D.services, followers: D.followers, traits: D.traits, schools: D.schools, heroes: D.heroes };
const stands = (id, grade) => { const E = Fight.FOES[id]; return E.lateOnly ? grade > 2 : !E.notEarly || grade > 1; };
const stage = id => Fight.FOES[id].stage || 1;
function pools(kind, n) { const K = Land.kind(data(), kind), g = RULES.grade(n), from = KIN[kind] ? KIN[kind].map(k => Land.kind(data(), k)) : [K], all = role => uniq(from.flatMap(k => k[role])).filter(id => stands(id, g));
  return { fight: all('fight'), elite: all('elite'), lord: K.lord.filter(id => stands(id, g) && stage(id) <= RULES.lordStage(n)), services: K.services, family: K.family }; }

// ---- the order of the steps ----
// Every order a stretch may have, written with one letter a step: F a fight, E a stronger enemy, M the market, R what the road brings, C the camp, L the lord.
//   Step 1 is a fight, the last step is the lord, and the step before it is the camp. Between them stand 3 or 4 more fights (one of them E), one M, and 1 or 2 R.
//   Never three fights in a row. Never two steps in a row without a fight, except that the camp may follow one. E not before step 3, M not before step 4: by then there is coin to spend.
const ORDERS = (() => { const out = [], fightish = c => c === 'F' || c === 'E';
  const go = (s, left) => { const last = s[s.length - 1], i = s.length; if (!Object.values(left).some(Boolean)) { out.push(s + 'CL'); return; }
    for (const c of 'FEMR') { if (!left[c] || (c === 'E' && i < 2) || (c === 'M' && i < 3)) continue; if (fightish(c) ? i >= 2 && fightish(last) && fightish(s[i - 2]) : !fightish(last)) continue; go(s + c, Object.assign({}, left, { [c]: left[c] - 1 })); } };
  go('F', { F: 2, E: 1, M: 1, R: 1 }); go('F', { F: 3, E: 1, M: 1, R: 1 }); go('F', { F: 2, E: 1, M: 1, R: 2 }); return out; })();
const KIND = { F: 'fight', E: 'elite', M: 'market', R: 'road', C: 'camp', L: 'lord' };

// ---- dealing a stretch ----
const depthW = (d, n) => n <= 2 ? { early: 2, any: 1 }[d] || 0 : n <= 4 ? { mid: 2, any: 1 }[d] || 0 : { late: 2, any: 1, mid: 1 }[d] || 0;
// The place: early places first, then those of the middle, then late ones, and those marked `any` at all times. Never the same place twice in a row, nor one of the
// last two where there is a choice. A place is chosen only if a lord waits there who was met no oftener than any other that fits: so none comes back before all have been met.
function dealPlace(G, n, r) { const fit = Object.keys(D.places).filter(k => depthW(D.places[k].depth, n) && k !== G.places[G.places.length - 1]).map(k => ({ k, lords: pools(k, n).lord })).filter(x => x.lords.length), low = Math.min(...fit.flatMap(x => x.lords.map(id => G.lords[id] || 0)));
  let l = fit.filter(x => x.lords.some(id => (G.lords[id] || 0) === low)); const fresh = l.filter(x => !G.places.slice(-2).includes(x.k)); if (fresh.length) l = fresh; const x = weighted(r, l, x => depthW(D.places[x.k].depth, n));
  return { kind: x.k, lord: pick(r, x.lords.filter(id => (G.lords[id] || 0) === low)) }; }
// the enemies an event can lead to by name, so that none of them stands in the same stretch twice
const foesIn = fx => (fx || []).flatMap(e => e[0] === 'fight' ? [e[1]] : e[0] === 'chance' ? foesIn(e[2]).concat(foesIn(e[3])) : e[0] === 'test' ? foesIn(e[3]).concat(foesIn(e[4])) : e[0] === 'pick' ? e[1].flatMap(o => foesIn(o.fx)) : []);
const foesOfEvent = e => uniq(e.options.flatMap(o => foesIn(o.fx)));
// n events of one group ('door' or 'unknown') that fit the place and were not used in this run. Where too few fit, others of the group stand in for them.
function dealEvents(G, r, group, n, family, taken) { const band = BANDS[G.grade], out = [];
  const pool = wide => D.events.filter(e => !e.wants && e.options && e.options.length && e.group === group && !G.events.includes(e.id) && !foesOfEvent(e).some(f => taken.includes(f))).map(e => { const fits = e.fits || ['any'], d = e.depth || 'any'; return { e, w: ((wide || d === 'any' || d === band || (band === 'late' && d === 'mid') ? fits.includes(family) ? 2 : fits.includes('any') ? 1 : wide ? 1 : 0 : 0)) * (TIER_W[e.tier || 0] || 1) }; }).filter(x => x.w);
  while (out.length < n) { let l = pool(false); if (!l.length) l = pool(true); if (!l.length) break; const e = weighted(r, l, x => x.w).e; out.push(e.id); G.events.push(e.id); taken.push(...foesOfEvent(e).filter(f => f !== 'local')); } return out; }
// The services behind a market: one that trades, one that heals, one that works on your deck. The place's own are likelier, then the common ones. None stood behind the last market.
const HEAL = ['healer', 'rest'], CRAFT = ['smith', 'trainer', 'shrine'];
function dealMarket(G, r, services) { const last = G.market || [], one = sorts => { const all = sorts.flatMap(s => Land.sorts[s]).filter(id => D.services[id] && !last.includes(id)), own = sorts.flatMap(s => services[s] || []), common = sorts.map(s => Land.COMMON[s]).concat('tinker'); return weighted(r, all, id => own.includes(id) ? 4 : common.includes(id) ? 2 : .6); };
  return G.market = [one(['trader']), one(HEAL), one(CRAFT)]; }
function dealStretch(S) { const G = S.g, n = ++G.n, r = dice(G.seed, 'stretch ' + n); G.grade = RULES.grade(n); const { kind, lord } = dealPlace(G, n, r), P = D.places[kind], K = pools(kind, n), taken = [lord];
  G.kind = kind; G.places.push(kind); const names = (P.names || [P.name]).filter(x => !G.names.includes(x)); G.name = pick(r, names.length ? names : P.names || [P.name]); G.names.push(G.name);
  G.lords[lord] = (G.lords[lord] || 0) + 1; const orders = ORDERS.filter(o => o !== G.order && (n > 1 || o.length === 8)); G.order = pick(r, orders);
  const foe = (role, max) => { let l = K[role].filter(id => !taken.includes(id)); if (!l.length) l = uniq(K.fight.concat(K.elite)).filter(id => !taken.includes(id)); const easy = l.filter(id => stage(id) <= max), id = pick(r, least(easy.length ? easy : l, G.foes)); taken.push(id); G.foes[id] = (G.foes[id] || 0) + 1; return id; };
  const terms = (D.terms || []).filter(t => !t.wants && (t.fits.includes('any') || t.fits.includes(K.family))), term = k => terms.length && r() < ((RULES.term[k] || [])[G.grade] || 0) ? pick(r, terms).id : null;
  G.steps = [...G.order].map((c, i) => { const k = KIND[c]; if (k === 'fight') return { k, s: 0, foe: foe('fight', n > 1 ? 4 : i < 2 ? 1 : 2), term: term(k) }; if (k === 'elite') return { k, s: 0, foe: foe('elite', n > 1 ? 4 : 2), term: term(k) }; return { k, s: 0 }; });
  for (const s of G.steps) { if (s.k === 'lord') { const c = Fight.FOES[lord].called || []; s.foe = lord; s.term = null; s.called = c.length ? pick(r, c) : null; }
    if (s.k === 'market') s.services = dealMarket(G, r, K.services);
    if (s.k === 'road') { s.k = G.road = G.road ? G.road === 'doors' ? 'event' : 'doors' : r() < .5 ? 'doors' : 'event'; s.ids = s.k === 'doors' ? dealEvents(G, r, 'door', 3, K.family, taken) : dealEvents(G, r, 'unknown', 1, K.family, taken);
      const evs = s.ids.map(id => D.events.find(e => e.id === id)); if (evs.some(e => foesOfEvent(e).includes('local'))) s.local = foe('fight', n > 1 ? 4 : 2); } }
  G.at = -1; return G; }

// ---- a run ----
// Run.newRun sets out on the map when it was handed one (Run.use). This run does not: the map is put aside for the moment the character is made.
function newRun(seed, hero, o) { const w = D.world; let S; D.world = null; try { S = Run.newRun(seed, hero, { given: o && o.given }); } finally { D.world = w; }
  S.phase = 'gauntlet'; S.lvl = 0; S.g = { v: 1, seed: seed | 0, n: 0, kind: null, name: '', steps: [], at: -1, order: '', grade: 1, places: [], names: [], lords: {}, foes: {}, events: [], market: null, road: null, said: null };
  step(S); return S; }

// Enemies grow with the fights behind you, as on the map. A yielded fight adds its points too: else the way to a weak lord would be to yield to everybody before him.
const points = S => (S.stats.fights - S.stats.bosses) * RULES.growth.fight + S.stats.bosses * RULES.growth.lord;
const grown = S => Math.floor(points(S) / RULES.growth.per);
function level(S) { const p = points(S), n = grown(S), per = RULES.growth.per; return { n, points: p, left: per - p % per, text: n ? `All enemies are ${plural(n, 'level')} stronger than at the start.` : 'Enemies are as strong as at the start.',
  rule: `Every fight adds ${RULES.growth.fight} points, and a beaten lord ${RULES.growth.lord}. ${per} points raise all enemies by 1 level. ${per - p % per} more are needed for the next level.\nA stronger enemy is ${plural(RULES.up.elite, 'level')} above the others, and a lord ${RULES.up.lord}.` }; }
// How many cards more the enemy plays each round in this stretch, and the terms that make it so (fight.js, terms.pace). The cards come from the enemy's own deck. A deck too small to vary the rounds
// is lent a second copy of its own cards (never of the Signature card, nor of a Wind-up). An enemy without a deck draws from its cards at hand, one of each (none of those that make it stronger for the rest of the fight), and plays no more than those allow.
// An enemy whose rounds are one fixed chain of Wind-ups (its whole deck is 1 card) gets none: a second card would begin the chain anew.
function extra(S, foe, k) { const E = Fight.FOES[foe], C = Fight.CARDS, deck = (E.deck || []).flatMap(([c, n]) => Array(n || 1).fill(c)), hand = E.hand || [], l = RULES.cards[k] || RULES.cards.fight, want = l[Math.min(l.length, S.g.n) - 1]; if (!want || deck.length === 1) return null;
  const pays = [...new Set(hand.concat(deck))].map(c => (C[c] || {}).wind).filter(Boolean), plain = c => C[c] && !C[c].wind && !pays.includes(c) && c !== E.signature && C[c].type !== 'burden', turns = (E.paceAt ? 1 : 0) + (E.turnFx || []).reduce((t, e) => t + (e[0] === 'pace' ? e[1] : 0), 0), base = E.pace || 1, lent = [];
  let n = Math.min(want, RULES.cards.most - base - turns); if (!deck.length) { lent.push(...hand.filter(c => plain(c) && !(C[c].fx || []).flat(9).some(x => x === 'bonus' || x === 'rage' || x === 'pace'))); n = Math.min(n, lent.length); }
  else { const own = uniq(deck).filter(plain), drawn = () => base + n - (hand.length ? 1 : 0); for (const c of own) if (deck.length + lent.length < 2 * drawn() && deck.filter(x => x === c).length < 2) lent.push(c); n = Math.min(n, Math.max(0, deck.length + lent.length - 2 - (base - 1))); }
  const by = RULES.cards.lighter[base > 1 ? 'many' : 'one']; return n > 0 ? { pace: n, deck: lent, extraHit: -by[Math.min(n, by.length - 1)] } : null; }
// those terms, and what a condition or an event already says about the same fight: the numbers for damage add up
const withTerms = (x, t) => x ? Object.assign({}, t, x, { extraHit: x.extraHit + ((t || {}).extraHit || 0) }) : null;
const cardsOf = (S, foe, k) => { const x = extra(S, foe, k), E = Fight.FOES[foe]; return (E.pace || 1) + (x ? x.pace : 0) + (E.paceAt && grown(S) + RULES.up[k] >= E.paceAt ? 1 : 0); };
const roleOf = k => k === 'lord' ? 'lord' : k === 'elite' ? 'elite' : 'fight';
const paysOf = (G, k) => Land.pays(roleOf(k), RULES.prize(G.n), G.grade);
const isFight = s => !!s && (s.k === 'fight' || s.k === 'elite' || s.k === 'lord');

// ---- the sheets the mode lays: the start of a stretch, a fight announced, the camp. All are events of run.js; `g` tells the page which of them it is ----
const LINES = { fight: 'Somebody stands in your way.', elite: 'This one has done it before, and is still here.', lord: 'You have known since you came here how it would end.' };
const opt = (label, fx, hint, more) => Object.assign({ label, hint: hint || null, fx }, more);
function startSheet(S) { const G = S.g, P = D.places[G.kind], L = G.steps[G.steps.length - 1], E = Fight.FOES[L.foe];
  return { kind: 'event', g: 'start', from: `Stretch ${G.n} · ${P.name}`, title: G.name, text: P.line || '', who: null, lord: L.foe, options: [opt('Set out', [], `${L.called || E.name} waits at the end`)] }; }
function fightSheet(S, s) { const E = Fight.FOES[s.foe], lvl = grown(S) + RULES.up[s.k], T = s.term && D.terms.find(t => t.id === s.term);
  return { kind: 'event', g: 'fight', role: s.k, from: s.k === 'lord' ? `The lord of ${S.g.name}` : s.k === 'elite' ? 'A stronger enemy' : 'A fight', title: s.called || E.name, text: E.habit || '', flavour: E.line || LINES[s.k], who: E.fig || null, foe: s.foe, lvl, term: T ? T.id : null, cards: cardsOf(S, s.foe, s.k), more: cardsOf(S, s.foe, s.k) - (E.pace || 1), lighter: -(extra(S, s.foe, s.k) || { extraHit: 0 }).extraHit, pays: paysOf(S.g, s.k), options: [opt('Fight', [], T ? T.rule : null)] }; }
const CAMP = 'The night before';
function campSheet(S) { const m = S.me, k = m.kit || {}, things = Run.company.things(S), n = Math.min(Math.max(0, m.max - m.body), Math.ceil(m.max * RULES.camp.heal) + (k.camp || 0)), nerve = Math.min(RULES.camp.nerve, m.nerveMax - m.nerve), fx = (n > 0 ? [['heal', n]] : []).concat(nerve > 0 ? [['nerve', nerve]] : []);
  for (const G of things) if (G.night) { const id = (G.night.mend || []).find(b => Run.burdens(S, b).length); if (id) fx.push(['mend', id, 1]); }
  const hone = [['upgrade', { n: 1 }]], shed = [['remove', { n: 1, burden: true }]], rest = opt('Rest', fx, null, S.carry.noHeal ? { off: 'You cannot be healed until you have won your next fight.' } : fx.length ? null : { hint: 'Your Health and Nerve are full' });
  return { kind: 'event', g: 'camp', from: 'Camp', title: CAMP, text: 'Tomorrow you fight the lord. There is time for one thing.', who: null, options: [rest, opt('Hone', hone, null, off(Run.idle(S, hone))), opt('Shed', shed, 'A **Burden** may be chosen', off(Run.idle(S, shed)))] }; }
const off = no => no ? { off: no } : null;

// ---- the market ----
// One sheet, put together from the offers of three services: cards and gear to buy, one offer that heals, one that upgrades a card, one that removes one, and what else they have.
const has = (o, f) => (o.fx || []).some(f), heals = o => !o.ware && Run.heals(o.fx), upgrades = o => has(o, e => e[0] === 'upgrade'), removes = o => has(o, e => e[0] === 'remove' && (e[1] || {}).burden !== 'only'), lifts = o => has(o, e => e[0] === 'mend' || (e[0] === 'remove' && (e[1] || {}).burden === 'only'));
const sortOf = id => Land.sortOf(data(), id);
// the offers of one service, with what your gear and followers change at a service of this sort. A sort that sells you nothing gives none
function offersOf(S, id) { const sort = sortOf(id), T = Run.company.things(S); if (!D.services[id] || T.some(G => (G.refuses || []).includes(sort))) return []; const shift = T.reduce((t, G) => t + ((G.sorts || {})[sort] || 0), 0);
  return Run.serviceOffers(S, id).filter(o => !(o.fx && o.fx.some(e => (e[0] === 'gear' && D.mapOnly.includes(e[1])) || e[0] === 'reveal'))).map(o => shift && o.price ? Object.assign(o, { price: Math.max(1, Math.ceil(o.price * (100 + shift) / 100)) }) : o); }
function marketSheet(S, s) { const G = S.g, m = S.me, out = [], rich = G.grade, from = s.services.map(id => offersOf(S, id)), [trade, heal, craft] = from, every = craft.concat(trade, heal);
  const add = o => { if (o && out.length < RULES.market.most && !out.some(x => x.ware ? x.ware === o.ware && x.id === o.id : x.label === o.label)) out.push(o); return o; };
  const one = l => l.length ? l[Math.floor(Fight.rand(S) * l.length)] : null, spare = (id, f) => offersOf(S, id).find(f), usable = o => !(o.need && Run.lack(S, { need: Object.assign({}, o.need, { coin: undefined }) }));
  const card = tier => { const c = Run.drawCards(S, { n: 1, tier })[0]; return c ? { ware: 'card', id: c.id, price: Run.cardPrice(c), once: true } : null; }, gear = tier => { const g = Run.drawGear(S, { n: 1, tier })[0]; return g ? { ware: 'gear', id: g, price: Run.gearPrice(g), once: true } : null; };
  const wares = k => trade.filter(o => o.ware === k), tiers = rich > 2 ? [[1, 2], [1, 3]] : rich > 1 ? [[0, 2], [1, 2]] : [[0, 1], [0, 2]], count = k => out.filter(o => o.ware === k).length;
  // gear: 1 or 2 pieces. Cards: 2. The trader's own come first, and in later stretches better ones stand beside them
  for (const o of wares('card').slice(0, rich > 1 ? 1 : 2)) add(o); for (let i = 0; i < 6 && count('card') < 2; i++) add(card(tiers[count('card')]));
  const pieces = 1 + (Fight.rand(S) < .5 ? 1 : 0); for (const o of wares('gear').slice(0, rich > 1 ? 1 : pieces)) if (count('gear') < pieces) add(o); for (let i = 0; i < 6 && count('gear') < pieces; i++) add(gear(tiers[count('gear')]));
  add(one(heal.filter(o => heals(o) && !o.need && o.price))); add(one(craft.filter(upgrades)) || every.find(upgrades) || spare('trainer', upgrades) || spare('smith', upgrades)); add(one(craft.filter(o => removes(o))) || every.find(removes) || spare('shrine', removes) || spare('bone-sorter', removes));
  if (Run.burdens(S).some(c => !c.errand)) add(one(every.filter(o => lifts(o) && usable(o))) || spare('bone-sorter', o => lifts(o) && usable(o)));
  const rest = every.filter(o => !o.ware && !heals(o) && !upgrades(o) && !removes(o) && !lifts(o) && usable(o)); while (out.length < RULES.market.most && rest.length) { const o = one(rest); rest.splice(rest.indexOf(o), 1); add(o); if (out.length >= RULES.market.least + 1) break; }
  for (let i = 0; i < 6 && out.length < RULES.market.least; i++) add(card([0, 2]));
  const names = s.services.map(id => D.services[id].name.replace(/^The /, 'the ')), line = `Here stand ${names[0]}, ${names[1]}, and ${names[2]}.`;
  for (const o of out) if (o.price) o.price = Math.round(o.price * RULES.price(G.n));
  return { kind: 'shop', g: 'market', title: 'The market', line, who: D.services[s.services[0]].who || D.services[s.services[1]].who || D.services[s.services[2]].who || null, service: null, offers: out.sort((a, b) => (b.ware === 'gear') - (a.ware === 'gear')) }; }
// what a follower or a piece of gear brings you when you enter a town, it brings you at a market
function atMarket(S) { const out = []; for (const T of Run.company.things(S)) if (T.town && T.town.coin) Run.apply(S, [['coin', T.town.coin]], out); S.note = out; }

// ---- what the road brings ----
// a fight an event leads to: 'local' is an enemy of the place, and the enemy plays as many cards more as any other in this stretch
const fought = (e, foe, S) => { const id = e[1] === 'local' ? foe : e[1], o = e[2] || {}, x = Fight.FOES[id] ? extra(S, id, 'fight') : null; return ['fight', id, x ? Object.assign({}, o, { terms: withTerms(x, o.terms) }) : e[2]]; };
const named = (fx, foe, S) => (fx || []).map(e => e[0] === 'fight' ? fought(e, foe, S) : e[0] === 'chance' ? [e[0], e[1], named(e[2], foe, S), named(e[3], foe, S)] : e[0] === 'test' ? [e[0], e[1], e[2], named(e[3], foe, S), named(e[4], foe, S)] : e[0] === 'pick' ? [e[0], e[1].map(o => Object.assign({}, o, { fx: named(o.fx, foe, S) }))].concat(e.slice(2)) : e);
function roadSheet(S, s) { const evs = s.ids.map(id => D.events.find(e => e.id === id)).filter(Boolean); if (!evs.length) return false;
  if (s.k === 'doors') return Run.open(S, { doors: evs.map(e => Run.dealDoor(S, e)).filter(Boolean).map(d => Object.assign(d, { fx: named(d.fx, s.local, S) })), title: S.g.name, leave: true, reveal: !!(S.me.kit || {}).doors });
  const e = evs[0]; return Run.open(S, { event: Object.assign({}, e, { options: e.options.map(o => Object.assign({}, o, { fx: named(o.fx, s.local, S) })) }), from: S.g.name }); }

// ---- going on ----
const idle = S => !S.over && !S.modal && !S.fight && !S.pending;
// the end of a run: how far it came. run.js has counted the fights; the mode adds the stretches and its own reckoning
function tally(S) { const O = S.over, G = S.g, st = S.stats; if (!O || O.g) return; const won = st.slain + st.broke; O.g = { stretch: G.n, step: Math.max(0, G.at) + 1, of: G.steps.length, lords: st.bosses, won, level: grown(S) }; O.land = G.name; O.score = st.bosses * 25 + won * 4 + Math.floor(st.coin / 10); }
function step(S) { const G = S && S.g; if (!G) return false; S.lvl = grown(S); let done = false;
  for (let guard = 0; guard < 40; guard++) { if (S.over) { tally(S); return true; } const s = G.steps[G.at];
    // what a night gave is told on the next sheet, and needs none of its own
    if (s && s.k === 'camp' && s.s === 1 && S.modal && S.modal.kind === 'result' && S.modal.title === CAMP && !S.queue.length && !S.pending) { G.said = S.modal.out; Run.next(S); }
    if (!idle(S)) return done; done = true;
    if (!s) { if (G.at < 0 && G.steps.length) { G.at = 0; continue; } const first = !G.n; G.said = null; if (!first) { const out = []; Run.apply(S, [['heal', Math.ceil(S.me.max * RULES.lordHeal)], ['nerve', 9]], out); G.said = out.filter(o => o.n); } dealStretch(S); lay(S, startSheet(S)); continue; }
    if (isFight(s)) { if (s.s === 0) { s.s = 1; lay(S, fightSheet(S, s)); } else if (s.s === 1) { s.s = 2; G.said = null; S.pending = { n: { type: s.k === 'lord' ? 'boss' : 'fight', foe: s.foe, lvl: grown(S) + RULES.up[s.k], term: s.term || null, terms: withTerms(extra(S, s.foe, s.k), ((D.terms || []).find(t => t.id === s.term) || {}).terms), pays: paysOf(G, s.k), called: s.called || null, asked: true } }; Run.advance(S); } else on(S); continue; }
    if (s.s === 1) { if (s.k !== 'camp') { on(S); continue; }
      if (S.last && S.last.sheet === 'deck' && S.last.id == null) { S.last = null; lay(S, campSheet(S)); continue; }                                 // no card was chosen: the night is still there
      if (S.last && S.last.sheet === 'deck') G.said = (S.note || []).slice(); on(S); continue; }
    s.s = 1; if (s.k === 'camp') lay(S, campSheet(S)); else if (s.k === 'market') { atMarket(S); lay(S, marketSheet(S, s)); } else roadSheet(S, s); }
  return done; }
const on = S => { S.g.at++; }, lay = (S, modal) => { S.modal = modal; };

// ---- for the page ----
// The stretch in one row: { n, kind, place (the name of the kind), name, at, steps: [{ k, state: 'done' | 'now' | 'next', title, foe }], level }. The enemy of the next fight and the lord are named, the others are not.
const STEP_WORDS = { fight: ['A fight', 'You see who it is when it is the next fight.'], elite: ['A stronger enemy', 'The enemy is 1 level above the others. A win pays more coin, better cards, and a piece of gear.'], market: ['A market', 'Cards and gear to buy, and healing, an upgrade, and the removal of a card for coin.'],
  doors: ['What the road brings', 'Three doors. You open one of them, or none.'], event: ['What the road brings', 'Something happens, and you choose what to do.'], camp: ['Camp', 'The night before the lord. You rest, upgrade a card, or remove a card or a Burden.'], lord: ['The lord', 'The end of this stretch. After a win you heal a quarter of your maximum Health and regain all your Nerve.'] };
function strip(S) { const G = S.g, next = G.steps.findIndex((s, i) => i >= Math.max(0, G.at) && isFight(s) && s.s < 2);
  return { n: G.n, kind: G.kind, place: D.places[G.kind].name, name: G.name, at: G.at, level: level(S), steps: G.steps.map((s, i) => { const w = STEP_WORDS[s.k], known = isFight(s) && (s.k === 'lord' || i === next || i <= G.at), E = known ? Fight.FOES[s.foe] : null;
    return { k: s.k, state: i < G.at ? 'done' : i === G.at ? 'now' : 'next', what: w[0], title: E ? s.called || E.name : w[0], text: known && s.k === 'fight' ? null : w[1], foe: E ? s.foe : null, lvl: E && i >= G.at ? grown(S) + RULES.up[s.k] : null, cards: E && i >= G.at ? cardsOf(S, s.foe, s.k) : null }; }) }; }

const api = { RULES, ORDERS, KIN, newRun, step, strip, level, points, idle, pools, foesOfEvent, isFight, dealStretch, extra, cardsOf };
if (node) module.exports = api; else root.Gauntlet = api;
})(typeof self !== 'undefined' ? self : this);
