// Gravitas — the Gauntlet: the game without the map. Fight after fight, with things between them, and no decision about where to walk. Pure rules, no page.
// The rules are told in design/gauntlet/GAUNTLET.md. In short: a run is an endless chain of stretches. A stretch is set in one kind of place, has 8 or 9 steps,
// and ends with the fight against its lord. Its steps are dealt when it begins, and the player sees from then on which of them are fights. What the road brings between them shows only on getting there.
//
// This file is a driver over run.js and invents no new thing: every step is a fight or a sheet that run.js knows already. Whenever nothing is open (no sheet,
// no fight, nothing waiting), step(S) lays the next one. So whoever runs the game calls step(S) after every choice, and the rest is done by the calls of Run.
//   Gauntlet.newRun(seed, hero, { given })   a new run, with its first sheet laid
//   Gauntlet.step(S)                         goes on to the next sheet or the next fight, if nothing is open. Safe to call at any time
//   Gauntlet.strip(S)                        the stretch as the page shows it: its steps, where you are, its lord
//   Gauntlet.level(S)                        how strong enemies are, and why
// All of the mode is plain data in S.g, so a run can be saved at any moment:
//   S.g = { v, seed, n (the stretch, from 1), kind (of place), name (of the place), steps, at (the step you are at, -1: before the first), order (the kinds of its steps),
//           grade, places, names, lords { [enemy]: times met }, foes { [enemy]: times met }, events (ids used in this run), market (the services of the last market or keeper), road (what it brought last), said }
//   a step = { k: 'fight' | 'elite' | 'market' | 'stall' | 'doors' | 'event' | 'job' | 'camp' | 'rest' | 'hunt' | 'lord', s: 0 not laid, 1 laid, 2 its fight is begun, road: true (what it is stays hidden until you get there), and what it holds:
//             foe, term, called, spoils, way (how it lays out its cards: draft.js), alt { foe, term, spoils, way } (two ways on: the other enemy), up (levels more), twice (pays double), back (where you left this enemy),
//             stake (true, and once it is laid { hard, prize }), raised, other { foe, called } (the second of Two Lords), wounds · services, people (who keeps each of them: keepers.js, ON THE ROAD; null: a place with nobody of its own), mood · ids, local · night }
//   met { [person]: times met }, askers { [who hands out jobs]: { met, kept, lost } } · sick: stretches without Health for coin · scout: hidden steps are shown up to this stretch · told: lords whose way of fighting you were told
//   shape = which kind of stretch it is (SHAPES), special = the last one that was not a common one, way = the last special way of laying out cards · left [{ foe, spoils, from }]: enemies you passed by at two ways, who come back
//   waits { foe, called, n, from }: the lord you did not choose · raised: raised stakes won in a row · ready: the Guard the lord has made ready on a Night March, honed: a card was upgraded on it · piles, debt: see draft.js
//   extra = what is new in this stretch (EXTRAS), extras { [id]: how often it was dealt in this run }, g4: what x4e.js keeps · a step may carry `new`: the extra that stands on it (then nothing else is laid over it)
//   jobs = what you have promised: [{ id, until, pay, from, name, .. }] (see JOBS) · bought { upgrade, remove }: how many of each you have paid for · dry, bare: stretches without a seller, fights without a card
// What a stretch holds is drawn from the run's seed and the number of the stretch, never from the dice of the run (S.seed). Of what the player does, only two things change it: the enemy passed by at two ways
// and the lord not chosen come back. What depends on the character is decided when a step is laid: the wares of a market, the option behind a door, the hardship of a raised stake.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Fight = node ? require('./fight.js') : root.Fight, Run = node ? require('./run.js') : root.Run, Land = node ? require('./land.js') : root.Land, D = Run.D;
if (node) require('./draft.js');   // the cards a run without a map offers. In the page it is loaded before this file

// ==== EXPANSION 4F begin ====
// What lasts a whole run (x4f.js, loaded after this file) is hung in here. Each is a list of functions, asked in their order; without that file the lists are empty and nothing changes.
//   fresh(S, o) a run begins · watch(S) every step, before anything else · lord(S, n, shape) who holds the stretch in place of its own lord, or null · dealt(S) a stretch is dealt
//   first(S), gate(S) lay a sheet before the first fight, and after a lord before the next stretch: true if one was laid · before(S, s) lays a sheet before a fight is announced: true if one was laid
//   lay(S, M) every sheet of the mode as it is laid · again(S, s) a camp is over: true if it is laid once more · mend(S) a factor for what a beaten lord heals
//   terms(S, s), lvl(S, s) what they add to a fight · pays(G, s, P) changes the pay P · win(S, s, l) changes what a win gives · sheet(S, s, M) changes the sheet of a fight · meet(S, s) lays the sheet of a step 'meet' · strip(S, T) what the page shows beside the steps
const MORE = { fresh: [], watch: [], lord: [], dealt: [], first: [], gate: [], before: [], terms: [], lvl: [], pays: [], win: [], sheet: [], meet: [], strip: [], lay: [], again: [], mend: [], /* EXPANSION 6a */ tokens: [], turn: [], camp: [] };
// EXPANSION 6a (x6a.js): tokens(S, s) what is known of the place of a market or a keeper (sound, size, state): who stands there is chosen by it · turn(S, o) an option or an offer of the Journey, as it is here · camp(S) Health more that a rest in camp heals
// ==== EXPANSION 4F end ====

// ---- the numbers of the mode ----
const RULES = {
  growth: { per: 20, fight: 3, lord: 8 },               // points: a fight adds 3 and a lord 8, as on the map, but a level takes 20 of them and not 12, because the enemies' rounds grow too
  cards: { fight: [0, 0, 0, 1, 1, 1, 2], elite: [0, 0, 1, 1, 1, 2, 2], lord: [0, 0, 1, 1, 2, 2, 2], lighter: [0, 1, 2] },   // how many cards more the enemy plays each round, by stretch (the last number holds from there on), and how much less damage each of its attacks deals for 1 and for 2 more
  up: { fight: 0, elite: 1, lord: 1, hunt: 1 },         // levels above the others
  lordHeal: .25,                                        // after a lord: this part of maximum Health, and all Nerve
  camp: { heal: .3, nerve: 1 },
  trusted: 1.25,                                        // the coin of a job from somebody you have kept one for
  term: { fight: [0, 0, .25, .6], elite: [0, 0, 0, .35] },   // how often a condition lies on a fight, by the grade of the stretch (Land.TERM_ODDS)
  grade: n => n <= 2 ? 1 : n <= 4 ? 2 : 3,              // Quiet, Dangerous, Deadly: how good the pay is, which enemies and events may come
  prize: n => Math.min(3, 1 + Math.floor((n - 1) / 2)), // the prize of a fight, as on the map (Land.pays)
  lordStage: n => n < 2 ? 2 : n < 4 ? 3 : 4,            // the hardest lord that may wait at the end of a stretch
  // what comes between the fights: how often, against each other, and what a stretch without a trader or a service may be followed by
  road: { market: 2.4, stall: 2.8, doors: 3, event: 3, job: 2.6 }, dry: 2, sick: 2,   // sick: after this many stretches without anybody who sells Health for coin, the next has one
  person: 2.4,                                          // how much likelier a service is that is kept by a person, against the small places with nobody of their own
  // what a fight pays beside its coin, against each other. Two fights in a row may go without a card, a third may not (a stronger enemy may be the third, not the fourth)
  spoils: { fight: { cards: 4, coin: 2.4, gear: .95, lesson: .65, salve: 1.6 }, elite: { cards: 3.5, gear: 4, both: 1.2 } }, bare: 2,
  coin: { fight: .38, elite: .5, lord: .6, purse: 2 },  // the coin of a fight as a part of what the map pays, and how often that a purse holds
  salve: .25,                                           // the part of maximum Health that such a fight heals
  ways: { three: 5, sets: 2.4, piles: 1.6 },            // in which way a fight that pays cards lays them out (draft.js), against each other. The first fight of a run and the lords keep to 1 of 3
  shape: .5,                                            // how often a stretch has a shape of its own (SHAPES), and is not a common one
  hunt: { rounds: 3 },                                  // the lord who comes early: how long that lord stays. The Health lost there stays lost (fight.js, terms.wounds)
  rest: { heal: .2, guard: n => 5 + 3 * n },            // a short rest of the Night March: what it heals, and the Guard the lord begins with for each
  alt: [0, 0, 1, 1, 2],                                 // two ways on: how many of the ordinary fights of a stretch are a choice of two, by how many there are
  stake: .4,                                            // how often a fight that is no choice of two can be raised
  twice: { salve: .5, lesson: 2, cards: [4, 2], gear: [3, 2] },   // what an enemy pays who comes back: the part of maximum Health, the cards upgraded, and of how many cards or pieces of gear you may take how many. The coin is doubled
  trophy: { fight: .3, elite: .6 },
  market: { most: 4, stands: [.85, .6, .7] },           // how many offers at one stand, and how often the trader, the healer, and the one who works on your deck stand there
  mood: { cheap: [.2, .75], dear: [.32, 1.35] },        // how often prices are low or high, and what they are then
  dearer: 9,                                            // each upgrade and each removal you buy makes the next of its kind cost this much more, for the whole run
  price: n => Math.min(2, 1.1 + .2 * (n - 1)),          // the prices of a market: a fifth more with each stretch, at most double
};
// How likely an event of each rarity is. Flatter than on the map (5, 3, 1.5, .7, .25): a run here draws an event or two where a run there draws dozens, and a rare one would never come up
const BANDS = ['early', 'early', 'mid', 'late'], TIER_W = [4, 3.2, 2.6, 2.2, 1.4];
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
//   Step 1 is a fight, the last step is the lord, and the step before it is the camp. Between them stand 3 or 4 more fights (one of them E), and 2 or 3 R.
//   Never three fights in a row. Never two steps in a row without a fight, except that the camp may follow one. E not before step 3.
// What an R turns out to be (a market, one keeper by the road, doors, an event, a job) is drawn when the stretch is dealt, and the player sees it only on getting there.
const ORDERS = (() => { const out = [], fightish = c => c === 'F' || c === 'E';
  const go = (s, left) => { const last = s[s.length - 1], i = s.length; if (!Object.values(left).some(Boolean)) { out.push(s + 'CL'); return; }
    for (const c of 'FER') { if (!left[c] || (c === 'E' && i < 2)) continue; if (fightish(c) ? i >= 2 && fightish(last) && fightish(s[i - 2]) : !fightish(last)) continue; go(s + c, Object.assign({}, left, { [c]: left[c] - 1 })); } };
  go('F', { F: 2, E: 1, R: 2 }); go('F', { F: 3, E: 1, R: 2 }); go('F', { F: 2, E: 1, R: 3 }); return out; })();
const KIND = { F: 'fight', E: 'elite', R: 'road', C: 'camp', L: 'lord', H: 'hunt', N: 'rest', M: 'market', G: 'fight' };   // M, G: EXPANSION 4E (a market you see from the start, one of three enemies at a gate)
// A stretch can have a shape of its own. Its orders are written out, with two letters more: H the lord who comes early, N a short rest. `from`: the first stretch it may be. `bare`: nobody sells anything on it. `rich`: its stronger enemies pay both cards and gear. The first stretch of a run is always a common one, and no shape comes twice in a row.
const SHAPES = {
  plain: { name: 'The Common Road', orders: ORDERS },
  hunt: { w: 1.7, from: 2, name: 'The Hunt', rule: `The lord meets you early on the road and leaves after ${RULES.hunt.rounds} rounds. The Health the lord loses there stays lost until you meet again at the end.`, orders: ['FRHFEFCL', 'FRHFRECL', 'FHRFEFCL', 'RFHFREFCL'] },
  siege: { w: 1.8, from: 2, name: 'The Siege', rule: 'Fight after fight. You camp in the middle, and not on the night before the lord.', orders: ['RFFCEFL', 'FRFCEFL', 'FFRFCEL', 'RFFCFEL'] },
  night: { w: 2.8, from: 2, bare: true, name: 'The Night March', rule: 'There is no camp and nobody who sells. After each fight you may rest for a moment, and each time you do, the lord has more Guard at the start of the last fight.', orders: ['FNFNENFNL', 'FNFNFNENL'] },
  two: { w: 1.2, from: 2, name: 'Two Lords', rule: 'Two lords hold this land. You choose which of them you meet at the end. The other comes to you in a later stretch, 1 level higher.', orders: ORDERS },
  empty: { w: 1.6, from: 3, rich: true, name: 'The Empty Land', rule: 'Whoever is still here is strong. You meet stronger enemies only, and much road lies between them. Each of them pays both cards and gear.', orders: ['RERERECL', 'ERERERCL'] },
};

