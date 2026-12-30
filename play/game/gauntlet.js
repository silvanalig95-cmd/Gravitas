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
//             foe, term, called, spoils · services, mood · ids, local · night }
//   jobs = what you have promised: [{ id, until, .. }] (see JOBS) · bought { upgrade, remove }: how many of each you have paid for · dry, bare: stretches without a seller, fights without a card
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
  term: { fight: [0, 0, .25, .6], elite: [0, 0, 0, .35] },   // how often a condition lies on a fight, by the grade of the stretch (Land.TERM_ODDS)
  grade: n => n <= 2 ? 1 : n <= 4 ? 2 : 3,              // Quiet, Dangerous, Deadly: how good the pay is, which enemies and events may come
  prize: n => Math.min(3, 1 + Math.floor((n - 1) / 2)), // the prize of a fight, as on the map (Land.pays)
  lordStage: n => n < 2 ? 2 : n < 4 ? 3 : 4,            // the hardest lord that may wait at the end of a stretch
  // what comes between the fights: how often, against each other, and what a stretch without a trader or a service may be followed by
  road: { market: 2.4, stall: 2.8, doors: 3, event: 3, job: 2.6 }, dry: 2,
  // what a fight pays beside its coin, against each other. Two fights in a row may go without a card, a third may not
  spoils: { fight: { cards: 4, coin: 2.5, gear: .8, lesson: 1.4, salve: 1.4 }, elite: { cards: 3.5, gear: 4, both: 1.2 } }, bare: 2,
  coin: { fight: .38, elite: .5, lord: .6, purse: 2.6 },  // the coin of a fight as a part of what the map pays, and how often that a purse holds
  salve: .25,                                           // the part of maximum Health that such a fight heals
  trophy: { fight: .3, elite: .6 },
  market: { least: 4, most: 7, stands: [.85, .6, .7] }, // how many offers, and how often the trader, the healer, and the one who works on your deck stand there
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
function dealService(G, r, services, sorts) { const last = G.market || [], all = sorts.flatMap(s => Land.sorts[s]).filter(id => D.services[id] && !last.includes(id)), own = sorts.flatMap(s => services[s] || []), common = sorts.map(s => Land.COMMON[s]).concat('tinker'); return weighted(r, all, id => own.includes(id) ? 4 : common.includes(id) ? 2 : .8); }
function dealMarket(G, r, services) { let there = RULES.market.stands.map(p => r() < p); while (there.filter(Boolean).length < 2) there[Math.floor(r() * 3)] = true; return G.market = SORTED.filter((x, i) => there[i]).map(sorts => dealService(G, r, services, sorts)); }
const dealStall = (G, r, services) => G.market = [dealService(G, r, services, SORTED[Math.floor(r() * 3)].concat(r() < .3 ? HEAL : []))];
const dealMood = r => { const x = r(), M = RULES.mood; return x < M.cheap[0] ? 'cheap' : x < M.cheap[0] + M.dear[0] ? 'dear' : null; };
// What the road brings next: nothing twice in a stretch, not what it brought last, and after two stretches without anybody who sells or mends, one that does
function dealRoad(G, r, had, last) { const sells = ['market', 'stall'], must = last && G.dry >= RULES.dry && !had.some(k => sells.includes(k)), l = Object.keys(RULES.road).filter(k => !had.includes(k) && k !== G.road && (!must || sells.includes(k))); return G.road = weighted(r, l.length ? l : sells, k => RULES.road[k]); }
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
    if (s.k === 'market' || s.k === 'stall') { s.services = s.k === 'market' ? dealMarket(G, r, K.services) : dealStall(G, r, K.services); s.mood = dealMood(r); }
    if (s.k === 'doors' || s.k === 'event') { s.ids = s.k === 'doors' ? dealEvents(G, r, 'door', 3, K.family, taken) : dealEvents(G, r, 'unknown', 1, K.family, taken);
      const evs = s.ids.map(id => D.events.find(e => e.id === id)); if (evs.some(e => foesOfEvent(e).includes('local'))) s.local = foe('fight', n > 1 ? 4 : 2); } }
  G.dry = had.some(k => k === 'market' || k === 'stall') ? 0 : (G.dry || 0) + 1; let fights = 0;
  for (const s of G.steps) if (s.k === 'fight' || s.k === 'elite') s.spoils = dealSpoils(G, r, s.k, n === 1 && s.k === 'fight' && fights++ < 2);
  { const all = Object.keys(NIGHTS), night = []; while (night.length < 2) { const x = weighted(r, all.filter(k => !night.includes(k)), k => NIGHTS[k].w); night.push(x); } G.steps[G.steps.length - 2].night = night; }
  G.at = -1; return G; }

