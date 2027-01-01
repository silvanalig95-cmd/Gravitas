// Gravitas, EXPANSION 6b: the stories and the states of the map in the Gauntlet.
//
// 1. THE ORDEAL. The stories are those of the map (data/stories/), read by the same rules (ordeal.js), on another ground: the steps of a stretch in place of the sites of a land. No story is known by name here.
//    · A place of a story stands on the strip, in the place of a step: of a fight where its scene may end in one, of a market's look, a door, or an event where not. What the scene says is settled there, and the fight of a story is the fight of that step.
//    · What happens on the way (a beat) comes in the place of an event, of a fight, or before a camp. Nobody knows when.
//    · Its rules hold while it lasts. Words or numbers that need a second form for the Gauntlet stand in the story itself, under `g` (data/stories/README.md, "The Gauntlet").
//    · What you do not know, an enemy tells you whom you let go, once in each stretch.
//    Everything a run keeps of it lies in S.g.ordeal, in the form ordeal.js has on the map, and besides: at (the part of the story where you stand), read (what was read), next: { n: stretch }, tell (what a rule did, until a sheet says it),
//    news (what a choice brought). A step that belongs to the story has `o6`: { part, i: the story } or { beat: 1 }, and { fight, terms, up } once its fight was chosen.
//    A run without S.g.ordeal plays as it did.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Fight = node ? require('./fight.js') : root.Fight, Run = node ? require('./run.js') : root.Run, G = node ? globalThis.GAUNTLET_API || require('./gauntlet.js') : root.Gauntlet, OD = node ? require('./ordeal.js') : root.Ordeal, X = node ? require('./data/x6b.js') : root.X6B;
const { D } = Run, { MORE, HOOK, dice, weighted, pick, lay, opt } = G, T = X.TUNE, arr = x => x == null ? [] : [].concat(x), C = () => Fight.CARDS, at = S => S.g.steps[S.g.at], low = s => String(s).replace(/^The /, 'the ');

// ======== the stories as the Gauntlet tells them ========
// Anything in a story that has `g` is taken with what stands in `g` laid over it; `g: false` leaves it out. "{chapel}, 3 days away" becomes "{chapel}, in the next stretch".
const formOf = X.form;   // stands in data/x6b.js, so that check-stories.js reads a story in the same way
const forms = new WeakMap(); let all = null, allOf = null;
function stories() { if (allOf !== D.stories) { allOf = D.stories; all = {}; } for (const id in allOf || {}) { const Y = allOf[id]; let F = forms.get(Y); if (!F) forms.set(Y, F = formOf(Y)); all[id] = F; } return all; }

// ======== the ground ========
const own6 = S => S.g.o6 || (S.g.o6 = { hunters: [] }), O = S => S.g && S.g.ordeal || null, here = S => O(S).at || '@', stretchOf = (S, n) => n === S.g.n ? 'in this stretch' : n === S.g.n + 1 ? 'in the next stretch' : `in stretch ${n}`;
// Somebody comes after you for what you did (data/ways.js, HUNTERS: who comes for what), in the place of a fight. Never two at once: whoever is after you already comes 1 level higher for it.
// Part 6a (x6a.js) has one pursuer for the whole run, who can be paid or talked to. Where it is there, everybody is sent through its `cause`, and for certain, because the choice has said so. Without it he stands in S.g.o6.hunters, and comes in the next stretch, 1 level above the others
const people6 = S => G.X6A && G.X6A.cause && G.X6A.x6 && !G.X6A.x6(S).plain ? G.X6A : null, onRoad = S => S.g.steps.find((s, i) => i >= S.g.at && s.s !== 2 && s.o6 && s.o6.hunter);
const pursuer = S => { const A = people6(S), h = A && A.x6(S).hunt, x = own6(S).hunters[0], s = onRoad(S); return h ? h.id : x ? x.foe : s ? s.foe : null; }, comes = id => { const f = Fight.FOES[id]; return [f.name, f.plural ? 'come' : 'comes', f.plural ? 'are' : 'is']; };
function hunt(S, why, did, out) { const A = people6(S), was = pursuer(S), o = own6(S); if (was) { const [n, c, is] = comes(was); o.spur = (o.spur || 0) + 1; out.push({ say: `${n} ${is} after you already, and ${c} 1 level higher for this.`, ordeal: 1 }); return; } o.spur = 0;
  if (A) { const h = A.RULES.hunt, { p, apart } = h, kind = A.DATA.HUNT.causes[why] ? why : 'foul'; h.p = { [kind]: 1 }; h.apart = 0; try { A.cause(S, kind, { did }, out); } finally { h.p = p; h.apart = apart; } return; }
  const H = ((D.ways || {}).HUNTERS || []).filter(h => h.for.includes(why) && Fight.FOES[h.id] && G.stands(h.id, 3)), r = dice(S.g.seed, `o6 hunted ${S.g.n} ${why}`); if (!H.length) return; const h = pick(r, H), [n, c] = comes(h.id); o.hunters.push({ foe: h.id, n: S.g.n + 1, did: did || null }); out.push({ say: `${n} ${c} after you for this, in the next stretch.`, ordeal: 1 }); }
