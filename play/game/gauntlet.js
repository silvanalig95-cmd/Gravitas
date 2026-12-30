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
//   a step = { k: 'fight' | 'elite' | 'market' | 'stall' | 'doors' | 'event' | 'job' | 'camp' | 'lord', s: 0 not laid, 1 laid, 2 its fight is begun, road: true (what it is stays hidden until you get there), and what it holds:
//             foe, term, called, spoils · services, people (who keeps each of them: keepers.js, ON THE ROAD; null: a place with nobody of its own), mood · ids, local · night }
//   met { [person]: times met }, askers { [who hands out jobs]: { met, kept, lost } } · sick: stretches without Health for coin · scout: hidden steps are shown up to this stretch · told: lords whose way of fighting you were told
//   jobs = what you have promised: [{ id, until, pay, from, name, .. }] (see JOBS) · bought { upgrade, remove }: how many of each you have paid for · dry, bare: stretches without a seller, fights without a card
// What a stretch holds is drawn from the run's seed and the number of the stretch, never from the dice of the run (S.seed): the same seed deals the same chain of
// stretches whatever the player does. Only what depends on the character is decided when a step is laid: the wares of a market, the option behind a door.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Fight = node ? require('./fight.js') : root.Fight, Run = node ? require('./run.js') : root.Run, Land = node ? require('./land.js') : root.Land, D = Run.D;