// ---- dealing a stretch ----
const depthW = (d, n) => n <= 2 ? { early: 2, any: 1 }[d] || 0 : n <= 4 ? { mid: 2, any: 1 }[d] || 0 : { late: 2, any: 1, mid: 1 }[d] || 0;
// The place: early places first, then those of the middle, then late ones, and those marked `any` at all times. Never the same place twice in a row, nor one of the
// last two where there is a choice. A place is chosen only if a lord waits there who was met no oftener than any other that fits: so none comes back before all have been met.
// EXPANSION 6a (added): a lord too strong for the early stretches whose only seat is an early place could never be met. That place comes up again late, for this lord alone
const only6 = (k, n) => n > 4 && !depthW(D.places[k].depth, n) ? pools(k, n).lord.filter(id => stage(id) > 3 && !Object.keys(D.places).some(q => depthW(D.places[q].depth, n) && pools(q, n).lord.includes(id))) : [];
function dealPlace(G, n, r, lords) { const fit = Object.keys(D.places).filter(k => (depthW(D.places[k].depth, n) || only6(k, n).length) && k !== G.places[G.places.length - 1]).map(k => ({ k, lords: depthW(D.places[k].depth, n) ? pools(k, n).lord : only6(k, n) })).filter(x => x.lords.length >= (lords || 1)); if (!fit.length) return null; const low = Math.min(...fit.flatMap(x => x.lords.map(id => G.lords[id] || 0)));
  let l = fit.filter(x => x.lords.some(id => (G.lords[id] || 0) === low)); const fresh = l.filter(x => !G.places.slice(-2).includes(x.k)); if (fresh.length) l = fresh; const x = weighted(r, l, x => depthW(D.places[x.k].depth, n) || 1);
  return { kind: x.k, lord: pick(r, x.lords.filter(id => (G.lords[id] || 0) === low)) }; }
// the enemies an event can lead to by name, so that none of them stands in the same stretch twice
const foesIn = fx => (fx || []).flatMap(e => e[0] === 'fight' ? [e[1]] : e[0] === 'chance' ? foesIn(e[2]).concat(foesIn(e[3])) : e[0] === 'test' ? foesIn(e[3]).concat(foesIn(e[4])) : e[0] === 'pick' ? e[1].flatMap(o => foesIn(o.fx)) : []);
const foesOfEvent = e => uniq(e.options.flatMap(o => foesIn(o.fx)));
// n events of one group ('door' or 'unknown') that fit the place and were not used in this run. Where too few fit, others of the group stand in for them.
function dealEvents(G, r, group, n, family, taken) { const band = BANDS[G.grade], out = [];
  const pool = wide => D.events.filter(e => !e.wants && (!e.kinds || (MORE.turn.length > 0 && e.kinds.includes(G.kind))) /* EXPANSION 4c, 6a: in the land it is made for */ && e.options && e.options.length && e.group === group && !G.events.includes(e.id) && !foesOfEvent(e).some(f => taken.includes(f))).map(e => { const fits = e.fits || ['any'], d = e.depth || 'any'; return { e, w: ((wide || d === 'any' || d === band || (band === 'late' && d === 'mid') ? fits.includes(family) ? 2 : fits.includes('any') ? 1 : wide ? 1 : 0 : 0)) * (TIER_W[e.tier || 0] || 1) }; }).filter(x => x.w);
  while (out.length < n) { let l = pool(false); if (!l.length) l = pool(true); if (!l.length) break; const e = weighted(r, l, x => x.w).e; out.push(e.id); G.events.push(e.id); taken.push(...foesOfEvent(e).filter(f => f !== 'local')); } return out; }
// The services behind a market: one that trades, one that heals, one that works on your deck, each there or not by its own odds, and never fewer than two. The place's own are likelier, then the common ones. None stood behind the last market.
const HEAL = ['healer', 'rest'], CRAFT = ['smith', 'trainer', 'shrine'], SORTED = [['trader'], HEAL, CRAFT];
// A service kept by a person (data/keepers.js) is dealt with that person: one met the fewest times in this run. `heal`: Health is to be had there for coin.
const kept = id => !!(D.keepers && D.road && D.keepers.KEPT[id]);
function dealService(G, r, services, sorts, heal) { const last = G.market || [], all = sorts.flatMap(s => Land.sorts[s]).filter(id => D.services[id] && (kept(id) || !heal) && (kept(id) || !last.includes(id))), own = sorts.flatMap(s => services[s] || []), common = sorts.map(s => Land.COMMON[s]).concat('tinker'); return weighted(r, all, id => (own.includes(id) ? 4 : common.includes(id) ? 2 : .8) * (kept(id) ? RULES.person : 1)); }
function dealSellers(S, s, r, services) { if (S.g.soldAt !== S.g.n) { S.g.soldAt = S.g.n; S.g.soldLast = S.g.market; } /* what the stretch before had: a fair deals anew */ const at6 = MORE.tokens.flatMap(f => f(S, s)) /* EXPANSION 6a */, G = S.g, heal = (G.sick || 0) >= RULES.sick || !!s.heal /* 4E */; let sorts;
  if (s.k === 'market') { const there = RULES.market.stands.map(p => r() < p || !!s.all /* 4E: every stand is there */); if (heal) there[1] = true; while (there.filter(Boolean).length < 2) there[Math.floor(r() * 3)] = true; sorts = SORTED.filter((x, i) => there[i]); }
  else sorts = [heal ? HEAL : SORTED[Math.floor(r() * 3)].concat(r() < .3 ? HEAL : [])];
  s.services = sorts.map(l => dealService(G, r, services, l, heal && l === HEAL)); G.market = s.services.slice(); G.late = (G.late || []).slice(-4); s.people = s.services.map((id, i) => kept(id) ? Run.roadDeal(S, id, r, { met: G.met || (G.met = {}), late: G.late, at: [G.kind].concat(s.k === 'stall' ? 'lone' : 'market-town', at6 /* EXPANSION 6a */), heal: heal && sorts[i] === HEAL }) : null); for (const p of s.people) if (p) G.late.push(p.id); }
const curesFor = (S, s) => s.services.some((id, i) => s.people[i] ? Run.roadOffers(s.people[i]).some(o => Run.plainOf(o) === 'heal') : (D.services[id].offers || []).some(o => Run.plainOf(o) === 'heal'));
const dealMood = r => { const x = r(), M = RULES.mood; return x < M.cheap[0] ? 'cheap' : x < M.cheap[0] + M.dear[0] ? 'dear' : null; };
// What the road brings next: nothing twice in a stretch, not what it brought last, and after two stretches without anybody who sells or mends, one that does
function dealRoad(G, r, had, last) { const sells = ['market', 'stall'], must = last && (G.dry >= RULES.dry || (G.sick || 0) >= RULES.sick) && !had.some(k => sells.includes(k)), l = Object.keys(RULES.road).filter(k => !had.includes(k) && k !== G.road && (!must || sells.includes(k))); return G.road = weighted(r, l.length ? l : sells, k => RULES.road[k]); }
// What a fight pays beside its coin
function dealSpoils(G, r, k, first) { const W = RULES.spoils[k], x = first || G.bare >= RULES.bare + (k === 'fight' ? 0 : 1) ? 'cards' : weighted(r, Object.keys(W), w => W[w]); G.bare = x === 'cards' || x === 'both' ? 0 : (G.bare || 0) + 1; return x; }
// ==== EXPANSION 4E begin: the one place that decides what is new in a stretch ====
// At most one new thing comes in a stretch: a shape, a rule, or a decision that takes the place of something else. All of them stand in one list, GAUNTLET_EXTRAS, in which any file may put its own:
//   { id, from: the first stretch it may come in, weight: how often against the others, fits(S, n): whether it can come now (ask only what is in S.g, so that a seed deals everybody the same),
//     takes: the kind of step it takes the place of ('fight', 'elite', 'market', 'stall', 'doors', 'event', 'job', 'camp', 'lord'), or null, deal(S, stretch): puts it there; false: it did not work out. It may change another step than the one it was given: then this one counts as taken,
//     shape: the stretch gets this shape of SHAPES, order: letters its order must hold }
//   stretch = { n, steps, step: the step it takes the place of (free of stake, second way and everything else, and marked step.new = id), dice }
// dealNew draws up to 4 of them, one after another; the first that works out is the one. What a run has met comes more seldom, nothing comes twice in a row, and now and then there is nothing new.
const EXTRAS = globalThis.GAUNTLET_EXTRAS = globalThis.GAUNTLET_EXTRAS || [];
for (const k of Object.keys(SHAPES)) if (SHAPES[k].w && !EXTRAS.some(x => x.id === k)) EXTRAS.push({ id: k, shape: k, from: SHAPES[k].from, weight: SHAPES[k].w, takes: null, fits: ({ g: G }) => !(SHAPES[k].bare && ((G.dry || 0) >= RULES.dry || (G.sick || 0) >= RULES.sick)) && !(k === 'two' && G.waits) });
// what other files lay over this one (x4e.js). Each is a list of functions: reset, dealt: before and after a stretch is dealt · begin(S): lays another sheet at the start of a stretch · before(S, s): lays something before a step · always(S): on every step(S)
//   terms(S, s), lvl(S, s, k), win(S, s): rules, levels, and pay more of a fight · pays(G, s, P): changes what it pays · price(S): times the prices · sheet, start, rest, camp, market (S, s, M): change a sheet · strip(S, T) · says(S): lines about the fight under way
const HOOK = { reset: [], dealt: [], begin: [], before: [], always: [], fight: [], terms: [], lvl: [], win: [], pays: [], price: [], sheet: [], start: [], rest: [], camp: [], market: [], strip: [], says: [] }, hook = (k, ...a) => HOOK[k].map(f => f(...a)).filter(x => x != null && x !== false);
RULES.extra = { first: 3, none: 2.2, again: 1.6 };
// `G.force` (the tests and the bots) names what every stretch but the first has: an id of the list, or 'plain'
function dealNew(S, n, only) { const G = S.g, r = dice(G.seed, 'new ' + n + (G.fork || '')), met = G.extras || (G.extras = {}), can = x => n >= (x.from || 1) && (!only || only(x)) && (!x.fits || x.fits(S, n));
  if (G.force) { const x = EXTRAS.find(x => x.id === G.force); return x && can(x) ? [x] : []; }
  const l = EXTRAS.filter(x => can(x) && x.id !== G.special), out = [], none = { weight: n > 1 ? RULES.extra.none : RULES.extra.first }; l.push(none);
  while (out.length < 4 && l.length) { const x = weighted(r, l, x => x.weight / (x === none ? 1 : 1 + RULES.extra.again * (met[x.id] || 0))); if (x === none) break; out.push(x); l.splice(l.indexOf(x), 1); } return out; }