// nobody is after you any more, and whoever stood there before stands there again
function callOff(S) { const A = people6(S), o = own6(S), x = A && A.x6(S), back = (s, was) => { s.foe = was || s.foe; s.up = 0; }; o.hunters = []; o.spur = 0; for (const s of S.g.steps) if (s.o6 && s.o6.hunter && !s.s) { back(s, s.o6.was); delete s.o6; } if (x && x.hunt) { if (A.away) A.away(S, 'sent'); else { x.was.push(x.hunt.id); x.hunt = null; x.ended = S.g.n; x.up = 0; for (const s of S.g.steps) if (s.g6 && s.g6.kind === 'hunt' && !s.s) { back(s, s.g6.was); delete s.g6; } } } }
// where you are while something happens among people: in a village that has a name, and not in the name of a road
const inVillage = S => { const v = O(S).village; return v && v[0] === GR.moves(S) ? v[1] : null; };
function offer(S, q, x) { const o = O(S), N = now(S); o.village = null; if (q.when === 'town' || (x && x.after === 'gone')) o.village = [GR.moves(S), pick(dice(S.g.seed, `o6 village ${S.g.n} ${S.g.at}`), X.NAMES.village.filter(k => !Object.values((N || {}).names || {}).includes(k)))]; if (x) { o.later = o.later.filter(y => !(y.s === x.i && y.id === x.after)); o.ask = { b: x.after, s: x.i, x: 1 }; } else I.offer(S, q); return openNow(S); }
const placedAt = (S, part) => S.g.steps.findIndex((s, i) => i >= Math.max(0, S.g.at) && s.o6 && s.o6.part === part && !s.o6.done);
const GR = {
  stories,
  site: (S, id) => { const o = O(S), q = id === '@' || !o.now ? null : (stories()[o.now.i].cast || {})[id], kind = q ? q.place : 'road'; return { kind: ['town', 'village', 'city'].includes(kind) ? 'town' : kind === 'crossing' || kind === 'road' ? kind : 'service', sub: kind, name: (o.now && o.now.names || {})[id] || inVillage(S) || S.g.name }; },
  at: here, moves: S => (S.g.passed || 0) + Math.max(0, S.g.at), day: S => S.g.n,
  far: (S, id) => { const i = placedAt(S, id); if (here(S) === id) return 'where you stand'; if (i >= 0) return i <= S.g.at + 1 ? 'at the next step' : `${i - S.g.at} steps from here`; return spotFor(S, id) ? 'in this stretch' : 'in the next stretch'; },
  away: (S, id) => here(S) === id ? 0 : (i => i >= 0 ? i - S.g.at : 20)(placedAt(S, id)),
  casting: (S, Y) => Object.fromEntries(Object.keys(Y.cast || {}).map(k => [k, k])),
  // the places of a story get their names when it begins
  show: S => { const o = O(S), N = o.now; if (!N || N.names) return; const r = dice(S.g.seed, `o6 names ${o.n}`), used = []; N.names = {}; for (const [k, q] of Object.entries(stories()[N.i].cast || {})) { const l = (X.NAMES[q.place] || X.NAMES.town).filter(x => !used.includes(x) && !S.g.names.includes(x)); const x = pick(r, l); used.push(x); N.names[k] = x; } },
  trouble: () => [],   // x6b-land.js says which state this land is in
  asked: S => { const s = at(S); return s && s.o6 && s.o6.fight && s.s === 2 ? s.o6.fight : null; },
  // the fight of a story stands in the place of the fight of this step; where there is none, it is a fight more, as one that an event leads to
  fight: (S, f, more) => { const q = f.q, s = at(S), own = Object.assign({ last: !!q.last, win: q.win || null, yield: q.yield || null }, q.hold ? { hold: q.hold } : null, q.late ? { late: q.late } : null, more), slot = s && s.s === 0 && s.o6 && G.isFight(s);
    if (!slot) { const t = G.joined([G.extra(S, q.foe, 'fight'), ...G.hook('terms', S, { k: 'event', foe: q.foe, last: own.last }), ...MORE.terms.map(g => g(S, { k: 'event', foe: q.foe, o6: { fight: own } })).filter(Boolean), f.terms]); S.pending = { n: { type: 'fight', foe: q.foe, name: f.name, lvl: Math.max(0, G.grown(S) + f.up), terms: t, pays: q.hold ? { coin: [0, 0], cards: null } : null, asked: true, ordeal: own } }; return; }
    if (s.k !== 'lord') G.X4F.clear(S, s); if (q.last && s.k === 'fight') { s.k = 'elite'; if (s.spoils === 'coin' || s.spoils === 'salve') s.spoils = 'gear'; }   // the last enemy of an Ordeal pays as a stronger one does
    Object.assign(s, { foe: q.foe, called: f.name || null, term: null, s: 1 }); Object.assign(s.o6, { fight: own, terms: f.terms, up: f.up }); },
  // somebody who comes later: in the next stretch, or the one after it
  later: (S, N, e) => { const r = dice(S.g.seed, `o6 later ${O(S).n} ${S.g.n}`); O(S).later.push({ s: N.i, id: e[1], n: S.g.n + 1 + (r() < T.laterTwo ? 1 : 0) }); },
  hunted: (S, N, e, out) => hunt(S, e[1], (e[2] || {}).did, out),
  shut: (S, N, e, out) => { O(S).shut = (O(S).shut || 0) + 1; out.push({ say: 'At the next market, only one of them trades with you.', ordeal: 1 }); },
  // the moments that only the Gauntlet has (data/stories/README.md): slain, let, long, strong, and renown, which is a stronger enemy or a lord beaten
  fought: (S, how, rounds, out) => { const s = at(S) || {}, k = s.s === 2 ? s.k : null, won = how === 'slain' || how === 'broke'; if (!won) return; I.befalls(S, how === 'slain' ? 'slain' : 'let', out); if (rounds > T.long) I.befalls(S, 'long', out); if (how === 'slain' && k === 'elite' && !(s.o6 && s.o6.fight)) I.befalls(S, 'strong', out); if (k === 'elite' || k === 'lord') I.befalls(S, 'renown', out);
    // whoever is let go tells what they know: one wrong answer less, once in each stretch
    const N = now(S); if (how === 'broke' && N && N.t && !N.past && !I.known(N) && N.told6n !== S.g.n && !(s.o6 && s.o6.fight && s.o6.fight.last)) { N.told6n = S.g.n; I.run(S, [['clue']], out, 'let', {}); } },
  once: (S, r) => { const N = now(S), i = I.rules(S).indexOf(r), l = N.once = N.once || {}; if (l[i] === S.g.n) return false; l[i] = S.g.n; return true; },
  // a round of places: whoever was given enough brings you something to eat at your next camps, and of those who were not, somebody comes
  rounds: (S, N, fed, out) => { const o = O(S), n = fed.filter(Boolean).length, lost = fed.length - n; if (n) o.beds = (o.beds || 0) + n; if (lost && (stories()[N.i].after || {}).gone) o.later.push({ s: N.i, id: 'gone', n: S.g.n + 1 }); },
};
const bare = S => S.me.body > 0, E = { D, Fight, ground: GR, LIVING: null, worldOf: () => null, room: S => 1 + Math.floor((S.me.attr.presence || 0) / 2) + ((S.me.kit || {}).room || 0) - S.me.followers.length, lack: Run.lack, learn: () => {}, refresh: Run.refresh, push: Run.push, won: how => how === 'slain' || how === 'broke', idleNow: () => true, levelNow: S => G.grown(S), apply: (S, fx, out) => Run.apply(S, fx, out), fightOver: Run.fightOver };
const own = { campWork: S => O(S) && O(S).watch === S.g.n ? [{ on: 'watch', opts: [] }] : [] }, A = OD.attach(E, own), I = A.inner, now = S => I.nowOf(S), story = S => now(S) ? stories()[now(S).i] : null;
own.ordealHook = (k, a, b) => { if (Run.ordealHook) Run.ordealHook(k, a, b); };

