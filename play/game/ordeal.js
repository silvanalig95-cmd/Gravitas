// Gravitas: the Ordeal. What a character lives through: one story at a time, from the first day of a run until death (design/world/living/DRIVES.md; the rules for the player: MAP.md, "The Ordeal").
//
// The stories are data, one file each in data/stories/, with every word in them. data/stories/README.md tells the form. This file plays them, holds no sentence of a story, and knows none by name.
// It opens no sheet and draws nothing. The page asks ordealNow(S) what to show, in one small panel, and answers with ordealDo(S, choice). It never sets S.modal, except through a fight or the run's own sheets.
//
//   A story is a set of STEPS, one of which stands at a time: a goal in one sentence, a place where it is met, up to three choices. While it lasts, small BEATS come on the road (one sentence, up to three
//   choices), its RULES hold, and one MEASURE is watched, in which every change has a name. Its question has three answers: one is drawn at the beginning, and ordealNow never hands it out before it is known.
//
//   ordealOn(S, { recent, late, id })   begins the Ordeals of a run: with an opening of the character, else with one of the pool. recent: the ids of the stories of the last three runs, which the page keeps
//                                       (ordealIds gives those of a run). late: the run was begun before there were stories. newRun(seed, hero, { ordeal: { recent } }) calls it
//   ordealNow(S)                        what to show now, or null (see below)
//   ordealDo(S, i)                      takes choice i. ordealOff(S): why the choices cannot be taken at this moment, or null
//   ordealHolds(S)                      the reason why you can neither travel nor camp until you have chosen, or null. Every decision holds you, except where no choice can be paid and where a step has `later`
//   ordealAsks(S)                       the sites where a decision waits for you, for the map to say so before you go there
//   ordealMarks(S)                      what the ended ones left on the character: [{ id, title, end, day, name, rule, life }]
//
//   ordealNow(S) = { id, title, goal (null where no story lasts and only a beat stands open), where: [{ site, name, days }], facts: [sentences, three at most], choices: [{ say, does: [sentences], off: why not, or null, card }], ask: the sentence of a beat, or null,
//                    holds: true where you must choose before you go on, leave: why you need not, although there are choices ('none': not one can be paid; 'later': the step says that you may come back with more), or null, over: true once a story has ended (until you travel on), art, line: a picture and a line of flavour, or null,
//                    passage: { text, original, source } or null: words from a real work, up to about 90, with the original they stay close to and where it stands,
//                    and what a hover may tell besides: rules: [sentences], truth: { ask, left: [answers not ruled out], known }, measure: { form, name, unit, n, max, l, sides }, log: [{ day, name, text, n }] }
//
// Everything that a run keeps lies in S.map.ordeal. A run without it (one saved before this, or the Gauntlet) plays as it did.
//   { v, recent, n (stories begun), how (how the last one came), hist: [{ s, k, e, t, d0, d1, m }], marks: [{ s, e, d, name, rule, life }], now, next: { at: moves }, ask: an open beat { b, s, x } or { two: [ids] }, picks: [cards to choose
//     from: { what, l, n }], later: [{ s, id, at }], done: the last end { title, end, facts, passage, at }, map: { [site]: ['fed' | 'gone' | 'shut', story, seen] }, kept: { [companion]: [cards] }, friend: { id, s, l, plays }, left: [ids] }
//   now = { i (story), t (the answer), s (step), d0, m0, w0 (days to the first goal), c: { [part]: site }, r: [beats that will come], seen: [ids], out: [[beat, answer ruled out]], known, knew (before it was told),
//     m (the measure), log: [[day, site, words, change, side]], gave: { [part]: n }, rest, up, flag: {}, told (in this step), past (told in an earlier one), mv (moves answered), ev }
// The dice are this file's own, from the seed of the run: nothing else in the run falls differently because of a story.
(function (root) { 'use strict';
const NODE = typeof module !== 'undefined' && module.exports, TR = NODE ? require('./troubles.js') : root.Troubles;
const { mix, rng } = TR;
const TUNE = { quiet: [2, 4], again: 3, late: 3, widen: [[0, 0], [1, 2], [2, 6]], wide: [[3, 12], [4, 30]], pick: 3, laterMost: 3, draw: 2, knew: 2, facts: 3 };   // quiet moves after an end · moves until it looks again where no story fits · a beat for a night comes after so many moves at the latest · by how many days the places of a story may lie nearer or further than it says, and how far where nothing else is left at the beginning of a run · cards to choose from · levels a late story adds at most · beats drawn beside those that always come · cards for knowing the answer
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, one = (r, l) => l[Math.min(l.length - 1, Math.floor(r() * l.length))], arr = x => x == null ? [] : [].concat(x);

// ---- conditions: 'measure>=3', 'truth=aunt', '!known', 'lost=0', several with a comma: all of them must hold. README.md lists the words ----
const COND = /^(!?)([a-z]+)(?::([\w-]+))?(?:(<=|>=|=|<|>)([\w-]+))?$/;
const parse = t => String(t || '').split(',').map(x => x.trim()).filter(Boolean).map(x => { const m = COND.exec(x); if (!m) throw new Error(`No condition: "${x}"`); return { not: !!m[1], word: m[2], of: m[3] || null, op: m[4] || null, n: m[5] == null ? null : /^-?\d+$/.test(m[5]) ? +m[5] : m[5] }; });
const compare = (v, op, n) => op === '<' ? v < n : op === '>' ? v > n : op === '<=' ? v <= n : op === '>=' ? v >= n : v === n;
const WORDS = ['measure', 'side', 'truth', 'known', 'knew', 'flag', 'served', 'lost', 'coin', 'health', 'followers', 'room', 'trait', 'hero', 'watch', 'learnable', 'alive', 'at'];
const PLACES = { town: s => s.kind === 'town', village: s => s.kind === 'town' && s.sub === 'village', city: s => s.kind === 'town' && s.sub !== 'village', shrine: s => s.kind === 'service' && s.sub === 'shrine', smith: s => s.kind === 'service' && s.sub === 'smith', healer: s => s.kind === 'service' && s.sub === 'healer', crossing: s => s.kind === 'crossing' };
const WHEN = ['start', 'night', 'camp', 'town', 'road', 'half', 'near', 'fight'], ON = ['road', 'town', 'camp', 'yield', 'win', 'renown'];

function attach(E, api) {
  // ==== EXPANSION 6b begin: the ground a story is played on ====
  // Without E.ground it is the map, and everything is as it was. The Gauntlet (x6b.js) hands in a ground of its own, and the same stories are read by the same rules there. What it says:
  //   stories() the stories in the form they have there · site(S, id) { kind, sub, name } of a place · at(S) where you stand: a part of the story, or '@' on the road · moves(S), day(S) · far(S, id) how far a place is, in words · away(S, id) the same as a number
  //   casting(S, X) what places the parts get · trouble(S) what goes on in the land · fight(S, q, more) a fight of a story is begun · later, hunted, shut, empty, rounds: what those effects do there
  const GR = E.ground || null, hereAt = S => GR ? GR.at(S) : S.map.at, dayOf = S => GR ? GR.day(S) : S.map.day;
  const D = E.D, Fight = E.Fight, L = GR ? null : E.LIVING, all = () => GR ? GR.stories() : D.stories || {}, st = id => all()[id] || null;
  const has = S => !!(S && (GR ? S.g && S.g.ordeal : S.map && S.map.ordeal) && Object.keys(all()).length), on = S => has(S) && fits(S), O = S => GR ? S.g.ordeal : S.map.ordeal, nowOf = S => on(S) ? O(S).now : null;
  const W = S => E.worldOf(S), site = (S, id) => GR ? GR.site(S, id) : W(S).sites[id], moves = S => GR ? GR.moves(S) : S.map.moves, dice = (S, k) => rng(mix(mix(((GR ? S.g.seed : S.seed) >>> 0) || 1, 88001), O(S).n * 971 + k));
  // ==== EXPANSION 6b end ====
  const hook = (k, a, b) => { if (api.ordealHook) api.ordealHook(k, a, b); }, landName = (S, id) => GR /* 6b */ ? site(S, id).name : (W(S).lands[site(S, id).land] || {}).name || 'that land', stepOf = N => st(N.i).steps[N.s];

  // A run may have been saved with a story that has been changed or taken out since. What no longer fits is let go, and the next one comes: nothing stands still because of it
  function fits(S) { const o = O(S), N = o.now, X = N && st(N.i), form = m => !m ? '' : m.l ? 'collection' : m.a ? 'scales' : 'n', again = () => { o.next = { at: moves(S) + 1 }; };
    if (N && !(X && X.steps[N.s] && Object.keys(X.cast || {}).every(k => N.c[k] != null) && form(N.m) === form(start(X.measure)) && (!X.truth || X.truth.of[N.t]))) { o.now = null; o.picks = []; if (o.ask && !o.ask.two) o.ask = null; again(); }
    if (o.ask && o.ask.two ? !o.ask.two.every(st) : o.ask && !beatOf(o.ask)) { o.ask = null; if (!o.now) again(); } if (o.later.some(x => !(st(x.s) && (st(x.s).after || {})[x.id]))) o.later = o.later.filter(x => st(x.s) && (st(x.s).after || {})[x.id]); return true; }

  // ---- where the parts of a story are ----
  const siteOf = (S, k) => { const N = nowOf(S); if (k === 'here') return hereAt(S); if (!N) return null; if (k === 'least' && N.c.least == null) return leastOf(S, N); return N.c[k] != null ? N.c[k] : null; };
  const nameOf = (S, id) => site(S, id).name || landName(S, id);   // a shrine has no name of its own: the land is said
  // the days to a site as the character walks them now; the rules of a story count
  const away = (S, id) => { if (id == null) return null; if (GR) return GR.away(S, id); /* 6b */ if (id === S.map.at) return 0; const r = api.roads ? api.roads(S, id) : null; if (r && r.quick) return r.quick.days; const w = E.wayBetween(S, S.map.at, id, true); return w ? w.days : null; };
  const isLost = (S, id) => { if (site(S, id).kind !== 'town' || !L || !L.closed(S, id)) return false; const g = L.gateNews(S, id); return !!g && g.state !== 'shut'; };
  // fills the parts from the run: a place of its kind, so many days from where the story begins (or from another part). Null where the run cannot fill one of them
  function casting(S, X, k, wide) { if (GR) return GR.casting(S, X); /* 6b */ const c = {}, used = new Set([S.map.at]), r = rng(mix(mix((S.seed >>> 0) || 1, 88500 + moves(S)), k || 0)), G = W(S);
    for (const [key, q] of Object.entries(X.cast || {})) { const fit = PLACES[q.place]; if (!fit) return null; const from = q.from ? c[q.from] : S.map.at, d = E.reckon(S, from).d; let found = null;
      for (const [a, b] of wide ? TUNE.widen.concat(TUNE.wide) : TUNE.widen) { const lo = Math.max(1, q.days[0] - a), hi = q.days[1] + b, l = G.sites.filter(s => fit(s) && !used.has(s.id) && d[s.id] >= lo && d[s.id] <= hi && !(s.kind === 'town' && L && L.closed(S, s.id)) && !(O(S).map || {})[s.id] && !(q.apart && Object.values(c).some(o => E.reckon(S, o).d[s.id] < q.apart)));
        if (l.length) { found = one(r, l); break; } }
      if (!found) return null; c[key] = found.id; used.add(found.id); }
    return c; }

  // ---- words: {part}, {part.days}, {part.land}, {here}, {measure}, {answer}, {learned} are filled in ----
  function fill(S, t) { const N = nowOf(S); return String(t || '').replace(/\{([a-z]+)(?:\.([a-z]+))?\}/g, (all0, k, f) => { if (k === 'measure') return N && N.m ? String(size(N.m)) : ''; if (k === 'answer') return N && known(N) ? says(S, answerOf(N)) : 'Not known yet.'; if (k === 'learned') return cardNames(friendCards(S, f)); const id = siteOf(S, k); if (id == null) return all0;
      return f === 'days' ? GR /* 6b */ ? GR.far(S, id) : plural(away(S, id) || 0, 'day') : f === 'land' ? landName(S, id) : nameOf(S, id); }); }
  const cardName = c => (Fight.CARDS[c.id || c] || { name: c.id || c }).name, cardNames = l => { const n = (l || []).map(cardName); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || 'nothing'; };

  // ---- the measure: a person with Health, a store that shrinks, a collection that grows, scales with two sides ----
  const start = m => !m ? null : m.form === 'collection' ? { l: [] } : m.form === 'scales' ? { a: [], b: [] } : { n: m.from, max: m.most || m.from }, size = m => m.l ? m.l.length : m.a ? m.a.length - m.b.length : m.n;
  function note(S, words, n, side) { const N = nowOf(S); N.log.push([dayOf(S), hereAt(S), words, n || 0].concat(side ? [side] : [])); if (N.log.length > 60) N.log.shift(); }
  function change(S, n, words, out) { const N = nowOf(S), m = N.m; if (!m || m.n == null) return 0; const was = m.n; m.n = Math.max(0, Math.min(m.max || Infinity /* EXPANSION 6b: what begins at 0 and has no `most` grows without an end; it never grew */, m.n + n)); const d = m.n - was; if (!d) return 0; note(S, fill(S, words), d); const X = st(N.i).measure; if (out) out.push({ say: `${X.name}: ${d > 0 ? '+' : '−'}${Math.abs(d)}, ${fill(S, words)}.`, ordeal: 1 }); if (!m.n && X.zero) N.over = X.zero; return d; }

  // ---- somebody who walks with you and learns: the companion of a story, or afterwards a follower with cards of their own (fight.js, terms.friend) ----
  const active = S => { const N = nowOf(S), q = N && st(N.i).companion; return q ? { q, l: N.m.l, plays: q.plays, rest: N.rest || 0, story: true } : null; };
  function friend(S) { if (!on(S)) return null; const a = active(S); if (a) return a; const f = O(S).friend; if (!f || !S.me.followers.includes(f.id)) return null; const q = st(f.s) && st(f.s).companion; return q ? { q, l: f.l, plays: f.plays, rest: 0, story: false } : null; }
  const friendCards = (S, id) => { const f = friend(S); if (f && (!id || f.q.id === id)) return f.l; return (O(S).kept || {})[id] || []; };
  const learnable = (c, q) => { const K = Fight.CARDS[c.id || c]; return !!K && K.type !== 'burden' && K.cost != null && !K.enemy && !K.load && (K.traits || []).includes(q.of) && !(K.traits || []).includes('used'); };
  const knows = (l, id) => l.some(c => c.id === id);
  function learnCard(S, c, how, out) { const f = friend(S); if (!f || !c || knows(f.l, c.id) || !learnable(c, f.q)) return false; f.l.push(c.up ? { id: c.id, up: true } : { id: c.id }); if (f.story) note(S, fill(S, `${cardName(c)}${how ? ', ' + how : ''}`), 1); if (out) out.push({ say: `${f.q.name} has learned ${cardName(c)}.`, ordeal: 1, card: c.id }); hook('learn', c.id); return true; }
  const deckCards = S => { const f = friend(S), out = []; if (f) for (const c of S.me.deck) if (learnable(c, f.q) && !knows(f.l, c.id) && !knows(out, c.id)) out.push({ id: c.id, up: !!c.up }); return out; };

  // ---- what is known of the answer. Each clue rules out one wrong answer; two of them settle it. A clue that would only repeat another rules out the other one: whoever pays for a clue learns something ----
  const answers = X => Object.keys((X.truth || { of: {} }).of), left = N => answers(st(N.i)).filter(a => !N.out.some(o => o[1] === a)), known = N => !!N.known || left(N).length === 1, answerOf = N => N.known ? N.t : left(N)[0];
  const says = (S, a) => fill(S, st(nowOf(S).i).truth.of[a]);
  function clue(S, from, no, out) { const N = nowOf(S); if (known(N)) return; if (!no || no === N.t || N.out.some(o => o[1] === no)) no = left(N).find(a => a !== N.t); N.out.push([from, no]); note(S, `Ruled out: ${says(S, no)}`, 0); if (known(N)) N.known = 1; out.push({ say: known(N) ? `${st(N.i).truth.ask} ${says(S, N.t)}` : `Ruled out: ${says(S, no)}`, ordeal: 1 }); hook('clue', from); }

  // ---- conditions ----
  function value(S, q) { const N = nowOf(S), m = S.me; switch (q.word) { case 'measure': return N && N.m ? size(N.m) : 0; case 'side': return N && N.m && N.m[q.of] ? N.m[q.of].length : 0; case 'truth': return N ? N.t : null; case 'known': return !!N && known(N); case 'knew': return !!(N && N.knew); case 'flag': return N ? (q.op ? N.flag[q.of] || 0 : !!N.flag[q.of]) : false;
    case 'served': return N ? served(N) : 0; case 'lost': return N ? lost(N) : 0; case 'coin': return m.coin; case 'health': return Math.round(100 * m.body / m.max); case 'followers': return m.followers.length; case 'room': return E.room(S); case 'trait': return m.traits.includes(q.of); case 'hero': return m.hero === q.of;
    case 'watch': return watching(S); case 'learnable': return deckCards(S).length; case 'alive': return GR /* 6b */ ? true : alive(S, q.of); case 'at': return N ? Object.keys(N.c).find(k => N.c[k] === hereAt(S)) || null : null; } return null; }
  const holds = (S, t) => parse(t).every(q => { const v = value(S, q), r = q.op ? compare(v, q.op, q.n) : !!v; return q.not ? !r : r; });
  const watching = S => { const N = nowOf(S); return !!(N && N.flag.watch) || (api.campWork ? api.campWork(S) : []).some(r => r.on === 'watch' || r.opts.some(o => o.id === 'watch' && o.off)); };

  // ---- a round of places that each need something (story.round): what each was given, and which got too little ----
  const round = N => st(N.i).round || null, stops = N => { const q = round(N); return q ? q.at.concat(N.flag.more ? arr(q.more) : []) : []; }, need = (N, k) => N.flag['enough:' + k] || round(N).need, waiting = N => stops(N).filter(k => N.gave[k] == null);
  const served = N => stops(N).filter(k => (N.gave[k] || 0) >= need(N, k)).length, lost = N => stops(N).filter(k => N.gave[k] != null && N.gave[k] < need(N, k)).length;
  function leastOf(S, N) { const l = stops(N); if (!l.length) return null; const n = k => (N.gave[k] || 0) - need(N, k), low = Math.min(...l.map(n)); if (low >= 0) return GR /* 6b */ ? N.c[l[l.length - 1]] : S.map.at; const least = l.filter(k => n(k) === low), here = GR ? null : least.find(k => N.c[k] === S.map.at); return here ? N.c[here] : least.map(k => N.c[k]).sort((a, b) => (away(S, a) || 0) - (away(S, b) || 0))[0]; }

  // ---- the rules that hold while a story lasts: { on | days | terms, if, fx, say } ----
  const rules = S => { const N = nowOf(S); return N ? (st(N.i).rules || []).filter(r => r.say /* EXPANSION 6b: a rule that is only for the Gauntlet has no words here */) : []; };
  function befalls(S, ev, out, times) { const N = nowOf(S); if (!N) return; for (const r of rules(S)) for (let i = times == null ? 1 : times; i > 0; i--) if (arr(r.on).includes(ev) /* EXPANSION 4A: one moment, or several */ && nowOf(S) === N && !S.over && (!r.if || holds(S, r.if)) && (!r.once || !GR || GR.once(S, r)) /* 6b */) run(S, r.fx, out, null, {}); }

  // ---- beginning ----
  function begin(S, id, how) { const o = O(S), X = st(id); if (!X) return false; o.n++; const c = casting(S, X, o.n * 13 + 1) || casting(S, X, o.n * 13 + 2) || casting(S, X, o.n * 13 + 3, true); if (!c) { o.n--; return false; } const r = dice(S, 1), beats = X.beats || [], drawn = beats.filter(q => !q.always); while (drawn.length > TUNE.draw) drawn.splice(Math.floor(r() * drawn.length), 1);
    const N = o.now = { i: id, t: X.truth ? one(r, answers(X)) : null, s: X.first, d0: dayOf(S), m0: moves(S), w0: 0, c, r: beats.filter(q => q.always || drawn.includes(q)).map(q => q.id), seen: [], out: [], m: start(X.measure), log: [], gave: {}, rest: 0, up: 0, flag: {}, mv: moves(S), ev: 'start' };
    o.how = how; o.next = null; o.ask = null; o.done = null; show(S); N.w0 = Math.min(...goals(S).map(g => g.days || 99)); hook('begin', id, how); after(S); return true; }
  function ordealOn(S, q) { if (!S || GR || !S.map || S.map.ordeal || S.g || S.over || !Object.keys(all()).length) return false; q = q || {}; S.map.ordeal = { v: 1, recent: [].concat(...arr(q.recent)).filter(id => st(id)), n: 0, how: null, hist: [], marks: [], now: null, next: { at: moves(S) + 2 }, ask: null, picks: [], later: [], done: null, map: {}, kept: {}, friend: null, left: [] };
    if (q.late) return true; if (q.id && begin(S, q.id, 'opening')) return true;
    const l = Object.values(all()).filter(X => X.kind === 'opening' && arr(X.hero).includes(S.me.hero) && casting(S, X, 1, true)), fresh = l.filter(X => !O(S).recent.includes(X.id)), r = dice(S, 5);
    if (l.length && begin(S, one(r, fresh.length ? fresh : l).id, 'opening')) return true; const c0 = pool(S, 1), c = c0.length ? c0 : pool(S, 1, true); if (c.length) begin(S, one(r, c).id, 'happen'); return true; }

  // ---- which story may come. Never one of this run again; never two of a kind in a row, and none of the last three runs, as long as another is left ----
  // An opening that names a second kind (`later`) may come to anybody later in a run, and counts as that kind. Once everything has been told, a story with `again` may come once more, with other places and another answer
  const kindOf = X => X.kind === 'opening' ? X.later : X.kind;
  function pool(S, least, wide) { const o = O(S), last = o.hist[o.hist.length - 1], had = new Set(o.hist.map(h => h.s)), may = X => kindOf(X) && (!(X.needs || {}).when || holds(S, X.needs.when)) && casting(S, X, 3, wide), l0 = Object.values(all()), l1 = l0.filter(X => !had.has(X.id) && may(X)), l = l1.length || !last || l0.some(X => kindOf(X) && !had.has(X.id)) ? l1 : (more => more.some(X => X.id !== last.s) ? more.filter(X => X.id !== last.s) : more)(l0.filter(X => X.again && may(X))), kind = X => !last || kindOf(X) !== last.k, fresh = X => !o.recent.includes(X.id);
    for (const f of [X => kind(X) && fresh(X), kind, fresh]) { const m = l.filter(f); if (m.length >= (least || 1)) return m; } return l; }
  const trouble = S => GR ? new Set(GR.trouble(S)) /* 6b */ : new Set((L && L.landNews ? L.landNews(S, site(S, S.map.at).land) : []).map(x => x.kind));
  // How the next one comes: you choose from two (after an end that you decided yourself, and always after the opening), it happens to you (an inner crisis, or a trouble in the land where you stand), or it
  // grows out of an earlier one. Never the same way twice in a row while another way is open
  function nextOne(S) { const o = O(S), r = dice(S, 40 + o.hist.length), l0 = pool(S, 2), l = l0.length ? l0 : pool(S, 2, true), near = trouble(S), grow = l.filter(X => (X.grows || []).some(g => o.left.includes(g))), happen = l.filter(X => X.kind === 'inner' || ((X.needs || {}).trouble || []).some(k => near.has(k))), pick = l.filter(X => X.kind !== 'inner');
    if (!l.length) { o.next = { at: moves(S) + TUNE.again }; return false; } const last = o.hist[o.hist.length - 1], open0 = !!last && last.k === 'opening', yours = open0 || (!!last && ((st(last.s) || { ends: {} }).ends[last.e] || {}).when === 'named'), ways = []; if (grow.length) ways.push('grow'); if (happen.length) ways.push('happen'); if (pick.length > 1 && (yours || !ways.length)) ways.push('choose');
    const others = ways.filter(w => w !== o.how), way = open0 && pick.length > 1 ? 'choose' : one(r, others.length ? others : ways.length ? ways : ['happen']);
    if (way === 'choose') { const a = one(r, pick), b = one(r, pick.filter(X => X !== a)); o.next = null; o.ask = { two: [a.id, b.id] }; hook('next', 'choose'); return true; }
    if (!begin(S, one(r, way === 'grow' ? grow : happen.length ? happen : l).id, way)) o.next = { at: moves(S) + TUNE.again }; return true; }

  // ---- what a choice, an end, a rule, or a fight does. What is not named here goes to the effects of the run (run.js, apply) ----
  const FX = {
    clue: (S, N, e, out, id, o) => clue(S, id, (o.out || {})[N.t], out),
    answer: (S, N, e, out) => { N.known = 1; out.push({ say: `${st(N.i).truth.ask} ${says(S, N.t)}`, ordeal: 1 }); hook('clue', 'answer'); },
    measure: (S, N, e, out) => change(S, e[1] === 'all' ? -N.m.n : e[1], e[2], out),
    weigh: (S, N, e, out) => { N.m[e[1]].push([dayOf(S), fill(S, e[2])]); note(S, fill(S, e[2]), 1, e[1]); out.push({ say: `${st(N.i).measure.sides[e[1] === 'a' ? 0 : 1]}: ${fill(S, e[2])}.`, ordeal: 1 }); },
    sell: (S, N, e, out) => { const n = e[1] === 'all' ? N.m.n : Math.min(e[1], N.m.n); change(S, -n, e[3], out); E.apply(S, [['coin', n * e[2]]], out); },
    give: (S, N, e, out) => { const k = e[3] || stops(N).find(k => N.c[k] === hereAt(S)); if (!k) return; const n = Math.min(e[1], N.m.n); N.gave[k] = (N.gave[k] || 0) + n; if (e[2]) N.flag['enough:' + k] = e[2]; if (n) change(S, -n, `for {${k}}`, out); },
    learn: (S, N, e, out) => { const q = e[1] || {}, f = friend(S); if (!f) return; const r = dice(S, 300 + (GR ? 31 * moves(S) : 0) + dayOf(S)), C = q.from === 'school' ? Object.values(Fight.CARDS).filter(K => learnable(K, f.q) && K.school === f.q.of && (K.tier || 0) <= 2 && !knows(f.l, K.id)).map(K => ({ id: K.id })) : deckCards(S), l = []; const n = Math.min(q.n || 1, C.length); while (l.length < Math.max(TUNE.pick, n) && C.length) l.push(C.splice(Math.floor(r() * C.length), 1)[0]); if (l.length) O(S).picks.push({ what: 'learn', l, n, how: q.how || null }); },
    forget: (S, N, e) => { const f = friend(S), n = Math.min(e[1] || 1, f ? f.l.length : 0); if (n) O(S).picks.push({ what: 'forget', l: f.l.slice(-TUNE.pick), n }); },
    rests: (S, N, e) => { N.rest = Math.max(N.rest, e[1]); },
    harder: (S, N, e) => { N.up += e[1]; },
    flag: (S, N, e) => { N.flag[e[1]] = e[2] == null ? 1 : e[2]; },
    later: (S, N, e) => { if (GR) return GR.later(S, N, e); /* 6b */ const r = dice(S, 500 + S.map.day); O(S).later.push({ s: N.i, id: e[1], at: moves(S) + e[2][0] + Math.floor(r() * (e[2][1] - e[2][0] + 1)) }); },
    hunted: (S, N, e, out) => { if (GR) return GR.hunted(S, N, e, out); /* 6b */ const c = api.waysCause && api.waysCause(S, e[1], e[2] || {}, true); out.push({ say: c ? 'Somebody will come after you for this.' : 'You are known for this.', ordeal: 1 }); },
    joins: (S, N, e, out) => { const o = O(S), id = e[1], m = S.me; if (E.room(S) <= 0 && m.followers.length) { const go = m.followers.slice().reverse().find(f => !(D.followers[f] || {}).stays); if (go) E.apply(S, [['unfollow', go]], out); } m.followers.push(id); E.refresh(S); o.friend = { id, s: N.i, l: N.m.l, plays: e[2] || 1 }; out.push({ k: 'follower', id }); },
    shut: (S, N, e, out) => { if (GR) return GR.shut(S, N, e, out); /* 6b */ const land = site(S, siteOf(S, e[1])).land; for (const s of W(S).sites) if (s.land === land && PLACES.village(s) && !(O(S).map[s.id] || []).includes('gone')) O(S).map[s.id] = ['shut', N.i]; out.push({ say: `The villages of ${W(S).lands[land].name} are shut to you.`, ordeal: 1 }); },
  };
  const LASTS = ['clue', 'answer', 'measure', 'weigh', 'sell', 'give', 'rests', 'harder', 'flag', 'later', 'joins', 'shut'];   // these need a story that lasts
  function run(S, fx, out, id, o) { for (const e of fx || []) { if (S.over) return; const N = nowOf(S); if (!FX[e[0]]) E.apply(S, [e], out); else if (N || !LASTS.includes(e[0])) FX[e[0]](S, N, e, out, id, o || {}); } }
  // ==== EXPANSION 4A begin: small things more that a story can say (README.md: "each", "hold", "late", "teach", "empty") ====
  // each: one or several of { per: a condition word that is a number, or 'flag' with `of`, term, n }: the fight has n more of the term for each
  function laterTerms(S, q, t) { for (const e of arr(q.each)) { const n = Number(value(S, { word: e.per, of: e.of || null })) || 0; if (n) t[e.term] = (t[e.term] || 0) + e.n * n; } if (t.leaveAfter != null) t.leaveAfter = Math.max(2, t.leaveAfter); if (t.rule) t.rule = t.rule.replace(/\{rounds\}/g, t.leaveAfter); }
  // hold: { lost, said, dead }: whoever you fight must live until the fight has lasted its rounds (terms.leaveAfter). Then `win` and `to` follow. If they die, the story goes to `lost` instead. Either way the fight pays nothing.
  //   said, dead: what the sheet after the fight says in the one case and in the other
  // late: { to, said }: whoever you fight must be beaten before the fight has lasted its rounds. If not, the story goes to `to`
  const NOTHING = { coin: [0, 0], cards: null };
  function heldOut(S, q, how, M) { const h = q && q.hold, l = q && q.late; if (l && how === 'left') { if (M) M.text = fill(S, l.said); return { stood: false, to: l.to }; } if (!h || !['left', 'slain', 'broke'].includes(how)) return null; const stood = how === 'left'; if (M) M.text = fill(S, stood ? h.said : h.dead); S.queue = S.queue.filter(m => m.kind !== 'cards'); return { stood, to: stood ? null : h.lost }; }
  // teach: ['teach', card, how]: the companion learns one card that the story names, whether or not it is of their kind
  function teachCard(S, id, how, out) { const f = friend(S); if (!f || !Fight.CARDS[id] || knows(f.l, id)) return false; f.l.push({ id }); if (f.story) note(S, fill(S, `${cardName(id)}${how ? ', ' + how : ''}`), 1); out.push({ say: `${f.q.name} has learned ${cardName(id)}.`, ordeal: 1, card: id }); hook('learn', id); return true; }
  FX.teach = (S, N, e, out) => { teachCard(S, e[1], e[2], out); };
  // empty: ['empty', part]: that place is abandoned for the rest of the run
  FX.empty = (S, N, e, out) => { if (GR) return; /* 6b: the words of the choice say it, and nobody comes back there */ const id = siteOf(S, e[1]); if (id == null || O(S).map[id]) return; O(S).map[id] = ['gone', N.i, 1]; out.push({ say: `${nameOf(S, id)} is abandoned.`, ordeal: 1 }); };
  LASTS.push('teach', 'empty');
  // ==== EXPANSION 4A end ====
  // the fight of a choice: { foe, name, lvl, terms, last, each: { per, term, n }, hold, late, win, yield }
  function toFight(S, o, more) { const q = o.fight, N = nowOf(S), t = Object.assign({}, q.terms); if (typeof t.deck === 'string') t.deck = friendCards(S, t.deck).map(c => ((D.held || {}).as || {})[c.id] || (D.held || {}).other).filter(id => Fight.CARDS[id]);   // deck: the id of a companion. Whoever comes for you plays what the companion learned, in the cards of an enemy that do the same
    let lvl = E.levelNow(S) + (q.lvl || 0); if (q.last && N) { t.noYield = true; lvl += N.up + Math.min(TUNE.laterMost, O(S).hist.length); if (N.knew) t.openDraw = TUNE.knew; } if (N) laterTerms(S, q, t);
    if (GR) return GR.fight(S, { q, terms: t, name: q.name ? fill(S, q.name) : null, up: lvl - E.levelNow(S) }, more);   // 6b
    S.pending = { n: { type: 'fight', foe: q.foe, name: q.name ? fill(S, q.name) : null, lvl: Math.max(0, lvl), terms: t, asked: true, pays: q.hold ? NOTHING : null, ordeal: Object.assign({ last: !!q.last, win: q.win || null, yield: q.yield || null }, q.hold ? { hold: q.hold } : null, q.late ? { late: q.late } : null, more) } }; E.advance(S); }

  // ---- what stands open now: cards to choose from, a beat, the choice of the next story, or the step ----
  const beatOf = a => { const X = st(a.s); return X ? (a.x ? (X.after || {})[a.b] : (X.beats || []).find(q => q.id === a.b)) || null : null; };
  const here = (S, N, q) => q.each ? waiting(N).some(k => N.c[k] === hereAt(S)) : !q.at || arr(q.at).some(k => siteOf(S, k) === hereAt(S));
  function open(S) { if (!on(S)) return null; const o = O(S), N = o.now; if (o.picks.length) return { k: 'pick', p: o.picks[0] }; if (o.ask && o.ask.two) return { k: 'next', two: o.ask.two }; if (o.ask) { const q = beatOf(o.ask); if (q) return { k: 'beat', q, id: q.id || o.ask.b, x: o.ask.x }; } if (N) { const q = stepOf(N); return { k: 'step', q, id: N.s, here: here(S, N, q) }; } return null; }
  const optsOf = (S, X) => !X || X.k === 'pick' || X.k === 'next' || (X.k === 'step' && !X.here) ? [] : (X.q.choices || []).filter(o => !o.if || holds(S, o.if));
  function whyNot(S, o) { const N = nowOf(S), fx = o.fx || [], sum = f => fx.reduce((n, e) => n + (f(e) || 0), 0), coin = sum(e => e[0] === 'coin' && e[1] < 0 ? -e[1] : 0), body = sum(e => e[0] === 'body' && e[1] < 0 ? -e[1] : 0), nerve = sum(e => e[0] === 'nerve' && e[1] < 0 ? -e[1] : 0);
    if (S.me.coin < coin) return `You have ${S.me.coin} coin.`; if (body && S.me.body <= body) return `You have ${S.me.body} Health.`; if (S.me.nerve < nerve) return `You have ${S.me.nerve} Nerve.`;
    if (N && N.m && N.m.n != null) { const n = sum(e => e[0] === 'give' || e[0] === 'sell' ? (e[1] === 'all' ? 1 : e[1]) : e[0] === 'measure' && e[1] < 0 ? -e[1] : 0); if (n > N.m.n) return `You have ${st(N.i).measure.units && N.m.n !== 1 ? `${N.m.n} ${st(N.i).measure.units}` /* EXPANSION 4A: a plural of its own */ : plural(N.m.n, st(N.i).measure.unit)}.`; }
    for (const e of fx) { if ((e[0] === 'clue' || e[0] === 'answer') && N && known(N)) return 'You know the answer already.'; if (e[0] === 'learn' && (e[1] || {}).from !== 'school' && !deckCards(S).length) return 'Your deck holds no such card.'; if (e[0] === 'forget' && !(friend(S) || { l: [] }).l.length) return 'There is nothing to forget.'; }
    return E.lack(S, { fx: fx.filter(e => !FX[e[0]]), need: o.need, foul: o.foul }) || null; }
  // Whatever asks must be answered (the designer, 1 January): you can neither travel nor camp past it. Two ways are left open: where none of the choices can be paid, and where a step says that you may come back with more (`later`)
  const ordealHolds = S => { const X = open(S); if (!X) return null; if (X.k === 'pick' || X.k === 'next') return 'Choose first.'; if (X.k === 'step' && X.q.later && holds(S, X.q.later)) return null; return optsOf(S, X).some(o => !whyNot(S, o)) ? 'Choose first.' : null; };
  // why you may go on without an answer: 'later' (you may come back with more), 'none' (no choice can be paid), or null
  const leaveOf = (S, X) => !X || ordealHolds(S) || !optsOf(S, X).length ? null : X.k === 'step' && X.q.later && holds(S, X.q.later) ? 'later' : 'none';
  // the places where a step waits with choices: known to the map before you walk there
  const ordealAsks = S => { const N = on(S) ? nowOf(S) : null, q = N && stepOf(N); return q && (q.choices || []).length ? goals(S).map(g => g.site) : []; };
  const ordealOff = S => E.idleNow(S) ? null : 'Not now.';
  const goals = S => { const N = nowOf(S); if (!N) return []; const q = stepOf(N), keys = q.each ? waiting(N) : arr(q.at).filter(k => !(q.done && q.done[k] && holds(S, q.done[k])) /* EXPANSION 4A: there is nothing more to do at this place */); return keys.map(k => { const id = siteOf(S, k); return id == null ? null : { part: k, site: id, name: nameOf(S, id), days: away(S, id) }; }).filter(Boolean).filter((g, i, l) => l.findIndex(x => x.site === g.site) === i).sort((a, b) => (a.days || 0) - (b.days || 0)); };
  const factsOf = (S, l) => (l || []).filter(f => typeof f === 'string' || !f.if || holds(S, f.if)).map(f => fill(S, typeof f === 'string' ? f : f.say));
  const passageOf = (S, q) => q.passage ? { text: fill(S, q.passage.text), original: q.passage.original, source: q.passage.source } : null;
  function ordealNow(S) { if (!on(S)) return null; const o = O(S), N = o.now, X = open(S), Y = N ? st(N.i) : null, q = X && X.q, base = { id: Y ? Y.id : o.ask && o.ask.s || null, title: Y ? Y.title : 'Your Ordeal', goal: N ? fill(S, stepOf(N).goal) : null, where: goals(S), facts: Y ? factsOf(S, arr(stepOf(N).facts).concat(Y.facts || [])).slice(0, TUNE.facts) : [], choices: [], ask: null, holds: !!ordealHolds(S), leave: null, over: false, art: Y ? Y.art || null : null, line: null, passage: null, rules: factsOf(S, rules(S).filter(r => r.say)), truth: Y && Y.truth ? { ask: Y.truth.ask, left: left(N).filter(a => !known(N) || a === N.t).map(a => says(S, a)), known: known(N) } : null, measure: Y && Y.measure ? { form: Y.measure.form, name: Y.measure.name, unit: Y.measure.unit || null, sides: Y.measure.sides || null, n: size(N.m), max: N.m.max || null, l: N.m.l ? N.m.l.map(c => Object.assign({}, c)) : N.m.a ? [N.m.a.map(x => x[1]), N.m.b.map(x => x[1])] : null } : null, log: N ? N.log.map(([d, at, t, n]) => ({ day: d, name: nameOf(S, at), text: t, n })) : [] };
    if (!X) return o.done && o.done.at === moves(S) ? Object.assign(base, { id: o.done.id, title: o.done.title, goal: o.done.end, art: (st(o.done.id) || {}).art || null, facts: o.done.facts, passage: o.done.passage || null, over: true }) : null;
    if (X.k === 'pick') { const f = friend(S); return Object.assign(base, { ask: `Choose ${plural(X.p.n, 'card')}. ${f ? f.q.name : ''} ${X.p.what === 'learn' ? 'learns' : 'forgets'} ${X.p.n === 1 ? 'it' : 'them'}.`, choices: X.p.l.map(c => ({ say: cardName(c), does: [], off: null, card: c })) }); }
    if (X.k === 'next') return Object.assign(base, { title: 'The next Ordeal', goal: 'Choose one of two.', choices: X.two.map(id => ({ say: st(id).title, does: [st(id).asks], off: null, art: st(id).art || null })) });
    return Object.assign(base, { ask: X.k === 'beat' ? fill(S, q.goal) : null, art: q.art || base.art, line: q.line ? fill(S, q.line) : null, passage: passageOf(S, q), leave: leaveOf(S, X), choices: optsOf(S, X).map(o => ({ say: fill(S, o.say), does: arr(o.does).map(t => fill(S, t)), off: whyNot(S, o), card: null })) }, X.k === 'beat' && X.x ? { title: st(o.ask.s).title } : null); }

  // ---- choosing ----
  function ordealDo(S, i) { if (!on(S) || ordealOff(S)) return false; const o = O(S), X = open(S), N = o.now, out = []; if (!X) return false;
    if (X.k === 'pick') { const p = X.p, c = p.l.splice(i, 1)[0]; if (!c) return false; S.note = out; const f = friend(S); if (p.what === 'learn') learnCard(S, c, p.how, out); else if (f) { f.l.splice(f.l.findIndex(x => x.id === c.id), 1); if (f.story) note(S, `${cardName(c)}, forgotten`, -1); out.push({ say: `${f.q.name} has forgotten ${cardName(c)}.`, ordeal: 1 }); } if (--p.n <= 0 || !p.l.length) o.picks.shift(); S.last = { ordeal: 'pick', card: c.id }; after(S); return true; }
    if (X.k === 'next') { const id = X.two[i]; if (!id) return false; S.last = { ordeal: 'next', id }; o.ask = null; S.note = out; if (!begin(S, id, 'choose')) o.next = { at: moves(S) + 1 }; return true; }
    const c = optsOf(S, X)[i]; if (!c || whyNot(S, c)) return false; S.last = { ordeal: X.id, choice: i, say: c.say }; hook('choice', `${o.ask ? o.ask.s : N.i}/${X.id}/${c.say}`); S.note = out; const beat = X.k === 'beat', step = N && N.s; if (beat) o.ask = null;
    run(S, c.fx, out, X.id, c); if (S.over) return true;
    if (c.fight) { toFight(S, c, beat ? { to: null, over: c.to || null } : { to: c.to || 'next', step }); return true; }
    if (c.to) go(S, c.to); else if (!beat && N && N.s === step) { if (X.q.each) { const k = waiting(N).find(k => N.c[k] === hereAt(S)); if (k) N.gave[k] = 0; } else go(S, 'next'); }
    after(S); return true; }

  // ---- the steps. go(S, to): the id of a step, 'next', 'end' (the first end whose condition holds), or 'end:<id>'; or one of these for each answer ----
  function go(S, to) { const N = nowOf(S); if (!N) return; if (to === 'next') to = stepOf(N).next; if (to && typeof to === 'object') to = to[N.t] || to.any; if (/^end/.test(to)) return finish(S, to.slice(4) || null); if (!st(N.i).steps[to]) throw new Error(`${N.i}: no step "${to}"`); N.s = to; N.told = 0; show(S); hook('step', `${N.i}/${to}`); }
  const show = S => { if (GR) return GR.show(S); /* 6b */ for (const g of goals(S)) E.learn(S, g.site, 2); };   // the goal is on the map
  function settle(S) { for (let guard = 0; guard < 20; guard++) { const N = nowOf(S); if (!N) return; if (N.over) return finish(S, N.over); const q = stepOf(N), X = st(N.i);
      if (arr(q.at).includes('least') && N.c.least == null) { N.c.least = leastOf(S, N); show(S); }
      if (q.each) { if (N.m.n > 0 && waiting(N).length) return; for (const k of waiting(N)) N.gave[k] = 0; go(S, 'next'); continue; }
      if (!here(S, N, q)) return;
      if (q.tells) { const b = GR ? null /* 6b: there, what happens on the way does not wait at a door */ : (X.beats || []).find(b => b.always && !N.seen.includes(b.id) && (!b.if || holds(S, b.if))); if (b) { if (!O(S).ask) offer(S, b); return; } if (!N.told) { N.told = N.past = 1; N.knew = known(N) ? 1 : 0; N.known = 1; if (!N.knew) note(S, says(S, N.t), 0); hook('tells', N.t, N.knew); } }   // here the answer is told. The beats that always come have come before
      if (q.choices) return; go(S, 'next'); } }

  // ---- the end: what was done on the way decides which. It leaves a mark on the character for the rest of the run ----
  function finish(S, id) { const o = O(S), N = o.now, X = st(N.i), key = id || Object.keys(X.ends).find(k => X.ends[k].when !== 'named' && holds(S, X.ends[k].when)), Y = X.ends[key], out = S.note = S.note || []; if (!Y) throw new Error(`${N.i}: no end "${id}"`);
    const passage = passageOf(S, Y), facts = arr(Y.changes).map(t => fill(S, t)), rule = fill(S, Y.rule), life = fill(S, Y.life); if (X.companion) o.kept[X.companion.id] = N.m.l; if (GR) GR.rounds(S, N, stops(N).map(k => (N.gave[k] || 0) >= need(N, k) && !Y.none), out); else /* 6b */ for (const k of stops(N)) o.map[N.c[k]] = [(N.gave[k] || 0) >= need(N, k) && !Y.none ? 'fed' : 'gone', N.i];
    const WHY = (typeof module !== 'undefined' && module.exports ? require('./data/origins.js') : root.OriginLines || {})[`${N.i}|=${key}`]; run(S, WHY ? (Y.fx || []).map(e => e[0] === 'burden' ? [e[0], e[1], e[2] || 1, WHY] : e) : Y.fx, out, null, {}); if (S.over) return; o.marks.push({ s: N.i, e: key, d: dayOf(S), name: Y.name || null, rule: rule || null, life }); o.hist.push({ s: N.i, k: o.how === 'opening' ? 'opening' : kindOf(X) || X.kind, e: key, t: N.t, d0: N.d0, d1: dayOf(S), m: moves(S) - N.m0 }); if (X.leaves) o.left.push(X.leaves);
    const r = dice(S, 700 + o.hist.length); o.now = null; o.ask = null; o.done = { id: X.id, title: X.title, end: fill(S, Y.title), facts, passage, at: moves(S) }; o.next = { at: moves(S) + TUNE.quiet[0] + Math.floor(r() * (TUNE.quiet[1] - TUNE.quiet[0] + 1)) }; hook('end', `${X.id}/${key}`, moves(S) - N.m0); }

  // ---- beats: when one of them comes ----
  // start: at once · night: after a night in camp, or at the latest after TUNE.late moves · camp: after a night in camp · town: you stand in a town · road: you come to a place that is no town
  // half: half the days to the first goal are behind you · near: the goal is one day away · fight: after a fight you won
  const offer = (S, q) => { const N = nowOf(S); N.seen.push(q.id); O(S).ask = { b: q.id, s: N.i }; hook('beat', `${N.i}/${q.id}`); return true; };
  const tellsMore = q => (q.choices || []).some(o => (o.fx || []).some(e => e[0] === 'clue' || e[0] === 'answer'));   // it offers a clue: it does not come once the answer is known
  function comes(S, N, q, ev) { if (!N.r.includes(q.id) || N.seen.includes(q.id) || (q.if && !holds(S, q.if)) || (!q.any && N.past) || (!q.always && known(N) && tellsMore(q))) return false; const town = site(S, S.map.at).kind === 'town'; if (ev !== 'move') return q.when === ev || (q.when === 'night' && ev === 'camp');
    if (q.when === 'night') return moves(S) - N.m0 >= TUNE.late; if (q.when === 'town') return town; if (q.when === 'road') return !town; const l = goals(S).map(g => g.days).filter(n => n != null), far = l.length ? Math.min(...l) : null; if (far == null) return false; if (q.when === 'half') return far <= N.w0 / 2 && moves(S) > N.m0; return q.when === 'near' && far <= 1; }
  function events(S) { const N = nowOf(S), X = st(N.i); if (O(S).ask) return; for (const ev of [N.ev, N.mv !== moves(S) ? 'move' : null]) { if (!ev) continue; if (ev === 'move') N.mv = moves(S); else N.ev = null; const l = (X.beats || []).filter(q => comes(S, N, q, ev)), q = l.find(q => q.always) || l[0]; if (q) { offer(S, q); return; } } }
  // a goal that has been lost in the meantime (a town sacked or left empty) is looked for anew
  function recast(S) { const N = nowOf(S), X = st(N.i); for (const g of goals(S)) { const q = X.cast[g.part]; if (!q || g.site === S.map.at || !isLost(S, g.site)) continue; const d = E.reckon(S, S.map.at).d, used = new Set(Object.values(N.c)), l = W(S).sites.filter(s => PLACES[q.place](s) && !used.has(s.id) && s.id !== S.map.at && d[s.id] >= 1 && d[s.id] < 40 && !L.closed(S, s.id)).sort((a, b) => d[a.id] - d[b.id]); if (!l.length) continue; N.c[g.part] = l[0].id; E.learn(S, l[0].id, 2); const say = `${g.name} is lost. Go to ${nameOf(S, l[0].id)} instead`; note(S, say, 0); (S.note = S.note || []).push({ say: say + '.', ordeal: 1 }); } }
  // after each step of the run, when nothing is open: the story goes on
  function after(S) { if (GR) { if (nowOf(S)) settle(S); return; } /* 6b: when something comes is the Gauntlet’s own to say */ if (!on(S) || !E.idleNow(S)) return; const o = O(S); if (o.now) { recast(S); settle(S); } if (o.now) return events(S); if (o.ask || o.picks.length) return;
    const g = o.map[S.map.at]; if (g && g[0] === 'gone' && !g[2]) { g[2] = 1; if ((st(g[1]) || { after: {} }).after.gone) { o.ask = { b: 'gone', s: g[1], x: 1 }; return; } }
    const k = o.later.findIndex(x => x.at <= moves(S)); if (k >= 0) { const x = o.later.splice(k, 1)[0]; o.ask = { b: x.id, s: x.s, x: 1 }; return; }
    if (o.next && moves(S) >= o.next.at) nextOne(S); }

  // ---- laid over the run ----
  function advance(S) { E.advance(S); after(S); }
  function next(S) { const ok = E.next(S); if (ok) after(S); return ok; }
  const renown = S => api.renown ? api.renown(S) : 0;
  function travel(S, id) { if (ordealHolds(S)) return false; const was = nowOf(S), ok = E.travel(S, id); if (!ok || !on(S) || S.over) return ok; const o = O(S), s = site(S, S.map.at), out = S.note = S.note || []; if (o.ask && !o.ask.two) o.ask = null;   // a beat of which no choice could be paid is over once you go on
    if (was) befalls(S, s.kind === 'town' ? 'town' : 'road', out); if ((o.map[s.id] || [])[0] === 'fed' && !(L && L.closed(S, s.id)) && !S.over) { const m = S.me, b = m.max - m.body, n = m.nerveMax - m.nerve; if (b > 0 || n > 0) { m.body = m.max; m.nerve = m.nerveMax; out.push({ say: `You eat and rest in ${nameOf(S, s.id)} for nothing.`, ordeal: 1 }); } } after(S); return ok; }
  function daysOf(S, e) { return E.daysOf(S, e) + (nowOf(S) ? rules(S).reduce((n, r) => n + (r.days && (!r.if || holds(S, r.if)) ? r.days : 0), 0) : 0); }
  function camp(S, nights) { if (ordealHolds(S)) return false; const N = nowOf(S), day = S && S.map && S.map.day, ok = E.camp(S, nights); if (ok && N && S.map.day > day && !S.over) { const M = [S.modal].concat(S.queue).find(m => m && m.out); befalls(S, 'camp', M ? M.out : S.note = S.note || []); if (nowOf(S) === N) N.ev = 'camp'; after(S); } return ok; }
  // a village that was abandoned is empty, and one that shut its gate to you stays shut
  function meet(S, s, b) { const m = on(S) && O(S).map[s.id]; if (!m || m[0] === 'fed') return E.meet(S, s, b); E.learn(S, s.id, 3); if (m[0] === 'gone' && !m[2] && (st(m[1]) || { after: {} }).after.gone && !nowOf(S)) return; E.push(S, { kind: 'result', title: s.name || 'A village', text: m[0] === 'gone' ? 'This village is abandoned. There are no services here.' : 'This village is shut to you.', out: [] }); }
  // a rival of the road who is slain in a story is dead on the road as well
  const rival = (S, foe) => { const V = D.wanderers && D.wanderers.RIVALS.find(r => r.foe === foe); return V ? ((S.map.road || {}).r || []).find(r => r.i === V.id) || null : null; }, alive = (S, foe) => (rival(S, foe) || {}).x !== 'dead';
  function slew(S, foe) { const R = rival(S, foe); if (R && R.x !== 'dead') Object.assign(R, { x: 'dead', s: S.map.at, t: null, j: null, q: 1, c: 0, l: R.l.concat([[S.map.day, 'you', S.map.at, null, 1]]) }); }
  function openFight(S, n) { const r = E.openFight(S, n), q = n && n.ordeal; if (q && S.fight) { if (S.fight.foe.id !== n.foe) { Fight.begin(S, n.foe, n.lvl, termsFor(S, n, n.terms, n.foe)); if (n.name) S.fight.foe.name = n.name; } S.ctx.ordeal = q; } return r; }   // the enemy of a story is who it says, whatever the law of a land makes of others
  function termsFor(S, n, extra, foe) { const more = nowOf(S) && !(n.ordeal && n.ordeal.last) ? rules(S).filter(r => r.terms && (!r.if || holds(S, r.if))).map(r => r.terms) : [], t = E.termsFor(S, n, more.length ? Object.assign({}, ...more, extra) : extra, foe) || {}, f = friend(S);
    if (f) t.friend = friendTerm(f, n.ordeal && n.ordeal.last); return t; }
  function friendTerm(f, last) { return { id: f.q.id, name: f.q.name, of: f.q.of, l: f.l.map(c => Object.assign({}, c)), plays: f.plays + (f.story && last && f.l.length >= (f.q.more || 99) ? 1 : 0), learns: !f.q.fixed /* EXPANSION 4A: whoever learns only what the story teaches */, rest: !!f.rest }; }
  function fightOver(S) { const F = S.fight, q = (S.ctx || {}).ordeal || (GR ? GR.asked(S) : null) /* 6b */, how = F && F.done, got = F && F.friend && F.friend.got, foe = F && F.foe.id, called = F && F.foe.name, rounds = F && F.round /* 6b */, was = renown(S), ok = E.fightOver(S); if (!ok || !on(S) || S.over) return ok; const o = O(S), N = o.now, M = [S.modal].concat(S.queue).find(m => m && m.kind === 'result' && m.out), out = M ? M.out : S.note = S.note || [], won = E.won(how);
    if (how === 'slain' && !GR) slew(S, foe); fought(S, { q, how, got, called, out, M, won, rounds, renown: renown(S) - was }); after(S); return ok; }
  // what a fight does to a story: for both grounds (6b)
  function fought(S, { q, how, got, called, out, M, won, rounds, renown }) { const N = O(S).now;
    if (N && N.rest > 0) N.rest--; if (got) learnCard(S, got, `in the fight against ${String(called).replace(/^The /, 'the ')}`, out);
    const held = !S.over && heldOut(S, q, how, M);   // EXPANSION 4A
    if (how === 'yield') befalls(S, 'yield', out); else if (won) befalls(S, 'win', out); if (renown > 0) befalls(S, 'renown', out, renown); if (GR && !S.over) GR.fought(S, how, rounds, out);   // 6b: moments that only the Gauntlet has
    if (q && !S.over) { const fx = how === 'yield' ? q.yield : held && !held.stood ? null : q.win; run(S, fx, out, null, {}); if (nowOf(S) === N && N) { if (held && held.to) go(S, held.to); else if (q.over && how !== 'yield') go(S, q.over); else if (q.to && N.s === q.step && (how !== 'yield' || q.yield)) go(S, q.to); } }
    if (N && nowOf(S) === N && won) N.ev = 'fight'; }
  function sight(S, id) { const o = E.sight(S, id), m = on(S) && O(S).map[id]; if (o && m && m[0] !== 'fed') o.gate = { state: m[0] === 'gone' ? 'empty' : 'shut', text: m[0] === 'gone' ? 'Abandoned. No services.' : 'Shut to you for the rest of the run.' }; return o; }
  if (L) { const gone0 = L.gone, closed0 = L.closed; L.gone = S => gone0(S) || !!(on(S) && (O(S).map[S.map.at] || [])[0] === 'gone'); L.closed = (S, id) => closed0(S, id) || !!(on(S) && O(S).map[id] && O(S).map[id][0] !== 'fed'); }

  const attached = { ordealOn, ordealNow, ordealDo, ordealOff, ordealHolds, ordealAsks, ordealHook: null, ordealFx: Object.fromEntries(Object.keys(FX).map(k => [k, 1])),
    ordealMarks: S => !on(S) ? [] : O(S).marks.map(m => ({ id: m.s, title: (st(m.s) || {}).title || m.s, end: m.e, day: m.d, name: m.name, rule: m.rule, life: m.life })),
    ordealIds: S => !on(S) ? [] : O(S).hist.map(h => h.s).concat(O(S).now ? [O(S).now.i] : []),
    ordealFits: (S, id) => on(S) && !!st(id) && !!casting(S, st(id), 1, true) };
  return { advance, travel, daysOf, camp, meet, next, openFight, termsFor, fightOver, sight, api: attached, nextOne: GR ? nextOne : null,
    inner: GR ? { O, st, nowOf, stepOf, beatOf, begin, pool, kindOf, open, optsOf, whyNot, holds, known, rules, befalls, offer, settle, goals, waiting, stops, siteOf, nameOf, fill, active, friend, friendTerm, fought, change, arr, one, dice, run } : null };   /* 6b */ }

const out = { attach, parse, compare, WORDS, PLACES: Object.keys(PLACES), WHEN, ON, TUNE };
if (NODE) module.exports = out; else root.Ordeal = out;
})(typeof self !== 'undefined' ? self : this);