// a step that can give way: of its kind, not laid yet, with nobody on it who came back, and not the first two fights of a run. One with a second way or a stake only where there is no other
const notYet = (G, k, i) => G.n > 1 || k === 'lord' || (i > 2 && (k !== 'fight' || G.steps.slice(0, i).filter(s => s.k === 'fight').length > 1));
function freeStep(G, k, r) { const l = G.steps.filter((s, i) => s.k === k && !s.s && !s.back && !s.gate && !s.new && notYet(G, k, i)), l1 = l.filter(s => !s.alt), l2 = l1.filter(s => !s.stake), from = l2.length ? l2 : l1.length ? l1 : l; return from.length ? pick(r, from) : null; }
function placeNew(S, list) { const G = S.g, r = dice(G.seed, 'place ' + G.n + (G.fork || '')); G.extra = null;
  for (const x of list) { if (x.shape && x.shape !== G.shape) continue; if (!x.shape && G.shape !== 'plain') continue; const step = x.takes ? freeStep(G, x.takes, r) : null; if (x.takes && !step) continue; const was = step && JSON.stringify(step); if (step) { step.new = x.id; if (x.takes !== 'lord') { delete step.alt; delete step.stake; } }
    const back = () => { if (step) { for (const k in step) delete step[k]; Object.assign(step, JSON.parse(was)); } }, seen = step && G.steps.map(s => JSON.stringify(s)); if (x.deal && x.deal(S, { n: G.n, steps: G.steps, step, dice: r }) === false) { back(); continue; }
    if (step && JSON.stringify(step) === seen[G.steps.indexOf(step)]) { const other = G.steps.filter((s, i) => s !== step && JSON.stringify(s) !== seen[i]); if (other.length && !other.some(s => s.new)) { back(); other[0].new = x.id; } }   // it looked for a step of its own
    G.extra = G.special = x.id; G.extras[x.id] = (G.extras[x.id] || 0) + 1; return x; } return null; }
// ==== EXPANSION 4E end ====
// in which way a fight lays out its cards: never the same special way twice in a row
function dealWay(G, r, spoils) { if (spoils !== 'cards') return null; const x = weighted(r, Object.keys(RULES.ways).filter(w => w === 'three' || (w !== G.way && G.n >= ((RULES.wayFrom || {})[w] || 1) /* 4E */)), w => RULES.ways[w]); G.way = x; return x === 'three' ? null : x; }
function dealStretch(S) { const G = S.g, n = ++G.n, r = dice(G.seed, 'stretch ' + n + (G.fork || '')); G.grade = RULES.grade(n); hook('reset', S); const fresh = dealNew(S, n, G.fork ? x => x.fork : null) /* 4E */; let shape = (fresh[0] && fresh[0].shape) || 'plain', at = shape === 'two' ? dealPlace(G, n, r, 2) : null; if (shape === 'two' && !at) shape = 'plain'; if (!at) at = dealPlace(G, n, r); const { kind } = at, P = D.places[kind], K = pools(kind, n); let lord = at.lord;
  G.shape = shape; const back = G.waits && shape !== 'two' && n >= G.waits.n + 2 ? G.waits : null; if (back) { lord = back.foe; G.waits = null; }   // a lord you did not choose comes in the place of the one who lives here
  const own4 = back || shape === 'two' ? null : MORE.lord.map(f => f(S, n, shape)).find(Boolean) || null; if (own4) lord = own4;   // EXPANSION 4F: the rival holds this stretch
  const taken = [lord].concat((G.left || []).map(x => x.foe)), other = shape === 'two' ? pick(r, least(K.lord.filter(id => id !== lord), G.lords)) : null; if (other) taken.push(other);
  G.kind = kind; G.places.push(kind); const names = (P.names || [P.name]).filter(x => !G.names.includes(x)); G.name = pick(r, names.length ? names : P.names || [P.name]); G.names.push(G.name);
  if (!back) for (const id of [lord, other]) if (id) G.lords[id] = (G.lords[id] || 0) + 1; const orders = SHAPES[shape].orders.filter(o => o !== G.order && (n > 1 || o.length === 8) && (!fresh[0] || !fresh[0].order || o.includes(fresh[0].order)) /* 4E */); G.order = pick(r, orders);
  const foe = (role, max) => { let l = K[role].filter(id => !taken.includes(id)); if (!l.length) l = uniq(K.fight.concat(K.elite)).filter(id => !taken.includes(id)); if (!l.length) l = Object.keys(Fight.FOES).filter(id => Fight.FOES[id].role === 'ordinary' && stands(id, G.grade) && !taken.includes(id)); const easy = l.filter(id => stage(id) <= max), id = pick(r, least(easy.length ? easy : l, G.foes)); taken.push(id); G.foes[id] = (G.foes[id] || 0) + 1; return id; };
  const terms = (D.terms || []).filter(t => !t.wants && (t.fits.includes('any') || t.fits.includes(K.family))), term = k => terms.length && r() < ((RULES.term[k] || [])[G.grade] || 0) ? pick(r, terms).id : null;
  G.steps = [...G.order].map((c, i) => { const k = KIND[c]; if (k === 'fight') return Object.assign({ k, s: 0, foe: foe('fight', n > 1 ? 4 : i < 2 ? 1 : 2), term: term(k) }, c === 'G' ? { gate: true } : null /* 4E */); if (k === 'elite') return { k, s: 0, foe: foe('elite', n > 1 ? 4 : 2), term: term(k) }; return { k, s: 0 }; });
  const calls = id => { const c = Fight.FOES[id].called || []; return c.length ? pick(r, c) : null; }, name = back ? back.called : calls(lord);
  const had = []; for (const s of G.steps) { if (s.k === 'lord' || s.k === 'hunt') Object.assign(s, { foe: lord, term: null, called: name }, back ? { up: 1, back: back.from } : null, s.k === 'lord' && other ? { other: { foe: other, called: calls(other) } } : null);
    if (s.k === 'market') { s.heal = G.steps.indexOf(s) > 3; dealSellers(S, s, r, K.services); s.mood = dealMood(r); had.push('market'); }   // 4E: a market that is known from the start
    if (s.k !== 'road') continue; const at = G.steps.indexOf(s), rest = G.steps.slice(at + 1).some(x => x.k === 'road'); s.k = dealRoad(G, r, had, !rest); s.road = true; had.push(s.k);
    if (s.k === 'market' || s.k === 'stall') { dealSellers(S, s, r, K.services); s.mood = dealMood(r); }
    if (s.k === 'doors' || s.k === 'event') { s.ids = s.k === 'doors' ? dealEvents(G, r, 'door', 3, K.family, taken) : dealEvents(G, r, 'unknown', 1, K.family, taken);
      const evs = s.ids.map(id => D.events.find(e => e.id === id)); if (evs.some(e => foesOfEvent(e).includes('local'))) s.local = foe('fight', n > 1 ? 4 : 2); } }
  // two ways on: some of the ordinary fights are a choice of two, never the first of the run
  { const l = G.steps.filter((s, i) => s.k === 'fight' && (n > 1 || i) && !s.gate /* 4E */), all = G.steps.filter(s => s.k === 'fight').length; for (let k = Math.min(l.length, RULES.alt[Math.min(all, RULES.alt.length - 1)]); k > 0; k--) { const s = l.splice(Math.floor(r() * l.length), 1)[0]; s.alt = { foe: foe('fight', n > 1 ? 4 : 2), term: term('fight') }; } }
  G.dry = had.some(k => k === 'market' || k === 'stall') ? 0 : (G.dry || 0) + 1; G.sick = G.steps.some(s => s.services && curesFor(S, s)) ? 0 : (G.sick || 0) + 1; let fights = 0;
  for (const s of G.steps) if (s.k === 'fight' || s.k === 'elite') { s.spoils = SHAPES[shape].rich ? 'both' : dealSpoils(G, r, s.k, n === 1 && s.k === 'fight' && fights++ < 2); if (s.spoils === 'both') G.bare = 0; s.way = n === 1 && fights === 1 && s.k === 'fight' ? null : dealWay(G, r, s.spoils);
    if (s.alt) { const W = RULES.spoils.fight; s.alt.spoils = weighted(r, Object.keys(W).filter(w => w !== s.spoils), w => W[w]); s.alt.way = dealWay(G, r, s.alt.spoils); } }   // the two of them never pay the same
  G.steps.forEach((s, i) => { if ((s.k === 'fight' || s.k === 'elite' || s.k === 'lord') && !s.alt && (n > 1 || i > 2) && r() < RULES.stake) s.stake = true; });
  { const all = Object.keys(NIGHTS), night = []; while (night.length < 2) { const x = weighted(r, all.filter(k => !night.includes(k)), k => NIGHTS[k].w); night.push(x); } const camp = G.steps.find(s => s.k === 'camp'); if (camp) camp.night = night; }
  G.at = -1; G.ready = 0; G.honed = false; placeNew(S, fresh); hook('dealt', S, r) /* 4E */; comeBack(S); for (const f of MORE.dealt) f(S); /* EXPANSION 4F */ return G; }
// The enemy you passed by at two ways comes in the place of an ordinary fight two steps on or later, or in the next stretch (always there, if it was in the first): 1 level higher, and pays double. Nobody has seen yet who would have stood there.
function comeBack(S) { const G = S.g; G.left = (G.left || []).filter(x => { const s = (G.n > 1 || G.at < 0) && G.steps.find((s, i) => i >= G.at + 2 && s.k === 'fight' && !s.s && !s.alt && !s.back && !s.r4 /* EXPANSION 4F */ && !s.new && !s.gate && !s.quiet && !s.sure && s.spoils !== 'gift' /* 4E */); if (!s) return true;
  if (G.foes[s.foe]) G.foes[s.foe]--; Object.assign(s, { foe: x.foe, spoils: x.spoils, term: null, way: null, up: 1, twice: true, back: x.from }); delete s.stake; return false; }); }

// ---- a run ----
// Run.newRun sets out on the map when it was handed one (Run.use). This run does not: the map is put aside for the moment the character is made.
function newRun(seed, hero, o) { const w = D.world; let S; D.world = null; try { S = Run.newRun(seed, hero, { given: o && o.given, item: o && o.item /* THE PAIRS */ }); } finally { D.world = w; }
  S.phase = 'gauntlet'; S.lvl = 0; S.g = { v: 1, seed: seed | 0, n: 0, kind: null, name: '', steps: [], at: -1, order: '', grade: 1, places: [], names: [], lords: {}, foes: {}, events: [], market: null, road: null, said: null, dry: 0, bare: 0, jobs: [], bought: { upgrade: 0, remove: 0 }, met: {}, askers: {}, sick: 0, shape: 'plain', special: null, way: null, left: [], waits: null, raised: 0, ready: 0, honed: false, piles: null, debt: 0 }; if (o && o.force) S.g.force = o.force; for (const f of MORE.fresh) f(S, o || {});   // EXPANSION 4F: the last call
  step(S); return S; }

// Enemies grow with the fights behind you, as on the map. A yielded fight adds its points too: else the way to a weak lord would be to yield to everybody before him.
const points = S => (S.stats.fights - S.stats.bosses) * RULES.growth.fight + S.stats.bosses * RULES.growth.lord;
const grown = S => Math.floor(points(S) / RULES.growth.per);
function level(S) { const p = points(S), n = grown(S), per = RULES.growth.per; return { n, points: p, left: per - p % per, text: n ? `All enemies are ${plural(n, 'level')} stronger than at the start.` : 'Enemies are as strong as at the start.',
  rule: `Every fight adds ${RULES.growth.fight} points, and a beaten lord ${RULES.growth.lord}. ${per} points raise all enemies by 1 level. ${per - p % per} more are needed for the next level.\nA stronger enemy is ${plural(RULES.up.elite, 'level')} above the others, and a lord ${RULES.up.lord}.\n${lateText(S)}` }; }