// ---- what a step of a story is, seen from the strip ----
const choicesOf = q => q.choices || [], fights = q => choicesOf(q).some(o => o.fight), lastly = q => choicesOf(q).some(o => o.fight && o.fight.last);
// what a way without a fight costs, where a fight stands beside it: coin, Health, Nerve, a card, something of the story, or what the story counts
const costly = o => !!o.fight || o.costs === true || (o.fx || []).some(e => ['burden', 'harder', 'unfollow', 'loseGear', 'curse', 'rests', 'forget', 'later', 'hunted', 'shut'].includes(e[0]) || (['coin', 'body', 'nerve', 'max', 'measure'].includes(e[0]) && (e[1] === 'all' || e[1] < 0)) || ['lose', 'give', 'sell'].includes(e[0]));
const slotOf = q => fights(q) && choicesOf(q).every(costly) ? 'fight' : 'road';
const free = (S, s) => !s.s && !s.back && !s.r4 && !s.new && !s.gate && !s.quiet && !s.pair && !s.sure && !s.o6 && !s.g6 && s.spoils !== 'gift';
// the steps that can give way, from step `from` on. No stretch loses its only seller
function spots(S, kind, from, last) { const g = S.g, l = g.steps.map((s, i) => i).filter(i => i >= from && free(S, g.steps[i])), K = i => g.steps[i].k; if (kind === 'fight') { const of = k => l.filter(i => K(i) === k && !(g.n === 1 && i < 2)), F = of('fight'), calm = F.filter(i => !g.steps[i].alt); if (last && of('elite').length) return of('elite'); return calm.length ? calm : F.length ? F : last ? [] : []; }
  const sells = g.steps.filter((s, i) => ['market', 'stall'].includes(s.k) && !s.o6 && !s.g6).length; return l.filter(i => ['event', 'doors', 'job'].includes(K(i)) || (K(i) === 'stall' && sells > 1)); }