// ---- a run ----
// Run.newRun sets out on the map when it was handed one (Run.use). This run does not: the map is put aside for the moment the character is made.
function newRun(seed, hero, o) { const w = D.world; let S; D.world = null; try { S = Run.newRun(seed, hero, { given: o && o.given }); } finally { D.world = w; }
  S.phase = 'gauntlet'; S.lvl = 0; S.g = { v: 1, seed: seed | 0, n: 0, kind: null, name: '', steps: [], at: -1, order: '', grade: 1, places: [], names: [], lords: {}, foes: {}, events: [], market: null, road: null, said: null, dry: 0, bare: 0, jobs: [], bought: { upgrade: 0, remove: 0 } };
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
function fightSheet(S, s) { const E = Fight.FOES[s.foe], T = s.term && D.terms.find(t => t.id === s.term), lvl = lvlOf(S, s.k), n = cardsOf(S, s.foe, s.k), met = !!(S.met || {})[s.foe], win = winOf(S, s);
  return { kind: 'event', g: 'fight', role: s.k, from: s.k === 'lord' ? `The lord of ${S.g.name}` : s.k === 'elite' ? 'A stronger enemy' : 'A fight', title: s.called || E.name, text: met ? E.habit || '' : '', flavour: E.line || LINES[s.k], who: E.fig || null, foe: s.foe, lvl, term: T ? T.id : null, cards: n, says: cardsText(n), pays: paysOf(S.g, s.k, s, lvl), win, jobs: jobsFor(S, s.k).map(jobWords), options: [opt('Fight', [], T ? T.rule : null)] }; }

// ---- jobs: somebody on the road asks for something, and pays for it if the next fight, or the one with the lord, goes the way it was asked ----
// `asks` is the rule in words. `until`: 'next' (your next fight of the stretch) or 'lord'. `ok` says after that fight whether it was kept (it is lost with any fight that is not won). `now` is what taking it does at once,
// `pays` what it gives when kept, with `gives` in words, `fine` what it does when lost. lvl and pace make the next enemy harder. `fits` leaves a job out where it makes no sense for the enemy that comes.
const JOBS = {
  quick: { w: 2, name: 'A Matter of Time', until: 'next', n: g => 3 + g, asks: J => `Win your next fight within ${J.n} rounds.`, ok: (S, F, how, J) => F.round <= J.n, coin: g => 12 + 8 * g },
  whole: { w: 2, name: 'Come Back Whole', until: 'next', n: g => 5 + g, asks: J => `End your next fight with no more than ${J.n} Health less than you began it with.`, ok: (S, F, how, J) => J.body - S.me.body <= J.n, pays: () => [['upgrade', { n: 1 }]], gives: () => 'You upgrade a card of your choice.' },
  stake: { w: 1.5, name: 'A Bet on Yourself', until: 'next', n: g => 7 + g, stake: g => 10 + 5 * g, asks: J => `You stake ${J.stake} coin now. End your next fight with no more than ${J.n} Health less than you began it with.`, ok: (S, F, how, J) => J.body - S.me.body <= J.n, coin: g => Math.round(2.6 * (10 + 5 * g)) },
  slay: { w: 1.5, name: 'No Ransom', until: 'next', fits: E => E.breakAt > 0, asks: () => 'Slay your next enemy. If the enemy breaks and you let it go, the job is lost.', ok: (S, F, how) => how === 'slain', pays: (g) => [['cards', { n: 3, tier: [1, Math.min(3, g + 1)], title: 'What the job pays' }]], gives: () => 'You choose 1 of 3 cards, Uncommon or better.' },
  spare: { w: 1.5, name: 'Alive, If You Can', until: 'next', fits: E => E.breakAt > 0, asks: () => 'Win your next fight without slaying the enemy: it must break.', ok: (S, F, how) => how === 'broke', coin: g => 16 + 8 * g },
  harder: { w: 1.5, name: 'The Worse of the Two', until: 'next', lvl: 2, asks: () => 'Your next enemy is 2 levels higher. Win that fight.', ok: () => true, pays: g => [['gears', { n: 2, tier: [g > 1 ? 1 : 0, Math.min(3, g + 1)], title: 'What the job pays' }]], gives: () => 'You choose 1 of 2 pieces of gear.' },
  crowd: { w: 1.5, name: 'They Bring Friends', until: 'next', pace: 1, asks: () => 'Your next enemy plays 1 more card each round. Win that fight.', ok: () => true, pays: g => [['cards', { n: 3, tier: [1, Math.min(3, g + 1)], lift: 1, title: 'What the job pays' }]], gives: () => 'You choose 1 of 3 cards, Uncommon or better.' },
  box: { w: 1.5, name: 'A Sealed Box', until: 'lord', now: [['burden', 'doubt', 1]], asks: () => 'Carry a sealed box until the lord of this stretch is beaten. For as long, a **Doubt** is in your deck.', ok: () => true, pays: (g, coin) => [['mend', 'doubt', 1], ['coin', coin]], coin: g => 24 + 10 * g, gives: J => `${J.coin} coin, and the Doubt is taken from your deck.` },
  loan: { w: 1.2, name: 'Money Now', until: 'lord', coinNow: g => 18 + 10 * g, asks: J => `You get ${J.now} coin now. When the lord of this stretch is beaten, you pay back ${J.back}. If you have less, you lose all your coin and a **Debt** is added to your deck.`, ok: () => true, gives: () => null },
  lord: { w: 1.5, name: 'His Head by Nightfall', until: 'lord', n: g => 6 + g, asks: J => `Beat the lord of this stretch within ${J.n} rounds.`, ok: (S, F, how, J) => F.round <= J.n, pays: g => [['gears', { n: 2, tier: [1, Math.min(3, g + 1)], title: 'What the job pays' }]], gives: () => 'You choose 1 of 2 pieces of gear, Uncommon or better.' } };
const ASKING = ['A man with a cart and no horse has work, and no questions.', 'Two of them wait where the road narrows. They would rather pay than go themselves.', 'She has heard which way you are going. She has something for you to do there.', 'It is written on a board, in three hands. Somebody has crossed out the first price.', 'He counts it out before you have said yes.'];
function makeJob(S, id) { const J = JOBS[id], g = S.g.grade, o = { id, until: J.until }; if (J.n) o.n = J.n(g); if (J.stake) o.stake = J.stake(g); if (J.coin) o.coin = J.coin(g); if (J.lvl) o.lvl = J.lvl; if (J.pace) o.pace = J.pace; if (J.coinNow) { o.now = J.coinNow(g); o.back = Math.round(o.now * 1.4); } return o; }
const jobWords = J => { const K = JOBS[J.id]; return { name: K.name, asks: K.asks(J), gives: K.gives ? K.gives(J) : `${J.coin} coin.` }; };
const jobsFor = (S, k) => (S.g.jobs || []).filter(J => J.until === 'next' || k === 'lord'), jobNow = S => (S.g.jobs || []).find(J => J.lvl || J.pace) || null;
function jobSheet(S, s) { const G = S.g, r = dice(G.seed, `job ${G.n} ${G.at}`), next = G.steps.slice(G.at + 1).find(isFight), E = Fight.FOES[next.foe], have = (G.jobs || []).map(J => J.id), l = Object.keys(JOBS).filter(k => !have.includes(k) && !(G.asked || []).includes(k) && (!JOBS[k].fits || JOBS[k].fits(E)) && (JOBS[k].until !== 'next' || next.k !== 'lord') && !((JOBS[k].lvl || JOBS[k].pace) && jobNow(S))), two = [];
  while (two.length < 2 && l.length) { const k = weighted(r, l, k => JOBS[k].w); two.push(k); l.splice(l.indexOf(k), 1); } G.asked = two;
  return { kind: 'event', g: 'job', from: 'A job', title: 'Work on the Road', text: ASKING[Math.floor(r() * ASKING.length)], who: null, options: two.map(k => { const J = makeJob(S, k), W = jobWords(J); return opt(W.name, [['job', J]], W.asks + (W.gives ? `\n**If you keep it:** ${W.gives}` : ''), J.stake ? { need: { coin: J.stake } } : undefined); }).concat(opt('Walk on', [], 'You take no job')) }; }
Run.ALSO.fx.job = (S, [, J], out) => { const G = S.g, K = JOBS[J.id]; if (!G) return; (G.jobs = G.jobs || []).push(Object.assign({ body: S.me.body }, J)); if (J.stake) Run.apply(S, [['coin', -J.stake]], out); if (J.now) Run.apply(S, [['coin', J.now]], out); if (K.now) Run.apply(S, K.now, out); };
Run.ALSO.after.push((S, F, how, c, out) => { const G = S.g; if (!G) return; const s = G.steps[G.at]; if (!isFight(s) || !(G.jobs || []).length) return; const won = how === 'slain' || how === 'broke', due = G.jobs.filter(J => J.until === 'next' || s.k === 'lord'); G.jobs = G.jobs.filter(J => !due.includes(J));
  for (const J of due) { const K = JOBS[J.id]; if (J.id === 'loan') { const short = S.me.coin < J.back; out.push({ say: short ? 'The lender has come for his money, and you do not have it.' : 'The lender has come for his money.' }); Run.apply(S, [['coin', -J.back]].concat(short ? [['burden', 'debt', 1]] : []), out); continue; }
    if (won && K.ok(S, F, how, J)) { out.push({ say: `You have done the job: ${K.name}.` }); Run.apply(S, K.pays ? K.pays(G.grade, J.coin) : [['coin', J.coin]], out); } else out.push({ say: `The job is lost: ${K.name}.` }); } });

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
function offersOf(S, id) { const sort = sortOf(id), T = Run.company.things(S); if (!D.services[id] || T.some(G => (G.refuses || []).includes(sort))) return []; const shift = T.reduce((t, G) => t + ((G.sorts || {})[sort] || 0), 0);
  return Run.serviceOffers(S, id).filter(o => !(o.fx && o.fx.some(e => (e[0] === 'gear' && D.mapOnly.includes(e[1])) || e[0] === 'reveal'))).map(o => shift && o.price ? Object.assign(o, { price: Math.max(1, Math.ceil(o.price * (100 + shift) / 100)) }) : o); }
// the prices of a sheet: a fifth more with each stretch, low or high by the mood of the place, and more for each upgrade and removal you have bought in this run
const MOOD = { cheap: 'Prices are low here today.', dear: 'Prices are high here today.' };
function priced(S, s, l) { const G = S.g, by = RULES.price(G.n) * (s.mood ? RULES.mood[s.mood][1] : 1); for (const o of l) { const work = o.ware ? null : upgrades(o) ? 'upgrade' : removes(o) ? 'remove' : null; if (work) Object.assign(o, { work, once: true }); if (o.price) o.price = Math.max(1, Math.round(o.price * by) + (work ? RULES.dearer * (G.bought[work] || 0) : 0)); } return l; }
const wareOf = (S, tier) => { const c = Run.drawCards(S, { n: 1, tier })[0]; return c ? { ware: 'card', id: c.id, price: Run.cardPrice(c), once: true } : null; };
const byGear = l => l.sort((a, b) => (b.ware === 'gear') - (a.ware === 'gear')), usable = (S, o) => !(o.need && Run.lack(S, { need: Object.assign({}, o.need, { coin: undefined }) }));
function marketSheet(S, s) { const G = S.g, out = [], rich = G.grade, of = f => s.services.filter(id => f(sortOf(id))).flatMap(id => offersOf(S, id)).filter(o => usable(S, o)), trade = of(x => x === 'trader'), rest = of(x => x !== 'trader'), rnd = n => Math.floor(Fight.rand(S) * n);
  const add = o => { if (o && out.length < RULES.market.most && !(o.ware === 'gear' && out.filter(x => x.ware === 'gear').length > 1) && !out.some(x => x.ware ? x.ware === o.ware && x.id === o.id : x.label === o.label)) out.push(o); }, some = l => l.length ? l.splice(rnd(l.length), 1)[0] : null, tiers = rich > 2 ? [[1, 2], [1, 3]] : rich > 1 ? [[0, 2], [1, 2]] : [[0, 1], [0, 2]];
  // a trader: 1 to 3 cards, 0 to 2 pieces of gear, and one thing more. The others: what they have, by chance, up to three things each
  if (s.services.some(id => sortOf(id) === 'trader')) { const cards = 1 + rnd(3), gear = rnd(3), own = k => trade.filter(o => o.ware === k); for (const o of own('card').slice(0, rich > 1 ? 1 : cards)) add(o); for (let i = 0; i < 9 && out.filter(o => o.ware === 'card').length < cards; i++) add(wareOf(S, tiers[i % 2]));
    for (const o of own('gear').slice(0, gear)) add(o); add(some(trade.filter(o => !o.ware))); }
  for (const id of s.services) if (sortOf(id) !== 'trader') { const l = rest.filter(o => offersOf(S, id).some(x => x.label === o.label && x.ware === o.ware)); for (let i = 0, n = 2 + rnd(2); i < n; i++) add(some(l)); }
  if (out.length < RULES.market.least) for (let i = 0; i < 6 && out.length < RULES.market.least; i++) add(some(rest) || wareOf(S, [0, 2]));
  const names = s.services.map(id => D.services[id].name.replace(/^The /, 'the ')), line = `Here ${names.length === 1 ? 'stands' : 'stand'} ${names.length > 1 ? names.slice(0, -1).join(', ') + (names.length > 2 ? ',' : '') + ' and ' : ''}${names[names.length - 1]}.`;
  return { kind: 'shop', g: 'market', title: 'The market', line: line + (s.mood ? ' ' + MOOD[s.mood] : ''), who: s.services.map(id => D.services[id].who).find(Boolean) || null, service: null, offers: byGear(priced(S, s, out)) }; }
// one keeper by the road, with what he has
function stallSheet(S, s) { const id = s.services[0], V = D.services[id], l = offersOf(S, id).filter(o => usable(S, o)); if (!l.length) return null; return { kind: 'shop', g: 'stall', title: V.name || 'A service', line: (V.line || '') + (s.mood ? ' ' + MOOD[s.mood] : ''), who: V.who || null, service: id, offers: byGear(priced(S, s, l)) }; }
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
    if (isFight(s)) { if (s.s === 0) { s.s = 1; lay(S, fightSheet(S, s)); } else if (s.s === 1) { s.s = 2; G.said = null; for (const J of G.jobs) J.body = S.me.body; S.pending = { n: { type: s.k === 'lord' ? 'boss' : 'fight', foe: s.foe, lvl: lvlOf(S, s.k), term: s.term || null, terms: withTerms(extra(S, s.foe, s.k, jobNow(S)), ((D.terms || []).find(t => t.id === s.term) || {}).terms), pays: paysOf(G, s.k, s, lvlOf(S, s.k)), win: winOf(S, s), called: s.called || null, asked: true } }; Run.advance(S); } else on(S); continue; }
    if (s.s === 1) { if (s.k !== 'camp') { if (S.last && S.last.sheet === 'service' && S.last.left) for (const o of S.last.offers || []) if (o.used && o.work) G.bought[o.work] = (G.bought[o.work] || 0) + 1; on(S); continue; }
      if (S.last && S.last.sheet === 'deck' && S.last.id == null) { S.last = null; lay(S, campSheet(S)); continue; }                                 // no card was chosen: the night is still there
      if (S.last && S.last.sheet === 'deck') G.said = (S.note || []).slice(); on(S); continue; }
    s.s = 1; if (s.k === 'camp') lay(S, campSheet(S)); else if (s.k === 'market' || s.k === 'stall') { atMarket(S); const m = s.k === 'market' ? marketSheet(S, s) : stallSheet(S, s); if (m) lay(S, m); } else if (s.k === 'job') lay(S, jobSheet(S, s)); else roadSheet(S, s); }
  return done; }