// what the later stretches add beside the level (fight.js, RULES.late)
function lateText(S) { const L = Fight.lateOf(S), pc = x => Math.round(100 * x); return L.n ? `From stretch ${Fight.RULES.late.from} on, enemies also hold out longer. In this stretch they have **${pc(L.health - 1)}%** more Health, and those that can break do so at a Health **${pc(1 - L.breaks)}%** lower.` : `From stretch ${Fight.RULES.late.from} on, enemies also have more Health, and break later.`; }
const roleOf = k => k === 'lord' || k === 'hunt' ? 'lord' : k === 'elite' ? 'elite' : 'fight';
// How many cards more the enemy plays each round in this stretch, and the terms that make it so (fight.js, terms.pace): they come from the plan of the enemy (its `more`). `job` is a job of yours that asks for a harder fight, `hard` a hardship you took on.
const never = n => Math.max(0, n);   // 4E: no level below 0
function extra(S, foe, k, job, hard) { const l = RULES.cards[roleOf(k)], n = l[Math.min(l.length, S.g.n) - 1], j = ((job && job.pace) || 0) + ((hard && hard.pace) || 0), by = RULES.cards.lighter; return n + j ? { pace: n + j, extraHit: -by[Math.min(n, by.length - 1)] } : null; }
// those terms, and what a condition or an event already says about the same fight: the numbers for damage add up
const withTerms = (x, t) => x ? Object.assign({}, t, x, { extraHit: x.extraHit + ((t || {}).extraHit || 0) }) : null;
// All the rules of a fight together. Numbers that say how much more there is add up, of two limits on the cards you may play the lower holds, and in all else the later one does.
const SUMS = ['extraHit', 'pace', 'foeGuard', 'extraBody', 'fear', 'hex', 'guard', /* 4E */ 'openDraw', 'drawMore', 'woundPart', 'allyHits', 'firstHit', 'foeFirst', /* EXPANSION 6b */ 'edge'], LISTS = ['lessAt', 'light', 'startHand', 'deck'], joined = l => { let out = null; for (const t of l) if (t) { out = out || {}; for (const k in t) out[k] = out[k] == null ? t[k] : SUMS.includes(k) ? out[k] + t[k] : LISTS.includes(k) ? out[k].concat(t[k]) : k === 'opens' ? [out[k][0] + t[k][0], out[k][1] + t[k][1]] : k === 'maxPlays' ? Math.min(out[k], t[k]) : t[k]; } return out; };
const condition = s => (s.term && (D.terms || []).find(t => t.id === s.term)) || null, hardOf = s => s.raised && s.stake ? s.stake.hard : null;
const termsOf = (S, s) => joined([(condition(s) || {}).terms, extra(S, s.foe, s.k, jobNow(S, s.k), hardOf(s))].concat(jobsFor(S, s.k).map(J => J.terms), (hardOf(s) || {}).terms, s.k === 'hunt' ? { leaveAfter: RULES.hunt.rounds, noBreak: true } : null, s.k === 'lord' && s.wounds ? { wounds: s.wounds } : null, s.k === 'lord' && S.g.ready ? { foeGuard: S.g.ready } : null, hook('terms', S, s) /* 4E */, MORE.terms.map(f => f(S, s)) /* EXPANSION 4F */));
const lvlOf = (S, k, s) => { const J = jobNow(S, k); return never(grown(S) + RULES.up[k] + (J && J.lvl || 0) + (s && s.up || 0) + (s && hardOf(s) && hardOf(s).lvl || 0) + (s ? hook('lvl', S, s, k).reduce((a, b) => a + b, 0) + MORE.lvl.reduce((t, f) => t + (f(S, s) || 0), 0) : 0) /* 4E, EXPANSION 4F */); };
// how many cards the enemy lays down in a round: [the fewest, the most]
const cardsOf = (S, foe, k, s) => { const x = extra(S, foe, k, jobNow(S, k), s && hardOf(s)); return Fight.cardsAt(foe, lvlOf(S, k, s), x ? x.pace : 0); }, cardsText = ([a, b]) => a === b ? plural(b, 'card') : `${a} to ${b} cards`;
const paysPlain = (G, k, s, lvl) => { const role = roleOf(k), P = Land.pays(role, RULES.prize(G.n), G.grade), c = RULES.coin, x = s && s.spoils, two = s && s.twice ? RULES.twice : null, by = c[role] * (x === 'coin' ? c.purse : 1) * (two ? 2 : 1); P.coin = [Math.round((P.coin[0] + P.coin[1] * lvl) * by), 0]; if (role === 'lord' || !x) { hook('pays', G, s, P); return P; } P.trophy = RULES.trophy[k];
  if (x !== 'cards' && x !== 'both') P.cards = null; else if (two) Object.assign(P.cards, { n: two.cards[0], take: two.cards[1] }); else if (s.way) P.way = s.way;
  P.gear = x === 'gear' || x === 'both' ? P.gear || { n: 2, tier: G.grade > 2 ? [1, 2] : [0, G.grade] } : null; if (two && P.gear) Object.assign(P.gear, { n: two.gear[0], take: two.gear[1] }); hook('pays', G, s, P) /* 4E */; return P; };
const paysOf = (G, k, s, lvl) => { const P = paysPlain(G, k, s, lvl); if (s) for (const f of MORE.pays) f(G, s, P, lvl); return P; };   // EXPANSION 4F
// what else a win gives, as effects: a lesson, or a salve
const winOf = (S, s) => { const more = hook('win', S, s).flat() /* 4E */, l = winPlain(S, s); return MORE.win.reduce((l, f) => f(S, s, l), more.length ? (l || []).concat(more) : l) /* EXPANSION 4F */; };
const winPlain = (S, s) => s.spoils === 'lesson' ? [['upgrade', { n: s.twice ? RULES.twice.lesson : 1, random: true }]] : s.spoils === 'salve' ? [['heal', Math.ceil(S.me.max * (s.twice ? RULES.twice.salve : RULES.salve))]] : null;
const isFight = s => !!s && ['fight', 'elite', 'lord', 'hunt'].includes(s.k);

// ---- the sheets the mode lays: the start of a stretch, a fight announced, the camp. All are events of run.js; `g` tells the page which of them it is ----
const LINES = { fight: 'Somebody stands in your way.', elite: 'This one has done it before, and is still here.', lord: 'You have known since you came here how it would end.', hunt: 'Nobody told you it would be today.' };
const opt = (label, fx, hint, more) => Object.assign({ label, hint: hint || null, fx }, more), nameOf = s => s.called || Fight.FOES[s.foe].name;
function startSheet(S) { const G = S.g, P = D.places[G.kind], L = G.steps[G.steps.length - 1], own = G.shape && G.shape !== 'plain' ? SHAPES[G.shape] : null, lords = L.other ? [{ foe: L.foe, called: L.called }, L.other].map(x => ({ foe: x.foe, name: nameOf(x), lvl: lvlOf(S, 'lord', L) })) : null;
  return { kind: 'event', g: 'start', from: `Stretch ${G.n} · ${P.name}`, title: G.name, text: P.line || '', who: null, lord: L.foe, shape: own ? { id: G.shape, name: own.name, rule: own.rule } : null, lords, back: L.back || null, options: lords ? lords.map((x, i) => opt(`Meet ${x.name}`, [['lord', i]])) : [opt('Set out', [], `${nameOf(L)} waits at the end`)] }; }
const startOf = S => { const M = startSheet(S); hook('start', S, S.g.steps[S.g.steps.length - 1], M); return M; };   // 4E
const FROM = { fight: () => 'A fight', elite: () => 'A stronger enemy', lord: S => `The lord of ${S.g.name}`, hunt: S => `The lord of ${S.g.name} comes early` };
function fightSheet(S, s) { const E = Fight.FOES[s.foe], T = condition(s), lvl = lvlOf(S, s.k, s), met = !!(S.met || {})[s.foe] || (S.g.told || []).includes(s.foe), notes = [], add = (k, t) => notes.push({ k, t });
  if (s.k === 'hunt') add('The Hunt', `The lord leaves after **${RULES.hunt.rounds}** rounds. The Health the lord loses in them stays lost until you meet again at the end. A lord who falls before that is beaten, and this stretch is over.`); if (s.k === 'lord' && s.wounds) add('From the hunt', `The lord still has the wounds you dealt, and starts the fight with **${s.wounds}** less Health.`);
  if (s.k === 'lord' && S.g.ready) add('While you rested', `The lord starts the fight with **${S.g.ready}** more Guard.`); if (s.back) add(s.k === 'lord' ? 'The lord you did not choose' : 'You passed this enemy by', `This enemy is 1 level higher than the others${s.k === 'lord' ? ' at the end of a stretch' : ', and pays twice as much'}.`);
  const M = { kind: 'event', g: 'fight', role: s.k, from: FROM[s.k](S), title: nameOf(s), text: met ? E.habit || '' : '', flavour: E.line || LINES[s.k], who: E.fig || null, foe: s.foe, lvl, term: T ? T.id : null, notes, pays: paysOf(S.g, s.k, s, lvl), win: winOf(S, s), jobs: jobsFor(S, s.k).map(jobWords), options: [opt('Fight', [], T ? T.rule : null)] };
  for (const f of MORE.sheet) f(S, s, M);   // EXPANSION 4F
  if (s.stake) { const { hard, prize } = s.stake; M.stake = { row: S.g.raised || 0, hard: hard.text, prize: prize.text }; M.options = [opt('Fight as it is', []), opt('Raise, and fight', [['raise']], `${hard.text}\n**If you win:** ${prize.text}`)]; } hook('sheet', S, s, M) /* 4E */; return M; }
// two ways on: both enemies on one sheet. The one you do not fight comes back
function waysSheet(S, s) { const ways = [{}, s.alt].map(x => { const M = fightSheet(S, Object.assign({}, s, x, { stake: null })); return { foe: M.foe, title: M.title, from: M.from, text: M.text, flavour: M.flavour, lvl: M.lvl, term: M.term, pays: M.pays, win: M.win }; });
  const both = { kind: 'event', g: 'ways', from: 'A fight', title: 'Two ways on', text: 'You fight one of them now. The other comes back later on this road. It is then 1 level higher, and pays twice as much.', who: null, ways, jobs: jobsFor(S, s.k).map(jobWords), options: ways.map((M, i) => opt(`Fight ${M.title}`, [['way', i]])) }; hook('sheet', S, s, both) /* 4E */; return both; }
Run.ALSO.fx.way = (S, [, i]) => { const G = S.g, s = G && G.steps[G.at]; if (!s || !s.alt) return; const a = { foe: s.foe, term: s.term, spoils: s.spoils, way: s.way }, b = s.alt, gone = i ? a : b; if (i) Object.assign(s, b); delete s.alt; G.left.push({ foe: gone.foe, spoils: gone.spoils, from: G.name }); comeBack(S); };
// two lords: the one you choose stands at the end, the other waits for a later stretch
Run.ALSO.fx.lord = (S, [, i]) => { const G = S.g, L = G && G.steps[G.steps.length - 1]; if (!L || !L.other) return; const a = { foe: L.foe, called: L.called }, b = L.other, gone = i ? a : b; if (i) Object.assign(L, b); delete L.other; G.waits = { foe: gone.foe, called: gone.called, n: G.n, from: G.name }; };