function spotFor(S, part) { const N = now(S), Y = story(S); if (!N || S.g.at >= S.g.steps.length) return false; const q = Object.values(Y.steps).find(q => arr(q.at).includes(part)) || {}, d = ((Y.cast || {})[part] || {}).days, far = d ? Math.floor((d[0] + d[1]) / 2 * T.far) : 0; return spots(S, slotOf(q), S.g.at + Math.max(T.near, arr(I.stepOf(N).at).includes(part) ? 0 : far)).length > 0; }
// the places you are to go to now are put on the strip. What no longer belongs there is taken off it, and the step is what it was
// Where a step has several places and none of them must be seen (`done`), each comes once; `most`: so many of them come, the last one always
function wanted(S) { const o = O(S), N = now(S); if (!N) return []; const q = I.stepOf(N), l = I.goals(S).map(x => x.site).filter(k => k !== o.at); if (!q.done || l.length < 2) return l; const all = arr(q.at), r = dice(S.g.seed, `o6 ways ${o.n} ${N.s}`), skip = (N.skip || {})[N.s] || []; let come = all.slice(); if (q.most && !(N.again || {})[N.s]) { const end = come.pop(); while (come.length > q.most - 1) come.splice(Math.floor(r() * come.length), 1); come.push(end); } else if (!q.most) { const key = k => dice(S.g.seed, `o6 ways ${o.n} ${N.s} ${k}`)(); come.sort((a, b) => key(a) - key(b)); } const left = come.filter(k => l.includes(k) && !skip.includes(k)); return left.length ? left : q.most ? [all[all.length - 1]] : l; }
const passed = (S, k) => { const N = now(S); if (!N || !I.stepOf(N).done) return; N.skip = N.skip || {}; const q = I.stepOf(N), all = arr(q.at); if (q.most && k === all[all.length - 1]) { N.skip[N.s] = []; (N.again = N.again || {})[N.s] = 1; return; } (N.skip[N.s] = N.skip[N.s] || []).push(k); };
function place(S) { const o = O(S), g = S.g, N = now(S), want = wanted(S); for (const s of g.steps) if (s.o6 && s.o6.part && !s.s && !s.o6.done && !(N && s.o6.i === N.i && want.includes(s.o6.part))) delete s.o6; if (!N || g.at >= g.steps.length) return;
  const q = I.stepOf(N), kind = slotOf(q), last = lastly(q), r = dice(g.seed, `o6 place ${g.n} ${o.n} ${N.s} ${want.join()}`); let from = Math.max(g.at + T.near, 1, ...g.steps.map((s, i) => s.o6 && !s.o6.done && i > g.at ? i + 2 : 0));
  const L = g.steps[g.steps.length - 1];
  // a day on the map is a step here: what lies six days away there is not met before the sixth step
  if (N.goal !== N.s) { N.goal = N.s; N.since = GR.moves(S); } const base = GR.moves(S) - Math.max(0, g.at), dist = k => { const d = ((story(S).cast || {})[k] || {}).days; return d ? N.since + Math.floor((d[0] + d[1]) / 2 * T.far) - base : 0; };
  for (const k of want) { if (placedAt(S, k) >= 0) continue; if (q.done || q.each ? want.indexOf(k) === 0 && !(N.skip || {})[N.s] : true) from = Math.max(from, dist(k)); if (last && g.at < 0 && lordly(S, q, L)) { takeLord(S, q, L, k); continue; }
    let l = spots(S, kind, from, last), i = l.length ? l[Math.floor(r() * Math.min(l.length, 2))] : null;
    if (i == null && kind === 'road') { l = g.steps.map((s, i) => i).filter(i => i >= from && !g.steps[i].s && g.steps[i].o6 && (g.steps[i].o6.lead || g.steps[i].o6.deed)); if (l.length) i = l[0]; }   // a lead, or what can be done about the state of the land, gives way
    if (i == null && kind === 'road' && ((N.waits || 0) >= 1 || g.n - N.d0 > 1)) { l = g.steps.map((s, i) => i).filter(i => i >= from && free(S, g.steps[i]) && g.steps[i].k === 'fight'); if (l.length) { g.steps[i = l[0]].o6 = { part: k, i: N.i, before: 1 }; from = i + 2; continue; } }   // where the road has nothing else, it stands before a fight
    if (i == null) break; g.steps[i].o6 = { part: k, i: N.i }; from = i + 2; } }
// the last enemy of a story who is of the kind that holds a land holds the end of this stretch
const lordly = (S, q, L) => { const f = choicesOf(q).map(o => o.fight), g = S.g; return f.length > 0 && f.every(x => x && x.last && x.foe === f[0].foe && !x.hold) && (Fight.FOES[f[0].foe] || {}).role === 'boss' && L.k === 'lord' && !L.r4 && !L.new && !L.back && !L.other && !L.o6 && !['hunt', 'two'].includes(g.shape) && !String(g.shape).startsWith('g4-') && !(g.g4 && g.g4.st && (g.g4.st.ready || g.g4.st.rule === 'g4-worst')) && !g.steps.some(s => s.k === 'hunt'); };
function takeLord(S, q, L, part) { const g = S.g, f = choicesOf(q)[0].fight; if (g.lords[L.foe]) g.lords[L.foe]--; Object.assign(L, { foe: f.foe, called: f.name ? I.fill(S, f.name) : null, o6: { part, i: now(S).i, lord: 1 } }); }

// ======== what comes, and when ========
// a beat that may come now: of those drawn for this story. kind: 'camp', 'fight' (it takes the place of one), or 'road'
const kindOfBeat = q => q.when === 'night' || q.when === 'camp' ? 'camp' : slotOf(q), ORDER = { start: 0, half: 1, near: 3 };
const tells = q => choicesOf(q).some(o => (o.fx || []).some(e => e[0] === 'clue' || e[0] === 'answer'));
function beatFor(S, kind, sure) { const N = now(S); if (!N) return null; const l = (story(S).beats || []).filter(q => (!sure || q.always) && N.r.includes(q.id) && !N.seen.includes(q.id) && kindOfBeat(q) === kind && (!q.if || I.holds(S, q.if)) && (q.any || !N.past) && !(q.when === 'near' && !(I.goals(S).some(x => placedAt(S, x.site) >= 0))) && !(!q.always && I.known(N) && tells(q)) && choicesOf(q).some(o => (!o.if || I.holds(S, o.if)) && !I.whyNot(S, o)));
  return l.sort((a, b) => (ORDER[a.when] == null ? 2 : ORDER[a.when]) - (ORDER[b.when] == null ? 2 : ORDER[b.when]) || !!b.always - !!a.always)[0] || null; }