// ---- the numbers of the mode ----
const RULES = {
  growth: { per: 20, fight: 3, lord: 8 },               // points: a fight adds 3 and a lord 8, as on the map, but a level takes 20 of them and not 12, because the enemies' rounds grow too
  cards: { fight: [0, 0, 0, 1, 1, 1, 2], elite: [0, 0, 1, 1, 1, 2, 2], lord: [0, 0, 1, 1, 2, 2, 2], lighter: [0, 1, 2] },   // how many cards more the enemy plays each round, by stretch (the last number holds from there on), and how much less damage each of its attacks deals for 1 and for 2 more
  up: { fight: 0, elite: 1, lord: 1 },                  // levels above the others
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
  // what a fight pays beside its coin, against each other. Two fights in a row may go without a card, a third may not
  spoils: { fight: { cards: 4, coin: 2.5, gear: .8, lesson: 1.4, salve: 1.4 }, elite: { cards: 3.5, gear: 4, both: 1.2 } }, bare: 2,
  coin: { fight: .38, elite: .5, lord: .6, purse: 2.6 },  // the coin of a fight as a part of what the map pays, and how often that a purse holds
  salve: .25,                                           // the part of maximum Health that such a fight heals
  trophy: { fight: .3, elite: .6 },
  market: { most: 4, stands: [.85, .6, .7] },           // how many offers at one stand, and how often the trader, the healer, and the one who works on your deck stand there
  mood: { cheap: [.2, .75], dear: [.32, 1.35] },        // how often prices are low or high, and what they are then
  dearer: 9,                                            // each upgrade and each removal you buy makes the next of its kind cost this much more, for the whole run
  price: n => Math.min(2, 1.1 + .2 * (n - 1)),          // the prices of a market: a fifth more with each stretch, at most double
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
//   Step 1 is a fight, the last step is the lord, and the step before it is the camp. Between them stand 3 or 4 more fights (one of them E), and 2 or 3 R.
//   Never three fights in a row. Never two steps in a row without a fight, except that the camp may follow one. E not before step 3.
// What an R turns out to be (a market, one keeper by the road, doors, an event, a job) is drawn when the stretch is dealt, and the player sees it only on getting there.
const ORDERS = (() => { const out = [], fightish = c => c === 'F' || c === 'E';
  const go = (s, left) => { const last = s[s.length - 1], i = s.length; if (!Object.values(left).some(Boolean)) { out.push(s + 'CL'); return; }
    for (const c of 'FER') { if (!left[c] || (c === 'E' && i < 2)) continue; if (fightish(c) ? i >= 2 && fightish(last) && fightish(s[i - 2]) : !fightish(last)) continue; go(s + c, Object.assign({}, left, { [c]: left[c] - 1 })); } };
  go('F', { F: 2, E: 1, R: 2 }); go('F', { F: 3, E: 1, R: 2 }); go('F', { F: 2, E: 1, R: 3 }); return out; })();
const KIND = { F: 'fight', E: 'elite', R: 'road', C: 'camp', L: 'lord' };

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
// The services behind a market: one that trades, one that heals, one that works on your deck, each there or not by its own odds, and never fewer than two. The place's own are likelier, then the common ones. None stood behind the last market.
const HEAL = ['healer', 'rest'], CRAFT = ['smith', 'trainer', 'shrine'], SORTED = [['trader'], HEAL, CRAFT];
// A service kept by a person (data/keepers.js) is dealt with that person: one met the fewest times in this run. `heal`: Health is to be had there for coin.
const kept = id => !!(D.keepers && D.road && D.keepers.KEPT[id]);
function dealService(G, r, services, sorts, heal) { const last = G.market || [], all = sorts.flatMap(s => Land.sorts[s]).filter(id => D.services[id] && (kept(id) || !heal) && (kept(id) || !last.includes(id))), own = sorts.flatMap(s => services[s] || []), common = sorts.map(s => Land.COMMON[s]).concat('tinker'); return weighted(r, all, id => (own.includes(id) ? 4 : common.includes(id) ? 2 : .8) * (kept(id) ? RULES.person : 1)); }
function dealSellers(S, s, r, services) { const G = S.g, heal = (G.sick || 0) >= RULES.sick; let sorts;
  if (s.k === 'market') { const there = RULES.market.stands.map(p => r() < p); if (heal) there[1] = true; while (there.filter(Boolean).length < 2) there[Math.floor(r() * 3)] = true; sorts = SORTED.filter((x, i) => there[i]); }
  else sorts = [heal ? HEAL : SORTED[Math.floor(r() * 3)].concat(r() < .3 ? HEAL : [])];
  s.services = sorts.map(l => dealService(G, r, services, l, heal && l === HEAL)); G.market = s.services.slice(); G.late = (G.late || []).slice(-4); s.people = s.services.map((id, i) => kept(id) ? Run.roadDeal(S, id, r, { met: G.met || (G.met = {}), late: G.late, at: [G.kind].concat(s.k === 'stall' ? 'lone' : 'market-town'), heal: heal && sorts[i] === HEAL }) : null); for (const p of s.people) if (p) G.late.push(p.id); }
const curesFor = (S, s) => s.services.some((id, i) => s.people[i] ? Run.roadOffers(s.people[i]).some(o => Run.plainOf(o) === 'heal') : (D.services[id].offers || []).some(o => Run.plainOf(o) === 'heal'));
const dealMood = r => { const x = r(), M = RULES.mood; return x < M.cheap[0] ? 'cheap' : x < M.cheap[0] + M.dear[0] ? 'dear' : null; };
// What the road brings next: nothing twice in a stretch, not what it brought last, and after two stretches without anybody who sells or mends, one that does
function dealRoad(G, r, had, last) { const sells = ['market', 'stall'], must = last && (G.dry >= RULES.dry || (G.sick || 0) >= RULES.sick) && !had.some(k => sells.includes(k)), l = Object.keys(RULES.road).filter(k => !had.includes(k) && k !== G.road && (!must || sells.includes(k))); return G.road = weighted(r, l.length ? l : sells, k => RULES.road[k]); }
// What a fight pays beside its coin
function dealSpoils(G, r, k, first) { const W = RULES.spoils[k], x = first || (k === 'fight' && G.bare >= RULES.bare) ? 'cards' : weighted(r, Object.keys(W), w => W[w]); G.bare = x === 'cards' || x === 'both' ? 0 : (G.bare || 0) + 1; return x; }
function dealStretch(S) { const G = S.g, n = ++G.n, r = dice(G.seed, 'stretch ' + n); G.grade = RULES.grade(n); const { kind, lord } = dealPlace(G, n, r), P = D.places[kind], K = pools(kind, n), taken = [lord];
  G.kind = kind; G.places.push(kind); const names = (P.names || [P.name]).filter(x => !G.names.includes(x)); G.name = pick(r, names.length ? names : P.names || [P.name]); G.names.push(G.name);
  G.lords[lord] = (G.lords[lord] || 0) + 1; const orders = ORDERS.filter(o => o !== G.order && (n > 1 || o.length === 8)); G.order = pick(r, orders);
  const foe = (role, max) => { let l = K[role].filter(id => !taken.includes(id)); if (!l.length) l = uniq(K.fight.concat(K.elite)).filter(id => !taken.includes(id)); const easy = l.filter(id => stage(id) <= max), id = pick(r, least(easy.length ? easy : l, G.foes)); taken.push(id); G.foes[id] = (G.foes[id] || 0) + 1; return id; };
  const terms = (D.terms || []).filter(t => !t.wants && (t.fits.includes('any') || t.fits.includes(K.family))), term = k => terms.length && r() < ((RULES.term[k] || [])[G.grade] || 0) ? pick(r, terms).id : null;
  G.steps = [...G.order].map((c, i) => { const k = KIND[c]; if (k === 'fight') return { k, s: 0, foe: foe('fight', n > 1 ? 4 : i < 2 ? 1 : 2), term: term(k) }; if (k === 'elite') return { k, s: 0, foe: foe('elite', n > 1 ? 4 : 2), term: term(k) }; return { k, s: 0 }; });
  const had = []; for (const s of G.steps) { if (s.k === 'lord') { const c = Fight.FOES[lord].called || []; s.foe = lord; s.term = null; s.called = c.length ? pick(r, c) : null; }
    if (s.k !== 'road') continue; const at = G.steps.indexOf(s), rest = G.steps.slice(at + 1).some(x => x.k === 'road'); s.k = dealRoad(G, r, had, !rest); s.road = true; had.push(s.k);
    if (s.k === 'market' || s.k === 'stall') { dealSellers(S, s, r, K.services); s.mood = dealMood(r); }
    if (s.k === 'doors' || s.k === 'event') { s.ids = s.k === 'doors' ? dealEvents(G, r, 'door', 3, K.family, taken) : dealEvents(G, r, 'unknown', 1, K.family, taken);
      const evs = s.ids.map(id => D.events.find(e => e.id === id)); if (evs.some(e => foesOfEvent(e).includes('local'))) s.local = foe('fight', n > 1 ? 4 : 2); } }
  G.dry = had.some(k => k === 'market' || k === 'stall') ? 0 : (G.dry || 0) + 1; G.sick = G.steps.some(s => s.services && curesFor(S, s)) ? 0 : (G.sick || 0) + 1; let fights = 0;
  for (const s of G.steps) if (s.k === 'fight' || s.k === 'elite') s.spoils = dealSpoils(G, r, s.k, n === 1 && s.k === 'fight' && fights++ < 2);
  { const all = Object.keys(NIGHTS), night = []; while (night.length < 2) { const x = weighted(r, all.filter(k => !night.includes(k)), k => NIGHTS[k].w); night.push(x); } G.steps[G.steps.length - 2].night = night; }
  G.at = -1; return G; }

// ---- a run ----
// Run.newRun sets out on the map when it was handed one (Run.use). This run does not: the map is put aside for the moment the character is made.
function newRun(seed, hero, o) { const w = D.world; let S; D.world = null; try { S = Run.newRun(seed, hero, { given: o && o.given }); } finally { D.world = w; }
  S.phase = 'gauntlet'; S.lvl = 0; S.g = { v: 1, seed: seed | 0, n: 0, kind: null, name: '', steps: [], at: -1, order: '', grade: 1, places: [], names: [], lords: {}, foes: {}, events: [], market: null, road: null, said: null, dry: 0, bare: 0, jobs: [], bought: { upgrade: 0, remove: 0 }, met: {}, askers: {}, sick: 0 };
  step(S); return S; }

// Enemies grow with the fights behind you, as on the map. A yielded fight adds its points too: else the way to a weak lord would be to yield to everybody before him.
const points = S => (S.stats.fights - S.stats.bosses) * RULES.growth.fight + S.stats.bosses * RULES.growth.lord;
const grown = S => Math.floor(points(S) / RULES.growth.per);
function level(S) { const p = points(S), n = grown(S), per = RULES.growth.per; return { n, points: p, left: per - p % per, text: n ? `All enemies are ${plural(n, 'level')} stronger than at the start.` : 'Enemies are as strong as at the start.',
  rule: `Every fight adds ${RULES.growth.fight} points, and a beaten lord ${RULES.growth.lord}. ${per} points raise all enemies by 1 level. ${per - p % per} more are needed for the next level.\nA stronger enemy is ${plural(RULES.up.elite, 'level')} above the others, and a lord ${RULES.up.lord}.` }; }
// How many cards more the enemy plays each round in this stretch, and the terms that make it so (fight.js, terms.pace): they come from the plan of the enemy (its `more`). `job` is a job of yours that asks for a harder fight.
function extra(S, foe, k, job) { const l = RULES.cards[k] || RULES.cards.fight, n = l[Math.min(l.length, S.g.n) - 1], j = (job && job.pace) || 0, by = RULES.cards.lighter; return n + j ? { pace: n + j, extraHit: -by[Math.min(n, by.length - 1)] } : null; }
// those terms, and what a condition or an event already says about the same fight: the numbers for damage add up
const withTerms = (x, t) => x ? Object.assign({}, t, x, { extraHit: x.extraHit + ((t || {}).extraHit || 0) }) : null;
// and what a job of yours says about it (its `terms`): of two numbers of cards you may play the smaller holds
const underJob = (S, k, t) => { let out = t; for (const J of jobsFor(S, k)) if (J.terms) out = Object.assign({}, out, J.terms, out && out.maxPlays && J.terms.maxPlays ? { maxPlays: Math.min(out.maxPlays, J.terms.maxPlays) } : null); return out; };
// how many cards the enemy lays down in a round: [the fewest, the most]
const lvlOf = (S, k) => grown(S) + RULES.up[k] + (jobNow(S) ? jobNow(S).lvl || 0 : 0);
const cardsOf = (S, foe, k) => { const x = extra(S, foe, k, jobNow(S)); return Fight.cardsAt(foe, lvlOf(S, k), x ? x.pace : 0); }, cardsText = ([a, b]) => a === b ? plural(b, 'card') : `${a} to ${b} cards`;
const roleOf = k => k === 'lord' ? 'lord' : k === 'elite' ? 'elite' : 'fight';
const paysOf = (G, k, s, lvl) => { const P = Land.pays(roleOf(k), RULES.prize(G.n), G.grade), c = RULES.coin, x = s && s.spoils, by = c[k] * (x === 'coin' ? c.purse : 1); P.coin = [Math.round((P.coin[0] + P.coin[1] * lvl) * by), 0]; if (k === 'lord' || !x) return P; P.trophy = RULES.trophy[k];
  if (x !== 'cards' && x !== 'both') P.cards = null; P.gear = x === 'gear' || x === 'both' ? P.gear || { n: 2, tier: G.grade > 2 ? [1, 2] : [0, G.grade] } : null; return P; };
// what else a win gives, as effects: a lesson, or a salve
const winOf = (S, s) => s.spoils === 'lesson' ? [['upgrade', { n: 1, random: true }]] : s.spoils === 'salve' ? [['heal', Math.ceil(S.me.max * RULES.salve)]] : null;
const isFight = s => !!s && (s.k === 'fight' || s.k === 'elite' || s.k === 'lord');

// ---- the sheets the mode lays: the start of a stretch, a fight announced, the camp. All are events of run.js; `g` tells the page which of them it is ----
const LINES = { fight: 'Somebody stands in your way.', elite: 'This one has done it before, and is still here.', lord: 'You have known since you came here how it would end.' };
const opt = (label, fx, hint, more) => Object.assign({ label, hint: hint || null, fx }, more);
function startSheet(S) { const G = S.g, P = D.places[G.kind], L = G.steps[G.steps.length - 1], E = Fight.FOES[L.foe];
  return { kind: 'event', g: 'start', from: `Stretch ${G.n} · ${P.name}`, title: G.name, text: P.line || '', who: null, lord: L.foe, options: [opt('Set out', [], `${L.called || E.name} waits at the end`)] }; }
function fightSheet(S, s) { const E = Fight.FOES[s.foe], T = s.term && D.terms.find(t => t.id === s.term), lvl = lvlOf(S, s.k), n = cardsOf(S, s.foe, s.k), met = !!(S.met || {})[s.foe] || (S.g.told || []).includes(s.foe), win = winOf(S, s);
  return { kind: 'event', g: 'fight', role: s.k, from: s.k === 'lord' ? `The lord of ${S.g.name}` : s.k === 'elite' ? 'A stronger enemy' : 'A fight', title: s.called || E.name, text: met ? E.habit || '' : '', flavour: E.line || LINES[s.k], who: E.fig || null, foe: s.foe, lvl, term: T ? T.id : null, cards: n, pays: paysOf(S.g, s.k, s, lvl), win, jobs: jobsFor(S, s.k).map(jobWords), options: [opt('Fight', [], T ? T.rule : null)] }; }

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
const jobsFor = (S, k) => (S.g.jobs || []).filter(J => J.until === 'next' || k === 'lord'), jobNow = S => (S.g.jobs || []).find(J => J.lvl || J.pace) || null;
// which jobs make sense now: not one you carry already, nothing the next enemy cannot do, and no second one that makes the next fight harder
function jobsNow(S) { const G = S.g, next = G.steps.slice(G.at + 1).find(isFight), E = next && Fight.FOES[next.foe], have = (G.jobs || []).map(J => J.id), hard = (G.jobs || []).some(J => J.lvl || J.pace || J.terms); return next ? Object.keys(JOBS).filter(k => { const J = JOBS[k]; return !have.includes(k) && (!J.fits || J.fits(E)) && (J.until !== 'next' || next.k !== 'lord') && !((J.lvl || J.pace || J.terms) && hard); }) : []; }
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
Run.ALSO.after.push((S, F, how, c, out) => { const G = S.g; if (!G) return; const s = G.steps[G.at]; if (!isFight(s) || !(G.jobs || []).length) return; const won = how === 'slain' || how === 'broke', due = G.jobs.filter(J => J.until === 'next' || s.k === 'lord'); G.jobs = G.jobs.filter(J => !due.includes(J));
  for (const J of due) { const K = JOBS[J.id], who = J.name || null, A = J.from && dealt(G, J.from); if (J.id === 'loan') { const short = S.me.coin < J.back; out.push({ say: short ? 'The lender has come for his money, and you do not have it.' : 'The lender has come for his money.' }); Run.apply(S, [['coin', -J.back]].concat(short ? [['burden', 'debt', 1]] : []), out); if (A) A[short ? 'lost' : 'kept']++; continue; }
    if (won && K.ok(S, F, how, J)) { if (A) A.kept++; out.push({ say: J.word ? `You have kept your promise to ${who}.` : who ? `${who} pays you for the job.` : `You have done the job: ${K.name}.` }); if (!J.word) Run.apply(S, (K.first || []).concat(PAYS[J.pay || OLD[J.id] || 'coin'].fx(J, J.g || G.grade, S)), out); }
    else { if (A) A.lost++; out.push({ say: J.word ? `You have broken your promise to ${who}.` : who ? `The job for ${who} is lost. You will not be asked again.` : `The job is lost: ${K.name}.` }); if (J.word) Run.apply(S, [['burden', 'guilt', 1]], out); } } });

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
const CAMP = 'The night before';
function campSheet(S) { const m = S.me, k = m.kit || {}, things = Run.company.things(S), n = Math.min(Math.max(0, m.max - m.body), Math.ceil(m.max * RULES.camp.heal) + (k.camp || 0)), nerve = Math.min(RULES.camp.nerve, m.nerveMax - m.nerve), fx = (n > 0 ? [['heal', n]] : []).concat(nerve > 0 ? [['nerve', nerve]] : []);
  for (const G of things) if (G.night) { const id = (G.night.mend || []).find(b => Run.burdens(S, b).length); if (id) fx.push(['mend', id, 1]); }
  const rest = opt('Rest', fx, null, S.carry.noHeal ? { off: 'You cannot be healed until you have won your next fight.' } : fx.length ? null : { hint: 'Your Health and Nerve are full' }), s = S.g.steps[S.g.at];
  const night = (s && s.night) || ['hone', 'shed'], more = night.map(id => { const N = NIGHTS[id], fx = N.fx(S), no = (N.off && N.off(S)) || Run.idle(S, fx); return opt(N.label, fx, typeof N.hint === 'function' ? N.hint(S) : N.hint, Object.assign(off(no) || {}, N.need ? { need: N.need(S) } : null)); });
  return { kind: 'event', g: 'camp', signs: ['camp'].concat(night.map(id => NIGHTS[id].sign)), from: 'Camp', title: CAMP, text: 'Tomorrow you fight the lord. There is time for one thing.', who: null, options: [rest, ...more] }; }
const off = no => no ? { off: no } : null;

// ---- the market ----
// One sheet, put together from the offers of the services that stand there: cards and gear if somebody trades, a heal if somebody heals, what the others do. What you look for need not be among it.
const has = (o, f) => (o.fx || []).some(f), heals = o => !o.ware && Run.heals(o.fx), upgrades = o => has(o, e => e[0] === 'upgrade'), removes = o => has(o, e => e[0] === 'remove' && (e[1] || {}).burden !== 'only'), lifts = o => has(o, e => e[0] === 'mend' || (e[0] === 'remove' && (e[1] || {}).burden === 'only'));
const sortOf = id => Land.sortOf(data(), id);
// the offers of one service, with what your gear and followers change at a service of this sort. A sort that sells you nothing gives none
const shut = (S, sort) => Run.company.things(S).some(G => (G.refuses || []).includes(sort)), shifted = (S, sort, l) => { const shift = Run.company.things(S).reduce((t, G) => t + ((G.sorts || {})[sort] || 0), 0); return shift ? l.map(o => o.price ? Object.assign(o, { price: Math.max(1, Math.ceil(o.price * (100 + shift) / 100)) }) : o) : l; };
function offersOf(S, id) { const sort = sortOf(id); if (!D.services[id] || shut(S, sort)) return [];
  return shifted(S, sort, Run.serviceOffers(S, id).filter(o => !(o.fx && o.fx.some(e => (e[0] === 'gear' && D.mapOnly.includes(e[1])) || e[0] === 'reveal')))); }
// who stands there and what they have. A person's offers come from data/keepers.js, a place's own from data/sheet.js. In the third grade wares are one rarity better
function standOf(S, s, i) { const id = s.services[i], p = (s.people || [])[i], V = D.services[id], sort = sortOf(id); if (!V) return null; const kp = p ? Run.roadKeeper(S, p) : null, l = shut(S, sort) ? [] : (p ? shifted(S, sort, Run.roadMenu(S, p, { lift: S.g.grade > 2 ? 1 : 0, word: () => makeWord(S, kp.name) })) : offersOf(S, id)).filter(o => usable(S, o));
  return l.length ? { sid: id, sort, keeper: kp, name: kp ? kp.name : V.name || 'A service', line: kp ? kp.line : V.line || '', who: kp ? kp.stand : V.who || null, offers: l } : null; }
// the prices of a sheet: a fifth more with each stretch, low or high by the mood of the place, and more for each upgrade and removal you have bought in this run
const MOOD = { cheap: 'Prices are low here today.', dear: 'Prices are high here today.' };
function priced(S, s, l) { const G = S.g, by = RULES.price(G.n) * (s.mood ? RULES.mood[s.mood][1] : 1); for (const o of l) { const work = o.ware ? null : upgrades(o) ? 'upgrade' : removes(o) ? 'remove' : null; if (work) Object.assign(o, { work, once: true }); if (o.price) o.price = Math.max(1, Math.round(o.price * by) + (work ? RULES.dearer * (G.bought[work] || 0) : 0)); } return l; }
const byGear = l => l.sort((a, b) => (b.ware === 'gear') - (a.ware === 'gear')), usable = (S, o) => !(o.need && Run.lack(S, { need: Object.assign({}, o.need, { coin: undefined, nerve: undefined, body: undefined }) }));
// A market: two or three who stand side by side, each with a few of their offers. What only this person has is always among them, and Health for coin where a healer sells it. The rest is by chance.
function marketSheet(S, s) { const rnd = n => Math.floor(Fight.rand(S) * n), stands = s.services.map((id, i) => standOf(S, s, i)).filter(Boolean), offers = [], most = RULES.market.most; if (!stands.length) return null;
  stands.forEach((T, i) => { const l = T.offers, n = Math.min(most, stands.length < 3 ? 3 + rnd(2) : T.sort === 'trader' ? 3 : 2 + rnd(2)), sure = o => o.own || o.staple || (HEAL.includes(T.sort) && Run.plainOf(o) === 'heal'), rest = l.filter(o => !sure(o)), out = l.filter(sure).slice(-n); while (out.length < n && rest.length) { const o = rest.splice(rnd(rest.length), 1)[0]; if (o.ware === 'card' && out.filter(x => x.ware === 'card').length > 1) continue; out.push(o); }
    for (const o of byGear(l.filter(o => out.includes(o)))) offers.push(Object.assign(o, { kp: i })); delete T.offers; });
  return { kind: 'shop', g: 'market', title: 'The market', line: s.mood ? MOOD[s.mood] : '', who: null, service: null, stands, offers: priced(S, s, offers) }; }
// one keeper by the road, with all that is on the menu
function stallSheet(S, s) { const T = standOf(S, s, 0); if (!T) return null; const kp = T.keeper; return Object.assign({ kind: 'shop', g: 'stall', title: T.name, line: T.line + (s.mood ? ' ' + MOOD[s.mood] : ''), who: T.who, service: T.sid, offers: byGear(priced(S, s, T.offers)) }, kp ? { keeper: kp, key: 'r:' + kp.id } : null); }
// what a follower or a piece of gear brings you when you enter a town, it brings you at a market
function atMarket(S) { const out = []; for (const T of Run.company.things(S)) if (T.town && T.town.coin) Run.apply(S, [['coin', T.town.coin]], out); S.note = out; }

// ---- what the road brings ----
// a fight an event leads to: 'local' is an enemy of the place, and the enemy plays as many cards more as any other in this stretch
const comes = (S, of, foe) => { const n = S.g.n, l = (of || []).filter(id => Fight.FOES[id] && stands(id, S.g.grade)), easy = l.filter(id => stage(id) <= (n > 1 ? 4 : 2)); return l.length ? pick(dice(S.g.seed, `of ${n} ${l.join()}`), easy.length ? easy : l) : foe; };   // `of`: who can come, where the event says so
const fought = (e, foe, S) => { const { of, ...o } = e[2] || {}, id = e[1] === 'local' ? comes(S, of, foe) : e[1], x = Fight.FOES[id] ? extra(S, id, 'fight') : null; return ['fight', id, x ? Object.assign({}, o, { terms: withTerms(x, o.terms) }) : e[2] ? o : e[2]]; };
const named = (fx, foe, S) => (fx || []).map(e => e[0] === 'fight' ? fought(e, foe, S) : e[0] === 'chance' ? [e[0], e[1], named(e[2], foe, S), named(e[3], foe, S)] : e[0] === 'test' ? [e[0], e[1], e[2], named(e[3], foe, S), named(e[4], foe, S)] : e[0] === 'pick' ? [e[0], e[1].map(o => Object.assign({}, o, { fx: named(o.fx, foe, S) }))].concat(e.slice(2)) : e);
function roadSheet(S, s) { const evs = s.ids.map(id => D.events.find(e => e.id === id)).filter(Boolean); if (!evs.length) return false;
  if (s.k === 'doors') return Run.open(S, { doors: evs.map(e => Run.dealDoor(S, e)).filter(Boolean).map(d => Object.assign(d, { fx: named(d.fx, s.local, S) })), title: S.g.name, leave: true, reveal: !!(S.me.kit || {}).doors });
  const e = evs[0]; return Run.open(S, { event: Object.assign({}, e, { options: e.options.map(o => Object.assign({}, o, { fx: named(o.fx, s.local, S) })) }), from: S.g.name }); }

// ---- going on ----
const idle = S => !S.over && !S.modal && !S.fight && !S.pending;
// the end of a run: how far it came. run.js has counted the fights; the mode adds the stretches and its own reckoning
function tally(S) { const O = S.over, G = S.g, st = S.stats; if (!O || O.g) return; const won = st.slain + st.broke; O.g = { stretch: G.n, step: Math.max(0, G.at) + 1, of: G.steps.length, lords: st.bosses, won, level: grown(S) }; O.land = G.name; O.score = st.bosses * 25 + won * 4 + Math.floor(st.coin / 10); }
function step(S) { const G = S && S.g; if (!G) return false; if (!G.jobs) Object.assign(G, { jobs: [], bought: { upgrade: 0, remove: 0 }, dry: 0, bare: 0 });   // a run saved under the earlier rules
  S.lvl = grown(S); let done = false;
  for (let guard = 0; guard < 40; guard++) { if (S.over) { tally(S); return true; } const s = G.steps[G.at];
    // what a night gave is told on the next sheet, and needs none of its own
    if (s && s.k === 'camp' && s.s === 1 && S.modal && S.modal.kind === 'result' && S.modal.title === CAMP && !S.queue.length && !S.pending) { G.said = S.modal.out; Run.next(S); }
    if (!idle(S)) return done; done = true;
    if (!s) { if (G.at < 0 && G.steps.length) { G.at = 0; continue; } const first = !G.n; G.said = null; if (!first) { const out = []; Run.apply(S, [['heal', Math.ceil(S.me.max * RULES.lordHeal)], ['nerve', 9]], out); G.said = out.filter(o => o.n); } dealStretch(S); lay(S, startSheet(S)); continue; }
    if (isFight(s)) { if (s.s === 0) { s.s = 1; lay(S, fightSheet(S, s)); } else if (s.s === 1) { s.s = 2; G.said = null; for (const J of G.jobs) J.body = S.me.body; S.pending = { n: { type: s.k === 'lord' ? 'boss' : 'fight', foe: s.foe, lvl: lvlOf(S, s.k), term: s.term || null, terms: ((t, x) => underJob(S, s.k, withTerms(x, t) || (jobsFor(S, s.k).some(J => J.terms) ? t || {} : null)))(((D.terms || []).find(t => t.id === s.term) || {}).terms, extra(S, s.foe, s.k, jobNow(S))), pays: paysOf(G, s.k, s, lvlOf(S, s.k)), win: winOf(S, s), called: s.called || null, asked: true } }; Run.advance(S); } else on(S); continue; }
    if (s.s === 1) { if (s.k !== 'camp') { if (S.last && S.last.sheet === 'service' && S.last.left) for (const o of S.last.offers || []) if (o.used && o.work) G.bought[o.work] = (G.bought[o.work] || 0) + 1; on(S); continue; }
      if (S.last && S.last.sheet === 'deck' && S.last.id == null) { S.last = null; lay(S, campSheet(S)); continue; }                                 // no card was chosen: the night is still there
      if (S.last && S.last.sheet === 'deck') G.said = (S.note || []).slice(); on(S); continue; }
    s.s = 1; if (s.k === 'camp') lay(S, campSheet(S)); else if (s.k === 'market' || s.k === 'stall') { atMarket(S); const m = s.k === 'market' ? marketSheet(S, s) : stallSheet(S, s); if (m) lay(S, m); } else if (s.k === 'job') { const m = jobSheet(S, s); if (m) lay(S, m); } else roadSheet(S, s); }
  return done; }
const on = S => { S.g.at++; }, lay = (S, modal) => { S.modal = modal; };

// ---- for the page ----
// The stretch in one row: { n, kind, place (the name of the kind), name, at, steps: [{ k, state: 'done' | 'now' | 'next', title, foe }], level }. The enemy of the next fight and the lord are named, the others are not.
const STEP_WORDS = { fight: ['A fight', 'You see who it is when it is the next fight.'], elite: ['A stronger enemy', 'The enemy is 1 level above the others. A win pays more coin, and better cards or gear.'], market: ['A market', 'Two or three who sell or mend.'],
stall: ['A keeper by the road', 'Somebody who sells or mends.'], job: ['A job', 'Somebody asks for something, and pays for it.'],
  doors: ['Three doors', 'You open one of them, or none.'], event: ['Something happens', 'You choose what to do.'], road: ['On the road', 'Something waits here: a market, a keeper, doors, a job, or whatever else comes your way. You see what it is when you get there.'],
  camp: ['Camp', 'The night before the lord. You rest, or do one of two other things.'], lord: ['The lord', 'The end of this stretch. After a win you heal a quarter of your maximum Health and regain all your Nerve.'] };
function strip(S) { const G = S.g, next = G.steps.findIndex((s, i) => i >= Math.max(0, G.at) && isFight(s) && s.s < 2);
  return { n: G.n, kind: G.kind, place: D.places[G.kind].name, name: G.name, at: G.at, level: level(S), jobs: (G.jobs || []).map(jobWords), steps: G.steps.map((s, i) => { const veil = s.road && i > G.at && !((G.scout || 0) >= G.n), w = STEP_WORDS[veil ? 'road' : s.k], known = isFight(s) && (s.k === 'lord' || i === next || i <= G.at), E = known ? Fight.FOES[s.foe] : null;
    return { k: veil ? 'road' : s.k, sort: !veil && s.k === 'stall' ? sortOf(s.services[0]) : null, state: i < G.at ? 'done' : i === G.at ? 'now' : 'next', what: w[0], title: E ? s.called || E.name : w[0], text: known && s.k === 'fight' ? null : w[1], foe: E ? s.foe : null, lvl: E && i >= G.at ? grown(S) + RULES.up[s.k] : null, cards: E && i >= G.at ? cardsText(cardsOf(S, s.foe, s.k)) : null }; }) }; }

const api = { named, RULES, ORDERS, KIN, newRun, step, strip, level, points, idle, pools, foesOfEvent, isFight, dealStretch, extra, cardsOf, cardsText, JOBS, PAYS, NIGHTS, makeJob, jobWords, jobsNow, askerOf, paysOf };
if (node) module.exports = api; else root.Gauntlet = api;
})(typeof self !== 'undefined' ? self : this);