// ---- raising the stake: before some fights you may take on a hardship for a named prize. In a row the prizes get better, and a fight you do not raise begins the row anew ----
// A hardship: `feels` says whether this deck would mind it. Those it would mind come three times as often. `no` leaves one out. make: what it does (terms, lvl, pace: of the fight · thirst, dread: beside it), and its words.
const facts = S => { const l = S.me.deck.map(c => Fight.def(c)), of = f => l.filter(f).length / (l.length || 1); return { n: l.length, cheap: of(K => K.cost != null && K.cost <= 1), free: l.filter(K => K.cost === 0).length, guards: of(K => K.type === 'guard'), attacks: of(K => K.type === 'attack'), body: S.me.body / S.me.max }; };
const HARDS = {
  hand: { w: .7, feels: f => f.cheap > .7, no: (S, s, T) => !!T.maxPlays, make: (S, s, T) => { const n = (T.hand || Fight.RULES.hand) - 1; return { terms: { hand: n }, text: `You draw **${n}** cards each round of this fight, 1 less than you would.` }; } },
  plays: { w: .8, feels: f => f.free > 3, no: (S, s, T) => !!T.maxPlays || !!T.hand, make: () => ({ terms: { maxPlays: 4 }, text: 'You may play no more than **4** cards each round of this fight.' }) },
  thirst: { w: 1, feels: f => f.body < .75, no: (S, s) => s.k === 'lord' || s.spoils === 'salve' || !!S.carry.noHeal, make: () => ({ thirst: true, text: 'After this fight you cannot be healed until you have won another.' }) },
  guard: { w: 1, feels: f => f.cheap > .6 && f.attacks > .4, make: S => { const n = 4 + 4 * S.g.grade + S.g.n; return { terms: { foeGuard: n }, text: `The enemy starts the fight with **${n}** more Guard.` }; } },
  body: { w: 1, feels: f => f.attacks < .4, make: (S, s) => { const E = Fight.FOES[s.foe], n = Math.max(4, Math.round(.15 * (E.body[0] + E.body[1] * lvlOf(S, s.k, s)))); return { terms: { extraBody: n }, text: `The enemy has **${n}** more Health.` }; } },
  level: { w: 1, feels: () => false, make: () => ({ lvl: 1, text: 'The enemy is 1 level higher.' }) },
  crowd: { w: .5, feels: f => f.guards < .3, no: S => !!(jobNow(S, 'fight') || {}).pace, make: () => ({ pace: 1, text: 'The enemy plays 1 more card each round.' }) },
  dread: { w: .8, feels: f => f.n < 15, no: S => !!S.carry.noDread, make: () => ({ dread: true, text: 'A **Dread** is in your deck for this fight.' }) } };
// The prizes, by how many stakes you have won in a row before: the first, the second, the third, and from the fourth on. `no` leaves one out where the fight pays that already, or where it would be nothing
const cardsAlready = s => s.k === 'lord' || s.spoils === 'cards' || s.spoils === 'both', gearAlready = s => s.k === 'lord' || s.spoils === 'gear' || s.spoils === 'both', PRIZE = 'The prize for the raised stake';
const PRIZES = [
  { coin: { w: .8, make: S => { const n = 8 + 4 * S.g.grade; return { fx: [['coin', n]], text: `**${n}** coin.` }; } }, heal: { w: 1, no: (S, s, H) => !!H.thirst || S.me.body > S.me.max * .85, make: S => { const n = Math.ceil(S.me.max * .25); return { fx: [['heal', n]], text: `You heal **${n}** Health.` }; } }, max: { w: 1, make: () => ({ fx: [['max', 2]], text: 'Your maximum Health and your Health rise by **2**.' }) }, lesson: { w: .8, no: S => !S.me.deck.some(c => Run.upgradable(c)), make: () => ({ fx: [['upgrade', { n: 1, random: true }]], text: '1 of your cards is upgraded, by chance.' }) }, nerve: { w: .5, make: () => ({ fx: [['nerve', 2]], text: 'You regain **2** Nerve.' }) } },
  { max: { w: .8, make: () => ({ fx: [['max', 3]], text: 'Your maximum Health and your Health rise by **3**.' }) }, purse: { w: .6, make: S => { const n = 13 + 6 * S.g.grade; return { fx: [['coin', n]], text: `**${n}** coin.` }; } }, remove: { w: .8, make: () => ({ fx: [['remove', { n: 1, burden: true }]], text: 'You remove a card or a **Burden** of your choice from your deck.' }) }, upgrade: { w: .8, no: S => !S.me.deck.some(c => Run.upgradable(c)), make: () => ({ fx: [['upgrade', { n: 1 }]], text: 'You upgrade a card of your choice.' }) } },
  { remove: { w: 1, make: () => ({ fx: [['remove', { n: 1, burden: true }]], text: 'You remove a card or a **Burden** of your choice from your deck.' }) }, upgrade: { w: 1, no: S => !S.me.deck.some(c => Run.upgradable(c)), make: () => ({ fx: [['upgrade', { n: 1 }]], text: 'You upgrade a card of your choice.' }) }, card: { w: 1.2, no: (S, s) => cardsAlready(s), make: () => ({ fx: [['cards', { n: 3, tier: [1, 3], lift: 1, title: PRIZE }]], text: 'You choose 1 of 3 cards, Uncommon or better.' }) } },
  { gear: { w: 1.2, no: (S, s) => gearAlready(s), make: () => ({ fx: [['gears', { n: 2, tier: [1, 3], title: PRIZE }]], text: 'You choose 1 of 2 pieces of gear, Uncommon or better.' }) }, rare: { w: 1.2, no: (S, s) => cardsAlready(s), make: () => ({ fx: [['cards', { n: 3, tier: [2, 3], title: PRIZE }]], text: 'You choose 1 of 3 cards, Rare or better.' }) }, max: { w: .8, make: () => ({ fx: [['max', 4]], text: 'Your maximum Health and your Health rise by **4**.' }) }, both: { w: .8, make: () => ({ fx: [['remove', { n: 1, burden: true }], ['upgrade', { n: 1 }]], text: 'You remove a card or a **Burden** of your choice from your deck, and upgrade another.' }) } }];
function makeStake(S, s) { const G = S.g, r = dice(G.seed, `stake ${G.n} ${G.at}`), T = termsOf(S, s) || {}, f = facts(S), hards = Object.keys(HARDS).filter(k => !(HARDS[k].no && HARDS[k].no(S, s, T))), h = weighted(r, hards, k => HARDS[k].w * (HARDS[k].feels(f) ? 3 : 1)), hard = Object.assign({ id: h }, HARDS[h].make(S, s, T));
  const l = PRIZES[Math.min(PRIZES.length - 1, G.raised || 0)], p = weighted(r, Object.keys(l).filter(k => !(l[k].no && l[k].no(S, s, hard))), k => l[k].w); return { hard, prize: Object.assign({ id: p }, l[p].make(S)) }; }
Run.ALSO.fx.raise = S => { const G = S.g, s = G && G.steps[G.at]; if (!s || !s.stake || !s.stake.hard) return; s.raised = true; if (s.stake.hard.dread) Run.apply(S, [['burden', 'dread', 1, 'You raised the stake of this fight.']], []); };
// when such a fight is over, and when the lord who came early has gone
Run.ALSO.after.push((S, F, how, c, out) => { const G = S.g, s = G && G.steps[G.at]; if (!isFight(s) || s.s !== 2) return; const won = how === 'slain' || how === 'broke';
  if (s.k === 'hunt') { if (won) s.fell = true; else { const n = Math.max(0, F.foe.max - Math.max(0, F.foe.body)), L = G.steps[G.steps.length - 1]; L.wounds = n; out.push({ say: n ? `The lord has lost ${n} Health, and starts the fight at the end with as much less.` : 'The lord leaves without a wound.' }); } }
  if (!s.stake) return; if (!s.raised) { G.raised = 0; return; } if (!won) { G.raised = 0; return; } G.raised = (G.raised || 0) + 1; out.push({ say: 'You raised the stake, and won.' }); const mine = []; Run.apply(S, s.stake.prize.fx, mine); for (const x of mine) { const y = x.k === 'coin' && out.find(z => z.k === 'coin' && z.n > 0); if (y) y.n += x.n; else out.push(x); } if (s.stake.hard.thirst) S.carry.noHeal = true; });

// ---- a short rest, on a Night March ----
// Whatever you do in it, the lord has more Guard at the start of the last fight. A card can be upgraded once on such a march.
const REST = 'A moment’s rest', restGuard = G => RULES.rest.guard(G.n);
function restSheet(S) { const G = S.g, m = S.me, n = Math.min(Math.max(0, m.max - m.body), Math.ceil(m.max * RULES.rest.heal)), g = restGuard(G);
  return { kind: 'event', g: 'rest', signs: ['camp', 'upgrade', 'start'], from: 'The Night March', title: REST, text: `If you stop here, the lord starts the last fight with **${g}** more Guard.${G.ready ? ` It is **${G.ready}** already.` : ''}`, who: null, options: [
    opt('Rest', n > 0 ? [['heal', n], ['ready', g]] : [], null, S.carry.noHeal ? { off: 'You cannot be healed until you have won your next fight.' } : n > 0 ? null : { off: 'Your Health is full.' }),
    opt('Hone', [['ready', g], ['upgrade', { n: 1 }]], null, G.honed ? { off: 'You have done this once in this stretch.' /* 4E: said of two kinds of stretch now */ } : off(Run.idle(S, [['upgrade', { n: 1 }]]))), opt('March on', [], 'The lord gains nothing')] }; }
Run.ALSO.fx.ready = (S, [, n]) => { const G = S.g, s = G && G.steps[G.at]; if (s) s.ready = n; };

// ---- jobs: somebody on the road asks for something, and pays for it if the next fight, or the one with the lord, goes the way it was asked ----
// `asks` is the rule in words. `until`: 'next' (your next fight of the stretch) or 'lord'. `ok` says after that fight whether it was kept (it is lost with any fight that is not won). `worth`: how hard it is, which the coin and the cards follow.
// `now` is what taking it does at once, `first` what comes with its pay, `terms` rules of the fight it is about. lvl and pace make that enemy harder. `fits` leaves a job out where it makes no sense for the enemy that comes.
// `own`: it pays in its own way (a stake, a loan). Every other job is paid by whoever asked for it, in that person's way (data/road.js, ASKERS; PAYS below).
// `bare`: it can also be a promise, asked by a keeper in place of coin: nothing is paid for it, and Guilt is added to your deck if it is lost (makeWord).
const less = (S, F, how, J) => J.body - S.me.body <= J.n;
const JOBS = {
  quick: { w: 2, worth: 1, bare: true, name: 'A Matter of Time', until: 'next', n: g => 3 + g, asks: J => `Win your next fight within ${J.n} rounds.`, ok: (S, F, how, J) => F.round <= J.n },
  hold: { w: 2, worth: 1, bare: true, name: 'Keep Them Busy', until: 'next', n: g => 4 + g, asks: J => `Win your next fight, but not before round ${J.n}.`, ok: (S, F, how, J) => F.round >= J.n },
  whole: { w: 2, worth: 1.1, bare: true, name: 'Come Back Whole', until: 'next', n: g => 5 + g, asks: J => `End your next fight with no more than ${J.n} Health less than you began it with.`, ok: less },
  stake: { w: 1.5, worth: 1.3, own: true, name: 'A Bet on Yourself', until: 'next', n: g => 7 + g, stake: g => 10 + 5 * g, asks: J => `You stake ${J.stake} coin now. End your next fight with no more than ${J.n} Health less than you began it with.`, ok: less, coin: g => Math.round(2.6 * (10 + 5 * g)) },
  slay: { w: 1.5, worth: 1, bare: true, name: 'Nobody Walks Away', until: 'next', fits: E => E.breakAt > 0, asks: J => `Slay your next enemy. If the enemy gets away or you let it go, the ${J.word ? 'promise is broken' : 'job is lost'}.`, ok: (S, F, how) => how === 'slain' },
  spare: { w: 1.5, worth: 1.3, bare: true, name: 'Alive, If You Can', until: 'next', fits: E => E.breakAt > 0, asks: () => 'Win your next fight without slaying the enemy: it must break, and then get away or be let go.', ok: (S, F, how) => how === 'broke' },
  bound: { w: 1.5, worth: 1.4, name: 'One Hand Behind You', until: 'next', terms: { maxPlays: 3 }, asks: () => 'Win your next fight. You may play no more than 3 cards a round in it.', ok: () => true },
  penance: { w: 1.5, worth: 1.3, name: 'Fight as a Penitent', until: 'next', terms: { penance: 2, penanceOnce: true }, asks: () => 'Win your next fight. In it, the first attack card you play each round costs you 2 Health.', ok: () => true },
  harder: { w: 1.5, worth: 1.4, name: 'The Worse of the Two', until: 'next', lvl: 2, asks: () => 'Your next enemy is 2 levels higher. Win that fight.', ok: () => true },
  crowd: { w: 1.5, worth: 1.4, name: 'They Bring Friends', until: 'next', pace: 1, asks: () => 'Your next enemy plays 1 more card each round. Win that fight.', ok: () => true },
  box: { w: 1.5, worth: 1.6, name: 'A Sealed Box', until: 'lord', now: [['burden', 'doubt', 1]], first: [['mend', 'doubt', 1]], also: 'The Doubt is taken from your deck.', asks: () => 'Carry a sealed box until the lord of this stretch is beaten. For as long, a **Doubt** is in your deck.', ok: () => true },
  loan: { w: 1.2, worth: 1, own: true, name: 'Money Now', until: 'lord', coinNow: g => 18 + 10 * g, asks: J => `You get ${J.now} coin now. When the lord of this stretch is beaten, you pay back ${J.back}. If you have less, you lose all your coin and a **Debt** is added to your deck.`, ok: () => true, gives: () => null },
  lord: { w: 1.5, worth: 1.5, name: 'His Head by Nightfall', until: 'lord', n: g => 6 + g, asks: J => `Beat the lord of this stretch within ${J.n} rounds.`, ok: (S, F, how, J) => F.round <= J.n } };