// a fight of this stretch that a beat may take the place of is chosen when the stretch is dealt, so that the strip names nobody who will not be there
function placeBeat(S) { const o = O(S), N = now(S), g = S.g; if (!N || o.fightBeat === g.n || !(story(S).beats || []).some(q => N.r.includes(q.id) && !N.seen.includes(q.id) && kindOfBeat(q) === 'fight')) return; const l = spots(S, 'fight', g.at + 2), r = dice(g.seed, `o6 fight ${g.n} ${o.n}`); if (!l.length) return; o.fightBeat = g.n; const i = pick(r, l); g.steps[i].o6 = { beat: 1, i: N.i }; }
function placeHunters(S) { const g = S.g, o = g.o6; if (o && o.spur && !pursuer(S)) o.spur = 0; if (!o || !o.hunters.length) return; for (const x of o.hunters.filter(x => x.n <= g.n)) { const s = (i => i == null ? null : g.steps[i])(pick(dice(g.seed, 'o6 hunter ' + g.n), spots(S, 'fight', g.at + 2))); if (!s) return; const was = s.foe; G.X4F.clear(S, s); Object.assign(s, { foe: x.foe, up: 1, o6: { hunter: 1, did: x.did, was } }); o.hunters = o.hunters.filter(y => y !== x); } }
function placeLater(S) { const o = O(S), g = S.g; for (const x of o.later.filter(x => x.n <= g.n)) { if (g.steps.some(s => s.o6 && s.o6.after === x.id && s.o6.i === x.s)) continue;
  const q = (stories()[x.s].after || {})[x.id], k = q && slotOf(q); if (!q) { o.later = o.later.filter(y => y !== x); continue; } const i = pick(dice(g.seed, `o6 after ${g.n} ${x.id}`), spots(S, k, g.at + 2)); if (i != null) g.steps[i].o6 = { after: x.id, i: x.s }; } }

// what a rule of the story does at the moments of the road: when you come to a step without a fight (town: a market, a keeper, a job; road: anything else), when you leave one where you bought something (trade: once for each thing bought), after a camp, and when a stretch begins
function moments(S, s) { const o = O(S), g = S.g, m = o.mark, out = [], say = k => { if (!S.over && now(S)) I.befalls(S, k, out); }; o.mark = { n: g.n, at: g.at }; if (!m) return;
  if (m.n !== g.n || m.at !== g.at) { const last = m.n === g.n ? g.steps[m.at] : null, k = last ? last.k : m.k; if (k === 'camp' || (k === 'rest' && last && last.ready)) say('camp'); if (m.bought && !S.over && now(S)) { const l = []; I.befalls(S, 'trade', l, m.bought); for (const x of l) { const same = l.filter(y => y.say === x.say); if (l.indexOf(x) === l.findIndex(y => y.say === x.say)) out.push(same.length > 1 && x.say ? Object.assign({}, x, { say: x.say.replace(/([+−])(\d+)/, (a, q, n) => q + n * same.length) }) : x); } } if (m.n !== g.n && g.at >= 0) say('stretch');
    if (s && g.at >= 0 && !G.isFight(s) && s.k !== 'camp' && s.k !== 'rest') say(['market', 'stall', 'job'].includes(s.k) && !s.o6 ? 'town' : 'road'); } else if (m.bought) o.mark.bought = m.bought;
  { const l = out.filter(x => x.n !== 0); if (l.length) o.tell = (o.tell || []).concat(l); } }

// how many things were paid for where you stand now
{ const buy = Run.buy; Run.buy = function (S, j) { const o = S && S.g && S.g.ordeal, was = o && o.now && S.me.coin, ok = buy.apply(this, arguments); if (ok && o && o.mark && S.me.coin < was) o.mark.bought = (o.mark.bought || 0) + 1; return ok; }; }

// ======== the window ========
// { kind: 'event', g: 'ordeal', form: 'new' | 'two' | 'ask' | 'scene' | 'end' | 'pick', o: what ordealNow says, rules: those that are new, news: what a choice brought }. Its options are the choices, so whoever can read an event can read this
const MARK = t => { let h = 7; for (const c of String(t || '').replace(/\d+/g, '#')) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h.toString(36); };
const once = (o, t) => { const m = MARK(t); if (!t || (o.read = o.read || []).includes(m)) return false; o.read.push(m); return true; };
function windowOf(S, form) { const o = O(S), V = A.api.ordealNow(S), q = o.ask && !o.ask.two ? I.beatOf(o.ask) : null, N = now(S); if (!V) return null; const news = o.news || []; o.news = null;
  const passage = V.passage && once(o, V.passage.text) ? V.passage : null, rules = form === 'scene' || form === 'new' ? V.rules.filter(t => once(o, t)) : [];
  let options = form === 'scene' || form === 'end' || (form === 'new' && !V.choices.length) ? [opt(form === 'new' ? 'Begin' : 'Go on', [['o6go']])] : V.choices.map((c, i) => opt(c.say, [['o6do', i]], c.does.join('\n') || null, Object.assign({}, c.off ? { off: c.off } : null, c.card ? { card: c.card } : null, c.art ? { art: c.art } : null)));
  // Whatever asks must be answered. Two ways are left open, as on the map: where none of the choices can be paid, and where a step says that you may come back with more (`later`)
  const X0 = form === 'ask' && I.open(S), back = !!(X0 && X0.k === 'step' && X0.q.later && I.holds(S, X0.q.later)); if ((form === 'pick' || form === 'ask' || form === 'two') && (back || !options.some(x => !x.off))) options.push(opt('Walk on', [['o6on']], back ? 'You come back here later' : 'You can pay for none of this', { quiet: true }));
  const where = form === 'end' || form === 'ask' ? [] : ways(S).slice(0, 3);
  return { kind: 'event', g: 'ordeal', form, id: o.ask && !o.ask.two ? 'beat' : form, from: 'Your Ordeal', title: form === 'end' ? V.goal : V.title, text: form === 'end' ? '' : V.ask || V.goal || '', who: null, story: V.id || null, goal: form === 'scene' || form === 'new' ? V.goal : null, where, here: o.at && N ? I.nameOf(S, o.at) : null, art: V.art || null, line: V.line || null, passage, rules, facts: form === 'end' || form === 'new' ? V.facts : [], news, measure: V.measure, options }; }