const on = S => { S.g.at++; }, lay = (S, modal) => { S.modal = modal; };

// ---- for the page ----
// The stretch in one row: { n, kind, place (the name of the kind), name, at, steps: [{ k, state: 'done' | 'now' | 'next', title, foe }], level }. The enemy of the next fight and the lord are named, the others are not.
const STEP_WORDS = { fight: ['A fight', 'You see who it is when it is the next fight.'], elite: ['A stronger enemy', 'The enemy is 1 level above the others. A win pays more coin, and better cards or gear.'], market: ['A market', 'Two or three who sell or mend.'],
stall: ['A keeper by the road', 'Somebody who sells or mends.'], job: ['A job', 'Somebody asks for something, and pays for it.'],
  doors: ['Three doors', 'You open one of them, or none.'], event: ['Something happens', 'You choose what to do.'], road: ['On the road', 'Something waits here: a market, a keeper, doors, a job, or whatever else comes your way. You see what it is when you get there.'],
  camp: ['Camp', 'The night before the lord. You rest, or do one of two other things.'], lord: ['The lord', 'The end of this stretch. After a win you heal a quarter of your maximum Health and regain all your Nerve.'] };
function strip(S) { const G = S.g, next = G.steps.findIndex((s, i) => i >= Math.max(0, G.at) && isFight(s) && s.s < 2);
  return { n: G.n, kind: G.kind, place: D.places[G.kind].name, name: G.name, at: G.at, level: level(S), jobs: (G.jobs || []).map(jobWords), steps: G.steps.map((s, i) => { const veil = s.road && i > G.at, w = STEP_WORDS[veil ? 'road' : s.k], known = isFight(s) && (s.k === 'lord' || i === next || i <= G.at), E = known ? Fight.FOES[s.foe] : null;
    return { k: veil ? 'road' : s.k, sort: !veil && s.k === 'stall' ? sortOf(s.services[0]) : null, state: i < G.at ? 'done' : i === G.at ? 'now' : 'next', what: w[0], title: E ? s.called || E.name : w[0], text: known && s.k === 'fight' ? null : w[1], foe: E ? s.foe : null, lvl: E && i >= G.at ? grown(S) + RULES.up[s.k] : null, cards: E && i >= G.at ? cardsText(cardsOf(S, s.foe, s.k)) : null }; }) }; }

const api = { named, RULES, ORDERS, KIN, newRun, step, strip, level, points, idle, pools, foesOfEvent, isFight, dealStretch, extra, cardsOf, cardsText, JOBS, NIGHTS, makeJob, paysOf };
if (node) module.exports = api; else root.Gauntlet = api;
})(typeof self !== 'undefined' ? self : this);