// What is paid for a job. g: the grade of the stretch it was taken in
const PAID = 'What the job pays', PAYS = {
  coin: { gives: J => `${J.coin} coin.`, fx: J => [['coin', J.coin]] },
  card: { gives: () => 'You choose 1 of 3 cards, Uncommon or better.', fx: (J, g) => [['cards', { n: 3, tier: [1, Math.min(3, g + 1)], lift: JOBS[J.id].worth > 1.3 ? 1 : 0, title: PAID }]] },
  gear: { gives: (J, g) => `You choose 1 of 2 pieces of gear${g > 1 ? ', Uncommon or better' : ''}.`, fx: (J, g) => [['gears', { n: 2, tier: [g > 1 ? 1 : 0, Math.min(3, g + 1)], title: PAID }]] },
  upgrade: { gives: () => 'You upgrade a card of your choice.', fx: () => [['upgrade', { n: 1 }]] },
  remove: { gives: () => 'You remove a card or a **Burden** of your choice from your deck.', fx: () => [['remove', { n: 1, burden: true }]] },
  heal: { gives: () => 'You regain half of your maximum Health, and 1 Nerve.', fx: (J, g, S) => [['heal', Math.ceil(S.me.max / 2)], ['nerve', 1]] },
  max: { gives: () => 'Your maximum Health and your Health rise by 3.', fx: () => [['max', 3]] } };
const askerOf = id => ((D.road || {}).ASKERS || []).find(a => a.id === id) || null, dealt = (G, id) => (G.askers || (G.askers = {}))[id] || (G.askers[id] = { met: 0, kept: 0, lost: 0 });
// a job: its numbers, who asks for it (`a`, null: nobody in particular) and what it pays (`pay`)
function makeJob(S, id, a, pay) { const J = JOBS[id], G = S.g, g = G.grade, o = { id, until: J.until, g }; if (J.n) o.n = J.n(g); if (J.stake) o.stake = J.stake(g); if (J.lvl) o.lvl = J.lvl; if (J.pace) o.pace = J.pace; if (J.terms) o.terms = Object.assign({}, J.terms);
  if (J.coinNow) { o.now = J.coinNow(g); o.back = Math.round(o.now * 1.4); } o.pay = J.own ? 'coin' : pay || 'coin'; if (o.pay === 'coin' && !J.coinNow) o.coin = J.coin ? J.coin(g) : Math.round((10 + 7 * g) * J.worth * (a && dealt(G, a.id).kept ? RULES.trusted : 1)); if (a) { o.from = a.id; o.name = Run.personOf(S, a.id, a.sex) + ' the ' + a.title; } return o; }
const jobWords = J => { const K = JOBS[J.id], P = J.pay && PAYS[J.pay]; return { name: J.word ? 'A Promise' : K.name, who: J.name || null, asks: K.asks(J), lost: J.word ? '**Guilt** is added to your deck.' : null, gives: J.word ? null : K.gives ? K.gives(J) : [P ? P.gives(J, J.g) : `${J.coin} coin.`, K.also].filter(Boolean).join(' ') }; };
// the lord who comes early on a Hunt is not your next fight: only a job about the lord counts there
const jobsFor = (S, k) => (S.g.jobs || []).filter(J => J.until === 'next' ? k !== 'hunt' : k === 'lord' || k === 'hunt'), jobNow = (S, k) => k === 'hunt' ? null : (S.g.jobs || []).find(J => J.lvl || J.pace) || null;
// which jobs make sense now: not one you carry already, nothing the next enemy cannot do, and no second one that makes the next fight harder
function jobsNow(S) { const G = S.g, next = G.steps.slice(G.at + 1).find(s => isFight(s) && s.k !== 'hunt'), Es = next ? [next.foe].concat(next.alt ? [next.alt.foe] : []).map(id => Fight.FOES[id]) : [], have = (G.jobs || []).map(J => J.id), hard = (G.jobs || []).some(J => J.lvl || J.pace || J.terms); return next ? Object.keys(JOBS).filter(k => { const J = JOBS[k]; return !have.includes(k) && (!J.fits || Es.every(J.fits)) && (J.until !== 'next' || next.k !== 'lord') && !((J.lvl || J.pace || J.terms) && hard); }) : []; }
// Who asks: one met the fewest times, likelier where people like that are found, and never one you failed. Two jobs of theirs, each paid in another way where they have two.
function jobSheet(S, s) { const G = S.g, r = dice(G.seed, `job ${G.n} ${G.at}`), can = jobsNow(S), of = a => a.asks.filter(k => can.includes(k)), all = ((D.road || {}).ASKERS || []).filter(a => of(a).length && !dealt(G, a.id).lost); if (!all.length) return null;
  const good = all.filter(a => of(a).length > 1), from = good.length ? good : all, low = Math.min(...from.map(a => dealt(G, a.id).met)), a = weighted(r, from.filter(a => dealt(G, a.id).met === low), a => a.more.includes(G.kind) ? 3 : 1), l = of(a), two = [], pays = a.pays.slice(), known = dealt(G, a.id).kept > 0; dealt(G, a.id).met++;
  while (two.length < 2 && l.length) { const k = weighted(r, l, k => JOBS[k].w); two.push(k); l.splice(l.indexOf(k), 1); } if (pays.length > 1 && r() < .5) pays.reverse();
  return { kind: 'event', g: 'job', from: 'A job', title: `${Run.personOf(S, a.id, a.sex)} the ${a.title}`, text: a.line + (known ? ` ${a.sex === 'w' ? 'She' : 'He'} knows you, and pays more **coin** for it.` : ''), who: a.stand, pic: a.pic, asker: a.id, options: two.map((k, i) => { const J = makeJob(S, k, a, pays[i % pays.length]), W = jobWords(J); return opt(W.name, [['job', J]], W.asks + (W.gives ? `\n**If you keep it:** ${W.gives}` : ''), J.stake ? { need: { coin: J.stake } } : undefined); }).concat(opt('Walk on', [], 'You take no job')) }; }
// A promise to a keeper: a job without pay. If it is lost, Guilt is added to your deck
function makeWord(S, name) { const l = jobsNow(S).filter(k => JOBS[k].bare); if (!l.length) return null; const J = Object.assign(makeJob(S, l[Math.floor(Fight.rand(S) * l.length)], null, 'coin'), { word: 1, name }); delete J.coin; return { job: J, text: `${JOBS[J.id].asks(J)} If you do not, **Guilt** is added to your deck.` }; }
Run.ALSO.fx.job = (S, [, J], out) => { const G = S.g, K = JOBS[J.id]; if (!G) return; (G.jobs = G.jobs || []).push(Object.assign({ body: S.me.body }, J)); if (J.stake) Run.apply(S, [['coin', -J.stake]], out); if (J.now) Run.apply(S, [['coin', J.now]], out); if (K.now) Run.apply(S, K.now, out); };
// jobs of a run saved under the earlier rules have no `pay`: each kind had one of its own
const OLD = { whole: 'upgrade', slay: 'card', harder: 'gear', crowd: 'card', lord: 'gear' };
// What an enemy you let go gives you here, where there is no map (run.js, SPARES): one that would show you sites shows what is hidden of the stretch and how its lord fights (one that bargains: of the next stretch too),
// and one whose tale would go ahead of you leaves you wiser by an upgraded card. The favour of a realm is a rest here (run.js: what has no use falls back on it), and gear is gear.
const SPARES = {
  lead(S, F, good) { const G = S.g, s = G.steps[G.at] || {}, last = s.k === 'lord', to = G.n + (last || good ? 1 : 0), L = last ? null : G.steps[G.steps.length - 1], news = L && !(S.met || {})[L.foe] && !(G.told || []).includes(L.foe), hidden = (G.scout || 0) < to && (to > G.n || G.steps.some((x, i) => x.road && i > G.at)); if (!news && !hidden) return null;
    const where = !hidden ? null : last ? 'the next stretch' : to > G.n ? 'this stretch and the next' : 'this stretch'; return { icon: 'sight', short: where ? 'Hidden steps shown' : 'How the lord fights', text: `The enemy tells you what lies ahead: ${[where ? `the hidden steps of ${where} are shown` : null, news ? 'you learn how the lord of this stretch fights' : null].filter(Boolean).join(', and ')}`,
      give: (S, out) => { if (where) G.scout = Math.max(G.scout || 0, to); if (news) (G.told = G.told || []).push(L.foe); out.push({ say: [where ? `The hidden steps of ${where} are shown.` : null, news ? 'You know how the lord of this stretch fights.' : null].filter(Boolean).join(' ') }); } }; },
  tale(S) { return S.me.deck.some(c => Run.upgradable(c)) ? { icon: 'upgrade', short: '1 card upgraded', text: '1 of your cards, chosen at random, is **upgraded**', give: (S, out) => Run.apply(S, [['upgrade', { n: 1, random: true }]], out) } : null; } };
Run.ALSO.spare.push((S, F, kind, good) => { if (!S.g || !SPARES[kind]) return null; const x = SPARES[kind](S, F, good); return x && Object.assign({ kind }, x); });
Run.ALSO.after.push((S, F, how, c, out) => { const G = S.g; if (!G) return; const s = G.steps[G.at]; if (!isFight(s) || !(G.jobs || []).length) return; const won = how === 'slain' || how === 'broke', due = s.k === 'hunt' && !won ? [] : jobsFor(S, s.k); G.jobs = G.jobs.filter(J => !due.includes(J));
  for (const J of due) { const K = JOBS[J.id], who = J.name || null, A = J.from && dealt(G, J.from); if (J.id === 'loan') { const short = S.me.coin < J.back; out.push({ say: short ? 'The lender has come for his money, and you do not have it.' : 'The lender has come for his money.' }); Run.apply(S, [['coin', -J.back]].concat(short ? [['burden', 'debt', 1]] : []), out); if (A) A[short ? 'lost' : 'kept']++; continue; }
    if (won && K.ok(S, F, how, J)) { if (A) A.kept++; out.push({ say: J.word ? `You have kept your promise to ${who}.` : who ? `${who} pays you for the job.` : `You have done the job: ${K.name}.` }); if (!J.word) Run.apply(S, (K.first || []).concat(PAYS[J.pay || OLD[J.id] || 'coin'].fx(J, J.g || G.grade, S)), out); }
    else { if (A) A.lost++; out.push({ say: J.word ? `You have broken your promise to ${who}.` : who ? `The job for ${who} is lost. You will not be asked again.` : `The job is lost: ${K.name}.` }); if (J.word) Run.apply(S, [['burden', 'guilt', 1, `You broke your promise to ${who}.`]], out); } } });