const ways = S => wanted(S).map(k => ({ part: k, name: I.nameOf(S, k), far: GR.far(S, k) }));
const show = (S, form) => { const M = windowOf(S, form); if (!M) return false; lay(S, M); return true; };
// what stands open of the story, one window at a time: true if one was laid
function openNow(S) { const o = O(S); if (!o || S.over) return false; if (o.picks.length) return show(S, 'pick'); if (o.done && !o.done.seen) { o.done.seen = 1; o.done.at = GR.moves(S); const r = dice(S.g.seed, 'o6 again ' + o.hist.length); o.next = { n: S.g.n + T.again[0] + Math.floor(r() * (T.again[1] - T.again[0] + 1)) }; return show(S, 'end'); }
  if (o.ask) return show(S, o.ask.two ? 'two' : 'ask'); const N = now(S); if (!N) return false; if (!N.shown) { N.shown = 1; N.told6 = N.s; N.from6 = GR.moves(S); return show(S, 'new'); }
  const X0 = I.open(S); if (X0 && X0.k === 'step' && X0.here && I.optsOf(S, X0).length && !(X0.q.done && o.stood === N.s)) { o.stood = N.s; N.told6 = N.s; return show(S, 'ask'); } const fresh = N.told6 !== N.s, q = I.stepOf(N); N.told6 = N.s; if (fresh) place(S);
  // a new goal stands on the strip, and the choice has said where it lies: a window comes only with a scene that would be told nowhere else, or with what you learned. A rule that is new is told on the next sheet
  if ((fresh && q.passage && !choicesOf(q).length && !(o.read || []).includes(MARK(q.passage.text))) || (o.news || []).length) return show(S, 'scene'); const say = A.api.ordealNow(S).rules.filter(t => once(o, t)); if (say.length) o.tell = (o.tell || []).concat(say.map(t => ({ say: t, rule: 1 }))); return false; }

Run.ALSO.fx.o6go = () => {}; Run.ALSO.fx.o6on = S => { const o = O(S); if (o.ask) o.ask = null; else if (o.picks.length) o.picks.shift(); else if (o.at) { const s = at(S); o.at = null; if (s && s.o6) s.o6.done = 1; } };
// what a choice brought is told only where the choice did not say it: what you learned, a card, gear, somebody who joins
const reveals = (S, Y) => { const m = (Y || {}).measure || {}, own = [m.name].concat(m.sides || []).filter(Boolean); return x => x.ordeal && !own.some(k => String(x.say).startsWith(k + ':')) || ['card', 'gear', 'follower', 'unfollow', 'trait', 'school'].includes(x.k); };
Run.ALSO.fx.o6do = (S, [, i], out) => { const o = O(S), was = S.note, Y = now(S), said = o.ask || !Y ? null : stories()[Y.i].steps[Y.s]; S.note = []; const ok = A.api.ordealDo(S, i), l = S.note || []; S.note = was; if (!ok || S.over) return; o.news = l.filter(reveals(S, Y && stories()[Y.i])); if (S.pending || (at(S) && at(S).o6 && at(S).o6.fight && at(S).s === 1)) { if (o.news.length) o.tell = (o.tell || []).concat(o.news); o.news = null; } };
for (const k of ['o6go', 'o6on', 'o6do']) Run.ALSO.words[k] = () => null;

// ======== an Ordeal begins ========
function start(S) { const o = O(S), g = S.g, first = !o.n, r = dice(g.seed, 'o6 begin ' + o.hist.length); o.next = null;
  if (first) { const fit = Object.values(stories()).filter(Y => Y.kind === 'opening' && arr(Y.hero).includes(S.me.hero)), fresh = fit.filter(Y => !o.recent.includes(Y.id)), l = fresh.length ? fresh : fit; if (o.force && stories()[o.force]) { I.begin(S, o.force, 'opening'); return; } if (l.length && r() < T.opening) { I.begin(S, pick(r, l).id, 'opening'); return; } const c = I.pool(S, 1); if (c.length) I.begin(S, pick(r, c).id, 'happen'); return; }
  A.nextOne(S); }
const due = S => { const o = O(S); return !o.now && !o.ask && !o.picks.length && o.next && (o.next.n != null ? S.g.n >= o.next.n : GR.moves(S) >= (o.next.at || 0)) && S.g.at >= 1 && !(S.g.at >= S.g.steps.length - 2); };