// ---- the camp ----
// Rest is always one of the choices. Two others are drawn when the stretch is dealt.
const NIGHTS = {
  hone: { w: 3, label: 'Hone', sign: 'upgrade', fx: () => [['upgrade', { n: 1 }]] },
  shed: { w: 3, label: 'Shed', sign: 'remove', hint: 'A **Burden** may be chosen', fx: () => [['remove', { n: 1, burden: true }]] },
  drill: { w: 1.5, label: 'Drill until dark', sign: 'upgrade', hint: '2 cards, chosen by chance', fx: S => [['body', -Math.max(3, Math.round(S.me.max * .2))], ['upgrade', { n: 2, random: true }]], off: S => S.me.body <= Math.max(3, Math.round(S.me.max * .2)) ? 'You are too badly hurt.' : null },
  trade: { w: 2, label: 'Trade cards', sign: 'card', hint: 'One of yours for 1 of 3 others', fx: S => [['remove', { n: 1, then: [['cards', { n: 3, tier: [S.g.grade > 1 ? 1 : 0, 2], title: 'What the other has' }]] }]] },
  sell: { w: 1.5, label: 'Sell what you do not need', sign: 'coin', fx: S => [['remove', { n: 1, then: [['coin', 10 + 6 * S.g.grade]] }]], hint: S => `A card of yours for ${10 + 6 * S.g.grade} coin` },
  dice: { w: 1.2, label: 'Dice at the fire', sign: 'coin', fx: S => [['chance', .5, [['coin', 14 + 8 * S.g.grade]], [['coin', -8 - 4 * S.g.grade]]]], need: S => ({ coin: 8 + 4 * S.g.grade }) },
  feast: { w: 1, label: 'Eat all you have', sign: 'health', fx: () => [['max', 2]] } };
// On a Siege the camp stands in the middle, and not on the night before the lord.
const campAt = S => { const G = S.g, n = G.steps[G.at + 1]; return n && n.k === 'lord' ? { title: 'The night before', text: 'Tomorrow you fight the lord. There is time for one thing.' } : { title: 'Between two assaults', text: 'There is time for one thing, and there will be no other night like this one.' }; };
function campSheet(S) { const m = S.me, k = m.kit || {}, things = Run.company.things(S), n = Math.min(Math.max(0, m.max - m.body), Math.ceil(m.max * RULES.camp.heal) + (k.camp || 0) + MORE.camp.reduce((t, f) => t + (f(S) || 0), 0) /* EXPANSION 6a */), nerve = Math.min(RULES.camp.nerve, m.nerveMax - m.nerve), fx = (n > 0 ? [['heal', n]] : []).concat(nerve > 0 ? [['nerve', nerve]] : []);
  for (const G of things) if (G.night) { const id = (G.night.mend || []).find(b => Run.burdens(S, b).length); if (id) fx.push(['mend', id, 1]); }
  const rest = opt('Rest', fx, null, S.carry.noHeal ? { off: 'You cannot be healed until you have won your next fight.' } : fx.length ? null : { hint: 'Your Health and Nerve are full' }), s = S.g.steps[S.g.at];
  const night = (s && s.night) || ['hone', 'shed'], more = night.map(id => { const N = NIGHTS[id], fx = N.fx(S), no = (N.off && N.off(S)) || Run.idle(S, fx); return opt(N.label, fx, typeof N.hint === 'function' ? N.hint(S) : N.hint, Object.assign(off(no) || {}, N.need ? { need: N.need(S) } : null)); });
  return { kind: 'event', g: 'camp', signs: ['camp'].concat(night.map(id => NIGHTS[id].sign)), from: 'Camp', title: campAt(S).title, text: campAt(S).text, who: null, options: [rest, ...more] }; }
const off = no => no ? { off: no } : null;
const restOf = (S, s) => { const M = restSheet(S); hook('rest', S, s, M); return M; }, campOf = (S, s) => { const M = campSheet(S); hook('camp', S, s, M); return M; };   // 4E

// ---- the market ----
// One sheet, put together from the offers of the services that stand there: cards and gear if somebody trades, a heal if somebody heals, what the others do. What you look for need not be among it.
const has = (o, f) => (o.fx || []).some(f), heals = o => !o.ware && Run.heals(o.fx), upgrades = o => has(o, e => e[0] === 'upgrade'), removes = o => has(o, e => e[0] === 'remove' && (e[1] || {}).burden !== 'only'), lifts = o => has(o, e => e[0] === 'mend' || (e[0] === 'remove' && (e[1] || {}).burden === 'only'));
const sortOf = id => Land.sortOf(data(), id);
// the offers of one service, with what your gear and followers change at a service of this sort. A sort that sells you nothing gives none
const shut = (S, sort) => Run.company.things(S).some(G => (G.refuses || []).includes(sort)) || S.me.traits.some(t => ((D.traits[t] || {}).shut || []).includes(sort)) /* EXPANSION 6a: a trait that closes a door, at a market too */, shifted = (S, sort, l) => { const shift = Run.company.things(S).reduce((t, G) => t + ((G.sorts || {})[sort] || 0), 0); return shift ? l.map(o => o.price ? Object.assign(o, { price: Math.max(1, Math.ceil(o.price * (100 + shift) / 100)) }) : o) : l; };
function offersOf(S, id) { const sort = sortOf(id); if (!D.services[id] || shut(S, sort)) return [];
  return shifted(S, sort, Run.serviceOffers(S, id).map(o => MORE.turn.reduce((o, f) => f(S, o), o)) /* EXPANSION 6a */.filter(o => !(o.fx && o.fx.some(e => (e[0] === 'gear' && D.mapOnly.includes(e[1])) || e[0] === 'reveal')))); }
// who stands there and what they have. A person's offers come from data/keepers.js, a place's own from data/sheet.js. In the third grade wares are one rarity better
function standOf(S, s, i) { const id = s.services[i], p = (s.people || [])[i], V = D.services[id], sort = sortOf(id); if (!V) return null; const kp = p ? Run.roadKeeper(S, p) : null, l = shut(S, sort) ? [] : (p ? shifted(S, sort, Run.roadMenu(S, p, { lift: S.g.grade > 2 ? 1 : 0, word: () => makeWord(S, kp.name) })) : offersOf(S, id)).filter(o => usable(S, o));
  return l.length ? { sid: id, sort, keeper: kp, name: kp ? kp.name : V.name || 'A service', line: kp ? kp.line : V.line || '', who: kp ? kp.stand : V.who || null, offers: l } : null; }
// the prices of a sheet: a fifth more with each stretch, low or high by the mood of the place, and more for each upgrade and removal you have bought in this run
const MOOD = { cheap: 'Prices are low here today.', dear: 'Prices are high here today.' };
function priced(S, s, l) { const G = S.g, by = RULES.price(G.n) * (s.mood ? RULES.mood[s.mood][1] : 1) * hook('price', S).reduce((a, b) => a * b, 1) /* 4E */; for (const o of l) { const work = o.ware ? null : upgrades(o) ? 'upgrade' : removes(o) ? 'remove' : null; if (work) Object.assign(o, { work, once: true }); if (o.price) o.price = Math.max(1, Math.round(o.price * by) + (work ? RULES.dearer * (G.bought[work] || 0) : 0)); } return l; }
const byGear = l => l.sort((a, b) => (b.ware === 'gear') - (a.ware === 'gear')), usable = (S, o) => !(o.need && Run.lack(S, { need: Object.assign({}, o.need, { coin: undefined, nerve: undefined, body: undefined }) }));
// A market: two or three who stand side by side, each with a few of their offers. What only this person has is always among them, and Health for coin where a healer sells it. The rest is by chance.
function marketSheet(S, s) { const rnd = n => Math.floor(Fight.rand(S) * n), stands = s.services.map((id, i) => standOf(S, s, i)).filter(Boolean), offers = [], most = RULES.market.most; if (!stands.length) return null;
  stands.forEach((T, i) => { const l = T.offers, n = Math.min(most, stands.length < 3 ? 3 + rnd(2) : T.sort === 'trader' ? 3 : 2 + rnd(2)), sure = o => o.own || o.staple || o.sure /* EXPANSION 6a */ || (HEAL.includes(T.sort) && Run.plainOf(o) === 'heal'), rest = l.filter(o => !sure(o)), out = l.filter(sure).slice(-n); while (out.length < n && rest.length) { const o = rest.splice(rnd(rest.length), 1)[0]; if (o.ware === 'card' && out.filter(x => x.ware === 'card').length > 1) continue; out.push(o); }
    for (const o of byGear(l.filter(o => out.includes(o)))) offers.push(Object.assign(o, { kp: i })); delete T.offers; });
  return { kind: 'shop', g: 'market', title: 'The market', line: s.mood ? MOOD[s.mood] : '', who: null, service: null, stands, offers: priced(S, s, offers) }; }
// one keeper by the road, with all that is on the menu
function stallSheet(S, s) { const T = standOf(S, s, 0); if (!T) return null; const kp = T.keeper; return Object.assign({ kind: 'shop', g: 'stall', title: T.name, line: T.line + (s.mood ? ' ' + MOOD[s.mood] : ''), who: T.who, service: T.sid, sort: T.sort, offers: byGear(priced(S, s, T.offers)) }, kp ? { keeper: kp, key: 'r:' + kp.id } : null); }
// what a follower or a piece of gear brings you when you enter a town, it brings you at a market
function atMarket(S) { const out = []; for (const T of Run.company.things(S)) if (T.town && T.town.coin) Run.apply(S, [['coin', T.town.coin]], out); S.note = out; }

// ---- what the road brings ----
// a fight an event leads to: 'local' is an enemy of the place, and the enemy plays as many cards more as any other in this stretch
const comes = (S, of, foe) => { const n = S.g.n, l = (of || []).filter(id => Fight.FOES[id] && stands(id, S.g.grade)), easy = l.filter(id => stage(id) <= (n > 1 ? 4 : 2)); return l.length ? pick(dice(S.g.seed, `of ${n} ${l.join()}`), easy.length ? easy : l) : (of || []).find(id => Fight.FOES[id]) /* EXPANSION 3A: the enemy the event names, also where it stands only later */ || foe; };   // `of`: who can come, where the event says so
const fought = (e, foe, S) => { const { of, ...o } = e[2] || {}, id = e[1] === 'local' ? comes(S, of, foe) : e[1], x = Fight.FOES[id] ? extra(S, id, 'fight') : null, more = hook('terms', S, { k: 'event', foe: id }) /* 4E: the rule of the stretch holds here too */.concat(MORE.terms.map(f => f(S, { k: 'event', foe: id })).filter(Boolean)) /* EXPANSION 6b: and so does what holds for the whole run: the Year, a Hardship, the rule of an Ordeal */; return ['fight', id, x || more.length ? Object.assign({}, o, { terms: joined([withTerms(x, o.terms) || o.terms].concat(more)) }) : e[2] ? o : e[2]]; };
const named = (fx, foe, S) => (fx || []).map(e => e[0] === 'fight' ? fought(e, foe, S) : e[0] === 'chance' ? [e[0], e[1], named(e[2], foe, S), named(e[3], foe, S)] : e[0] === 'test' ? [e[0], e[1], e[2], named(e[3], foe, S), named(e[4], foe, S)] : e[0] === 'pick' ? [e[0], e[1].map(o => Object.assign({}, o, { fx: named(o.fx, foe, S) }))].concat(e.slice(2)) : e);
// EXPANSION 6a (added line): an event of the Journey as it is here: the options, and those that come when it remembers you
const here6 = (S, e) => { const t = o => MORE.turn.reduce((o, f) => f(S, o), o), all = l => l.map(t); return Object.assign({}, e, { options: all(e.options) }, e.recalls ? { recalls: e.recalls.map(r => Object.assign({}, r, { options: all(r.options) })) } : null); };
function roadSheet(S, s) { const evs = s.ids.map(id => D.events.find(e => e.id === id)).filter(Boolean); if (!evs.length) return false;
  if (s.k === 'doors') return Run.open(S, { doors: evs.map(e => Run.dealDoor(S, e)).filter(Boolean).map(d => Object.assign(d, { fx: named(d.fx, s.local, S) })), title: S.g.name, leave: true, reveal: !!(S.me.kit || {}).doors });
  const e = MORE.turn.length ? here6(S, evs[0]) : evs[0] /* EXPANSION 6a */; return Run.open(S, { event: Object.assign({}, e, { options: e.options.map(o => Object.assign({}, o, { fx: named(o.fx, s.local, S) })) }, e.recalls ? { recalls: e.recalls.map(r => Object.assign({}, r, { options: r.options.map(o => Object.assign({}, o, { fx: named(o.fx, s.local, S) })) })) } : null /* EXPANSION 3A */), from: S.g.name }); }

// ---- going on ----
const idle = S => !S.over && !S.modal && !S.fight && !S.pending;
// the end of a run: how far it came. run.js has counted the fights; the mode adds the stretches and its own reckoning
function tally(S) { const O = S.over, G = S.g, st = S.stats; if (!O || O.g) return; const won = st.slain + st.broke; O.g = { stretch: G.n, step: Math.max(0, G.at) + 1, of: G.steps.length, lords: st.bosses, won, level: grown(S) }; O.land = G.name; O.score = st.bosses * 25 + won * 4 + Math.floor(st.coin / 10); }
function step(S) { const G = S && S.g; if (!G) return false; if (!G.jobs) Object.assign(G, { jobs: [], bought: { upgrade: 0, remove: 0 }, dry: 0, bare: 0 });   // a run saved under the earlier rules
  if (!G.left) Object.assign(G, { shape: G.shape || 'plain', special: null, way: null, left: [], waits: null, raised: 0, ready: 0, honed: false, piles: null, debt: 0 });
  for (const f of MORE.watch) f(S);   // EXPANSION 4F
  hook('always', S) /* 4E */; S.lvl = grown(S); let done = false;
  for (let guard = 0; guard < 40; guard++) { if (S.over) { tally(S); return true; } const s = G.steps[G.at];
    // what a night gave is told on the next sheet, and needs none of its own
    if (s && (s.k === 'camp' || s.k === 'rest') && s.s === 1 && S.modal && S.modal.kind === 'result' && S.modal.title === (s.k === 'rest' ? REST : campAt(S).title) && !S.queue.length && !S.pending) { G.said = S.modal.out; Run.next(S); }
    if (!idle(S)) return done; done = true;
    if (!s) { if (G.at < 0 && G.steps.length) { if (MORE.first.some(f => f(S))) continue; /* EXPANSION 4F: the beginning */ G.at = 0; continue; } const first = !G.n; if (!first && MORE.gate.some(f => f(S))) continue; /* EXPANSION 4F: at the gate, after a lord */ G.said = null; if (!first) { const out = []; Run.apply(S, (n => (n > 0 ? [['heal', n]] : []).concat([['nerve', 9]]))(Math.ceil(S.me.max * RULES.lordHeal * MORE.mend.reduce((x, f) => x * f(S), 1))) /* EXPANSION 4F: the factor */, out); G.said = out.filter(o => o.n); } if (HOOK.begin.some(f => f(S))) continue /* 4E */; dealStretch(S); lay(S, startOf(S)); continue; }
    if (s.s === 0 && HOOK.before.some(f => f(S, s))) continue;   // 4E: a decision, or something that happens on the way
    if (isFight(s)) { if (s.s === 0 && MORE.before.some(f => f(S, s))) continue; /* EXPANSION 4F */ if (s.s === 0) { s.s = 1; due(G, s); if (s.stake && !s.alt) s.stake = makeStake(S, s); lay(S, s.alt ? waysSheet(S, s) : fightSheet(S, s)); }
      else if (s.s === 1) { s.s = 2; G.said = null; hook('fight', S, s) /* 4E */; for (const J of G.jobs) J.body = S.me.body; const lvl = lvlOf(S, s.k, s); S.pending = { n: { type: roleOf(s.k) === 'lord' ? 'boss' : 'fight', foe: s.foe, lvl, term: s.term || null, terms: termsOf(S, s), pays: paysOf(G, s.k, s, lvl), win: winOf(S, s), called: s.called || null, asked: true } }; Run.advance(S); }
      else if (s.fell) G.at = G.steps.length; else on(S); continue; }   // a lord slain or broken on the Hunt is beaten, and the stretch is over
    if (s.k === 'rest' && s.s === 1) { if (S.last && S.last.sheet === 'deck' && S.last.id == null) { S.last = null; s.ready = 0; lay(S, restOf(S, s)); continue; } if (S.last && S.last.sheet === 'deck') { G.honed = true; G.said = (S.note || []).slice(); } G.ready = (G.ready || 0) + (s.ready || 0); on(S); continue; }
    if (s.s === 1) { if (s.k !== 'camp') { if (S.last && S.last.sheet === 'service' && S.last.left) for (const o of S.last.offers || []) if (o.used && o.work) G.bought[o.work] = (G.bought[o.work] || 0) + 1; on(S); continue; }
      if (S.last && S.last.sheet === 'deck' && S.last.id == null) { S.last = null; lay(S, campOf(S, s)); continue; }                                 // no card was chosen: the night is still there
      if (S.last && S.last.sheet === 'deck') G.said = (S.note || []).slice(); if (MORE.again.some(f => f(S, s))) { lay(S, campOf(S, s)); continue; } /* EXPANSION 4F */ on(S); continue; }
    s.s = 1; if (s.k === 'camp') lay(S, campOf(S, s)); else if (s.k === 'rest') lay(S, restOf(S, s)); else if (s.k === 'meet') MORE.meet.some(f => f(S, s)); /* EXPANSION 4F */ else if (s.k === 'market' || s.k === 'stall') { atMarket(S); const m = s.k === 'market' ? marketSheet(S, s) : stallSheet(S, s); if (m) { hook('market', S, s, m) /* 4E */; lay(S, m); } } else if (s.k === 'job') { const m = jobSheet(S, s); if (m) lay(S, m); } else roadSheet(S, s); }
  return done; }
const on = S => { S.g.at++; }, lay = (S, modal) => { for (const f of MORE.lay) f(S, modal); /* EXPANSION 4F */ if (modal.kind === 'event' && modal.options && modal.options.every(o => o.off || Run.lack(S, o))) modal.options.push(opt('Go on', [], 'There is nothing to do here')); /* never a window without a way on, whatever closed its choices */ S.modal = modal; };
// What a set or a pile gave more than 1 card is taken off again: one of the next fights that would pay cards pays coin
const due = (G, s) => { if ((G.debt || 0) >= 1 && s.spoils === 'cards' && !s.twice) { G.debt = Math.round((G.debt - 1) * 100) / 100; s.spoils = s.alt && s.alt.spoils === 'coin' ? 'salve' : 'coin'; s.way = null; } };

// ---- for the page ----
// The stretch in one row: { n, kind, place (the name of the kind), name, at, steps: [{ k, state: 'done' | 'now' | 'next', title, foe }], level }. The enemy of the next fight and the lord are named, the others are not.
const STEP_WORDS = { meet: ['Somebody waits', 'No fight stands here. Somebody waits for you.'],   // EXPANSION 4F
  fight: ['A fight', 'You see who it is when it is the next fight.'], elite: ['A stronger enemy', 'The enemy is 1 level above the others. A win pays more coin, and better cards or gear.'], market: ['A market', 'Two or three who sell or mend.'],
stall: ['A keeper by the road', 'Somebody who sells or mends.'], job: ['A job', 'Somebody asks for something, and pays for it.'],
  doors: ['Three doors', 'You open one of them, or none.'], event: ['Something happens', 'You choose what to do.'], road: ['On the road', 'Something waits here: a market, a keeper, doors, a job, or whatever else comes your way. You see what it is when you get there.'],
  camp: ['Camp', 'You rest, or do one of two other things.'], rest: ['A short rest', 'You may stop for a moment. Each time you do, the lord starts the last fight with more Guard.'], ways: ['Two ways on', 'You choose which of two enemies you fight. The other comes back later.'],
  hunt: ['The lord, early', `The lord leaves after ${RULES.hunt.rounds} rounds. The Health the lord loses there stays lost until the fight at the end.`], lord: ['The lord', 'The end of this stretch. After a win you heal a quarter of your maximum Health and regain all your Nerve.'] };
function strip(S) { const T = stripPlain(S); hook('strip', S, T); return T; }   // 4E
function stripPlain(S) { const G = S.g, next = G.steps.findIndex((s, i) => i >= Math.max(0, G.at) && isFight(s) && s.s < 2);
  const own = SHAPES[G.shape] || SHAPES.plain;
  return { n: G.n, kind: G.kind, place: D.places[G.kind].name, name: G.name, shape: own.rule ? { name: own.name, rule: own.rule } : null, at: G.at, level: level(S), jobs: (G.jobs || []).map(jobWords), steps: G.steps.map((s, i) => { const veil = s.road && i > G.at && !((G.scout || 0) >= G.n), two = s.other || (s.alt && (i === next || i <= G.at)), w = STEP_WORDS[veil ? 'road' : s.alt && two ? 'ways' : s.k], known = !two && isFight(s) && (roleOf(s.k) === 'lord' || i === next || i <= G.at), E = known ? Fight.FOES[s.foe] : null;
    return { k: veil ? 'road' : s.alt && two ? 'ways' : s.k, sort: !veil && s.k === 'stall' ? sortOf(s.services[0]) : null, state: i < G.at ? 'done' : i === G.at ? 'now' : 'next', what: w[0], title: E ? s.called || E.name : s.other ? 'One of two lords' : w[0], text: known && s.k === 'fight' ? null : w[1], foe: E ? s.foe : null, lvl: E && i >= G.at ? lvlOf(S, s.k, s) - ((jobNow(S, s.k) || {}).lvl || 0) : null, cards: E && i >= G.at ? cardsText(cardsOf(S, s.foe, s.k, s)) : null }; }) }; }

// ==== EXPANSION 4F begin ====
{ const plain = strip; strip = function (S) { const T = plain(S); for (const f of MORE.strip) f(S, T); return T; }; }
const extended = { MORE, least, stands, stage, dealt, roleOf, startSheet, /* EXPANSION 6a */ makeWord, offersOf, priced, standOf, marketSheet, stallSheet, stripPlain, usable, here6, sortOf };
// ==== EXPANSION 4F end ====
const api = { ...extended, /* 4E */ EXTRAS, HOOK, hook, dealNew, placeNew, freeStep, notYet, dice, weighted, pick, plural, lay, on, opt, nameOf, due, startOf, fightSheet, dealRoad, dealSellers, dealEvents, dealMood, dealSpoils, dealWay, jobsFor, grown, joined, says: S => HOOK.says.flatMap(f => f(S) || []), SHAPES, HARDS, PRIZES, facts, makeStake, termsOf, lvlOf, comeBack, named, RULES, ORDERS, KIN, newRun, step, strip, level, points, idle, pools, foesOfEvent, isFight, dealStretch, extra, cardsOf, cardsText, JOBS, PAYS, NIGHTS, makeJob, jobWords, jobsNow, askerOf, paysOf };
if (node) { module.exports = api; require('./x4e.js'); require('./x4f.js'); require('./x6a.js'); /* EXPANSION 6a: the people and things of the Journey */  /* EXPANSION 6b */ require('./x6b.js'); require('./x6b-land.js'); } else root.Gauntlet = api;   // x4e.js: what is new in a stretch (EXPANSION 4E). In the page it is loaded after this file, then x4f.js: what lasts the whole run (EXPANSION 4F)
})(typeof self !== 'undefined' ? self : this);