// before each step: what is open, then what stands on this step, then what may come
HOOK.before.push((S, s) => { const o = O(S), g = S.g; if (!o) return false; moments(S, s); if (S.over) return true; if (openNow(S)) return true;
  if (o.at && !(s.o6 && s.o6.part === o.at && !s.o6.done)) { o.at = null; } if (due(S)) { start(S); place(S); placeBeat(S); if (openNow(S)) return true; }
  place(S); const x = s.o6, N = now(S);
  if (x && x.part && !x.done) { o.at = x.part; o.stood = null; x.done = 1; passed(S, x.part); const was = N.s; I.settle(S); if (openNow(S)) return true; }
  if (x && x.done && !x.fight) { o.at = null; if (x.before) { delete s.o6; return openNow(S); } place(S); if (openNow(S)) return true; G.on(S); return true; }
  if (x && (x.beat || x.after) && !x.come) { const q = x.after ? (stories()[x.i] && (stories()[x.i].after || {})[x.after]) : N && N.i === x.i ? beatFor(S, 'fight') : null; if (!q) { delete s.o6; return false; } x.come = 1; return offer(S, q, x.after ? x : null); }
  if (x && x.come && !x.fight) { place(S); G.on(S); return true; }
  if (!N || x || N.from6 === GR.moves(S)) return false;
  if ((s.k === 'camp' || s.k === 'rest') && !s.o6c) { s.o6c = 1; const q = beatFor(S, 'camp'); if (q) return offer(S, q); return false; }
  // a scene that always belongs to the story, where no place is left for it before its next step: it happens on the way to a fight, once in a stretch
  if (s.k === 'fight' && !s.s && !s.o6c && N.way6 !== g.n && g.at > 0) { const next = g.steps.findIndex((q, i) => i > g.at && q.o6 && q.o6.part), q = spots(S, 'road', g.at).some(i => next < 0 || i < next) ? null : beatFor(S, 'road', true); if (q) { s.o6c = 1; N.way6 = g.n; return offer(S, q); } }
  if (spots(S, 'road', g.at).includes(g.at) && (o.beat || [])[0] !== g.n * 10 + T.beats) { const n = o.beat && Math.floor(o.beat[0] / 10) === g.n ? o.beat[0] % 10 : 0, q = n < T.beats ? beatFor(S, 'road') : null; if (q && dice(g.seed, `o6 beat ${g.n} ${g.at}`)() < (q.always || q.when === 'start' ? T.always : T.may)) { o.beat = [g.n * 10 + n + 1]; s.o6 = { beat: 1, i: N.i, come: 1 }; return offer(S, q); } }
  return false; });
MORE.gate.push(S => { const o = O(S); if (!o) return false; moments(S); if (openNow(S)) return true; o.at = null; return false; });
HOOK.reset.push(S => { const g = S.g; g.passed = (g.passed || 0) + g.steps.length; });
MORE.dealt.push(S => { placeHunters(S); const o = O(S); if (!o) return; const N = now(S); if (N) N.waits = (N.waits || 0) + 1; place(S); placeLater(S); placeBeat(S); if (N && I.goals(S).some(x => placedAt(S, x.site) >= 0)) N.waits = 0; });

// ======== its fights ========
const ruleTerms = S => now(S) ? G.joined(I.rules(S).filter(r => r.terms && (!r.if || I.holds(S, r.if))).map(r => r.terms)) : null, withFriend = (S, last) => { const f = I.friend(S); return f ? { friend: I.friendTerm(f, last) } : null; };
MORE.terms.push((S, s) => { if (!O(S)) return null; const x = s.o6 && s.o6.fight ? s.o6 : null, last = !!(x && x.fight.last); return G.joined([last ? null : ruleTerms(S), x && x.terms, withFriend(S, last)]); });
MORE.lvl.push((S, s) => (s.o6 && s.o6.fight ? s.o6.up : 0) + (isHunter(s) ? own6(S).spur || 0 : 0));
const isHunter = s => !!((s.o6 && s.o6.hunter) || (s.g6 && s.g6.kind === 'hunt')); MORE.sheet.push((S, s, M) => { const n = isHunter(s) && own6(S).spur; if (n) M.notes.unshift({ k: 'One more reason', t: `You have done more since then. This enemy is ${n} ${n > 1 ? 'levels' : 'level'} higher for it.` }); });
MORE.pays.push((g, s, P) => { if (s.o6 && s.o6.fight && s.o6.fight.hold) { P.coin = [0, 0]; P.cards = null; P.trophy = 0; if (P.gear) P.gear = null; } });
{ const was = Run.fightOver; Run.fightOver = S => { if (!O(S)) return was(S); return A.fightOver(S); }; }

// ======== the camp and the market, while a story lasts ========
// nobody touches what you lead or carry while somebody keeps watch: a choice of the night, in the place of one of the others. You sit up yourself, or a follower who can does it, and you rest for half of what a rest gives
const keeps = S => S.me.followers.find(f => (((D.work || {}).WHO || {})[f] || { camp: [] }).camp.some(x => x.startsWith('watch')));
HOOK.camp.push((S, s, M) => { const o = O(S); if (!o) return; const rest = M.options[0];
  if (o.beds > 0 && !rest.off && S.me.body < S.me.max) { rest.fx = [['heal', S.me.max]].concat((rest.fx || []).filter(e => e[0] !== 'heal'), [['o6bed']]); rest.hint = `People you helped bring you something to eat: you heal all your **Health**${o.beds > 1 ? `. ${o.beds} more camps are like this` : ''}`; }
  if (now(S) && I.rules(S).some(r => r.on === 'camp' && arr(r.if).some(c => String(c).includes('!watch')) && I.holds(S, r.if)) && M.options.length > 2) { const who = keeps(S), heal = (rest.fx || []).find(e => e[0] === 'heal'), half = who && heal && !rest.off ? Math.ceil(heal[1] / 2) : 0; M.options[2] = opt('Keep watch', [['o6watch']].concat(half ? [['heal', half]] : []), who ? `${D.followers[who].name} ${D.followers[who].plural ? 'keep' : 'keeps'} watch, and you sleep badly` : 'You sit up all night yourself', { o6: 'watch' }); if (M.signs) M.signs = M.signs.slice(0, 2).concat('eye'); } });
Run.ALSO.fx.o6bed = S => { const o = O(S); if (o.beds) o.beds--; }; Run.ALSO.fx.o6watch = S => { O(S).watch = S.g.n; }; Run.ALSO.words.o6bed = () => null; Run.ALSO.words.o6watch = () => ({ k: 'say', text: 'Nothing happens in the night.' });
HOOK.market.push((S, s, M) => { const o = O(S); if (!o || !o.shut || !M.stands || M.stands.length < 2) return; o.shut--; const i = Math.floor(dice(S.g.seed, `o6 shut ${S.g.n}`)() * M.stands.length); M.stands = [M.stands[i]]; M.offers = M.offers.filter(x => x.kp === i); for (const x of M.offers) x.kp = 0; M.line = 'People here know what you did. Only one of them trades with you.'; });

// ======== a run ========
// o.plain: nothing that lasts longer than a stretch: no Ordeal, no lead (the tests of a stretch ask for it).  o.ordeal: { id: this story and no other, n: in which stretch, recent: the stories of the last runs, t: the answer }, or false for a run without one
MORE.fresh.push((S, o) => { if (o.plain) own6(S).plain = 1; if ((o.plain && !o.ordeal) || o.ordeal === false || !Object.keys(stories()).length) return; const q = o.ordeal || {}, r = dice(S.g.seed, 'o6 first'); S.g.ordeal = { v: 1, recent: [].concat(...arr(q.recent)).filter(id => stories()[id]), n: 0, how: null, hist: [], marks: [], now: null, next: { n: q.n || (r() < T.first ? 1 : 2) }, ask: null, picks: [], later: [], done: null, map: {}, kept: {}, friend: null, left: [], read: [] }; if (q.id) S.g.ordeal.force = q.id; });
// where you buy, what buying does to your Ordeal stands on the sheet, and how far it has come
MORE.lay.push((S, M) => { const o = O(S), N = o && now(S); if (!N || !['market', 'stall'].includes(M.g)) return; const l = I.rules(S).filter(r => arr(r.on).includes('trade') && (!r.if || I.holds(S, r.if))).map(r => r.say); if (l.length) o.tell = (o.tell || []).filter(x => !l.includes(x.say)).concat(l.map(say => ({ say, rule: 1 })), N.m && N.m.n ? [{ say: `${story(S).measure.name}: [${N.m.n}]` }] : []); });
MORE.lay.push((S, M) => { const o = O(S); if (o && o.tell && o.tell.length && ['start', 'fight', 'ways', 'camp', 'rest', 'market', 'stall', 'job'].includes(M.g)) { const Y = story(S) || (o.hist.length ? stories()[o.hist[o.hist.length - 1].s] : null); M.o6 = { title: Y ? Y.title : 'Your Ordeal', out: o.tell }; o.tell = null; } });

// A run that was just opened is asked for its next step before it is drawn. Cards that were made in it (x4e.js) have to be there by then, or a hardship that counts your deck finds a card nobody knows (x4f.js)
MORE.watch.unshift(S => { if (Run.ALSO.wake && S.me.deck.some(c => !Fight.CARDS[c.id])) Run.ALSO.wake(S); });

// ======== for the page ========
MORE.strip.push((S, T0) => { const o = O(S), N = o && now(S); if (!o) return; T0.run = T0.run || {}; if (N && N.shown) { const V = A.api.ordealNow(S); T0.run.ordeal = Object.assign({}, V, { where: ways(S) }); }
  T0.steps.forEach((t, i) => { const s = S.g.steps[i], x = s.o6; if (!x || i < S.g.at) return; if (x.part && N) Object.assign(t, { o6: 'place', what: 'Your Ordeal', title: I.nameOf(S, x.part), text: I.fill(S, I.stepOf(N).goal), foe: x.lord ? t.foe : null, k: t.k === 'road' ? 'road' : t.k }); else if (x.beat && i > S.g.at) Object.assign(t, { o6: 'beat', what: 'Your Ordeal', title: 'Somebody stands in your way', text: 'Something of your Ordeal happens here.', foe: null, lvl: null, cards: null }); else if (x.after && i > S.g.at) Object.assign(t, { o6: 'after', what: 'An old story', title: 'Somebody from before', text: 'Something you did comes back here.', foe: null, lvl: null, cards: null }); else if (x.hunter) Object.assign(t, { o6: 'hunter', what: 'Somebody is after you', title: Fight.FOES[s.foe].name, text: x.did ? `You ${x.did}.` : 'Somebody is after you.' }); }); });
{ const q = { ordealNow: Run.ordealNow, ordealMarks: Run.ordealMarks, ordealIds: Run.ordealIds }; for (const k in q) Run[k] = S => S && S.g ? O(S) ? A.api[k](S) : k === 'ordealNow' ? null : [] : q[k] ? q[k](S) : k === 'ordealNow' ? null : []; }

const api = { stories, formOf, O, own6, hunt, pursuer, people6, callOff, free, spots, MARK, inner: I, ordeal: A.api, ground: GR, place, slotOf, kindOfBeat, costly, windowOf, moments };
G.X6B = api; if (node) module.exports = api; else root.X6b = api;
})(typeof self !== 'undefined' ? self : this);
