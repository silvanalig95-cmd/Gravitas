// Gravitas — what is new in a stretch of the Gauntlet: rules, shapes, decisions, small things on the way, and other kinds of pay. Pure rules, no page.
// Told in design/gauntlet/GAUNTLET.md, WHAT IS NEW IN A STRETCH. The words and the numbers are in data/x4e.js, the sheets are drawn by ui/x4e-view.js within ui/gauntlet-view.js.
//
// gauntlet.js deals at most one new thing a stretch, from the list GAUNTLET_EXTRAS (EXTRAS there). This file puts its shapes, rules and decisions into that list, and lays the rest over the mode through HOOK.
// What it keeps is plain data in S.g.g4, made when it is first needed, so a run saved before this file was there goes on:
//   S.g.g4 = { st: what belongs to this stretch alone (made anew with each), names [ids: what they call you], next { terms, up, note }: about your next fight, later [{ id, wins }]: cards on their way to you,
//              haps { [id]: times }, last (the last kind of pay), mem { thrown { id }, unpaid, lord, kept, lost: names, seen } }
//   st = { rule, hapAt, hap, comesAt, met, wary (Guard the lord has more), part (Health the lord lacks), friend (who strikes for you), ready [{ id, terms, text, at, foe, undone }], table [cards the lord took], awake, buried, body }
//   a step carries: new (gauntlet.js), asked, quiet (its fight begins without a sheet), open, grounds, ground, watched (Guard), toll, gate, gift, mark, rested, nx (what was `next` when it was laid)
// Two sheets of its own: an event with g: 'turn' (cols: what each of the first options is, drawn side by side) before a step, and a sheet of kind 'g4' (the same) or 'table' under what a fight brought.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Fight = node ? require('./fight.js') : root.Fight, Run = node ? require('./run.js') : root.Run, G = node ? require('./gauntlet.js') : root.Gauntlet, Draft = node ? require('./draft.js') : root.Draft, Land = node ? require('./land.js') : root.Land, X = node ? require('./data/x4e.js') : root.X4E, D = Run.D;
const { HOOK, EXTRAS, SHAPES, RULES, ORDERS, dice, weighted, pick, plural, opt, nameOf, lay, isFight } = G, FX = Run.ALSO.fx, WORDS = Run.ALSO.words, FITS = Run.ALSO.fits, T = X.TURNS, C = () => Fight.CARDS;

const own = S => { const g = S.g; return g.g4 || (g.g4 = { st: {}, names: [], next: null, later: [], haps: {}, last: null, mem: {} }); }, now = S => own(S).st, last = g => g.steps[g.steps.length - 1], at = S => S.g.steps[S.g.at];
const rolls = (S, word) => dice(S.g.seed, `${word} ${S.g.n}${S.g.fork || ''}`), low = n => String(n).replace(/^The /, 'the '), cardName = id => (C()[id] || { name: id }).name, some = (r, l, n) => { const from = l.slice(), out = []; while (out.length < n && from.length) out.push(from.splice(Math.floor(r() * from.length), 1)[0]); return out; };
const lordOf = S => nameOf(last(S.g)), ruleOf = S => X.RULES[now(S).rule] || null, wordOf = (R, g) => typeof R.rule === 'function' ? R.rule(g) : R.rule;
const free = c => !c.bound && !c.errand && !c.lent, plain = c => Fight.def(c).type !== 'burden' && free(c);
// a sheet with its choices side by side. cols: [{ sign, from, title, lines, cards, gear, coin, foe, label, and of an option: fx, need, off, text }], foot: options that only stand under them
const OPTION = ['label', 'fx', 'need', 'off', 'text', 'hint', 'gives'], split = cols => ({ cols: cols.map(c => { const o = {}; for (const k in c) if (!OPTION.includes(k)) o[k] = c[k]; return o; }), options: cols.map(c => { const o = { hint: null, fx: [] }; for (const k of OPTION) if (c[k] !== undefined) o[k] = c[k]; return o; }) });
const turn = (dec, words, cols, foot) => { const x = split(cols); return Object.assign({ kind: 'event', g: 'turn', dec, who: null, text: '' }, words, { cols: x.cols, options: x.options.concat(foot || []) }); };
const under = (S, dec, words, cols, none) => { const x = split(cols); Run.push(S, Object.assign({ kind: 'g4', dec, text: '' }, words, { cols: x.cols, options: x.options, none: none || 'Take nothing' })); };
Run.ALSO.sheets.g4 = (S, j) => { const M = S.modal; if (!M || M.kind !== 'g4') return false; const o = j == null ? null : M.options[j]; if (j != null && (!o || o.off || Run.lack(S, o))) return false; S.last = { sheet: 'g4', id: M.dec, option: j }; S.note = []; if (o) Run.apply(S, o.fx, S.note); if (!S.over) Run.advance(S); return true; };

// ======== the list ========
for (const id of Object.keys(X.SHAPES)) { const s = X.SHAPES[id]; if (!SHAPES[id]) SHAPES[id] = { from: s.from, name: s.name, rule: s.rule, orders: s.orders || ORDERS, hidden: !!s.hidden }; }
const reg = (id, W, o) => { if (!EXTRAS.some(x => x.id === id)) EXTRAS.push(Object.assign({ id, from: W.from || 2, weight: W.w, takes: W.takes || null }, o)); };
for (const id of Object.keys(X.SHAPES)) reg(id, X.SHAPES[id], { shape: id, fits: ({ g }) => id !== 'g4-markets' || g.dry < RULES.dry + 1, fork: !X.SHAPES[id].hidden && id !== 'g4-fog' });
for (const x of EXTRAS) if (['hunt', 'siege', 'night', 'empty'].includes(x.id)) x.fork = true;   // which of two lands: a stretch can be offered there with one of these shapes
for (const id of Object.keys(X.RULES)) reg(id, X.RULES[id], { deal: S => { now(S).rule = id; if (X.RULES[id].offer) for (const s of S.g.steps) s.way = null; } });
Object.assign(RULES.extra, X.ODDS);

// ---- the decisions ----
const freeNow = s => !s.s && !s.back && !s.new && !s.gate && !s.quiet, bare = s => { delete s.alt; delete s.stake; };
reg('g4-dead', T['g4-dead'], { deal: (S, { step }) => { step.spoils = 'dead'; step.way = null; } });
reg('g4-open', T['g4-open'], { deal: (S, { step }) => { step.opens = true; step.spoils = 'cards'; if (step.way !== 'sets') step.way = null; } });
reg('g4-ground', T['g4-ground'], { deal: (S, { step, dice: r }) => { step.term = null; step.grounds = some(r, Object.keys(X.GROUNDS), 2); } });
reg('g4-first', T['g4-first'], { order: T['g4-first'].order, deal: (S, { steps, dice: r }) => { const l = steps.map((s, i) => i).filter(i => i + 1 < steps.length && steps[i].k === 'fight' && steps[i + 1].k === 'fight' && freeNow(steps[i]) && freeNow(steps[i + 1])); if (!l.length) return false;
  const i = pick(r, l), [a, b] = [steps[i], steps[i + 1]]; for (const s of [a, b]) { bare(s); s.new = 'g4-first'; } a.pair = true; b.quiet = true; b.watched = 3 + 3 * S.g.grade; } });
reg('g4-rain', T['g4-rain'], { deal: (S, { step, dice: r }) => { const g = S.g, i = g.steps.indexOf(step), W = now(S).was || {}, sell = g.steps.filter(s => s !== step && s.services), before = sell.filter(s => g.steps.indexOf(s) < i), faces = l => l.flatMap(s => s.people || []).filter(Boolean).map(p => p.id), near = (W.late || []).concat(faces(before)).slice(-4).concat(faces(sell.filter(s => !before.includes(s)))), end = [g.market, g.late];
  // all three stand there: they are dealt anew, and nobody and nothing comes again so soon
  for (let n = 0; n < 8; n++) { for (const p of step.people || []) if (p && g.met && g.met[p.id]) g.met[p.id]--; g.market = ((before[before.length - 1] || {}).services || W.market || []).concat(sell.filter(s => !before.includes(s)).flatMap(s => s.services)); g.late = near.slice(-4); step.all = true; G.dealSellers(S, step, r, G.pools(g.kind, g.n).services); if (!faces([step]).some(id => near.includes(id))) break; }
  if (sell.length > before.length) [g.market, g.late] = end; else g.late = near.concat(faces([step])).slice(-7); step.mood = 'cheap'; } });
reg('g4-guide', T['g4-guide'], { deal: (S, { steps, step }) => { const i = steps.indexOf(step), l = steps.filter((s, j) => j > i && s.k === 'fight' && freeNow(s)); if (l.length < 2) return false; for (const s of l.slice(0, 2)) { bare(s); s.new = 'g4-guide'; } } });
reg('g4-divide', T['g4-divide'], {});
reg('g4-wounded-man', T['g4-wounded-man'], {});
reg('g4-toll', T['g4-toll'], { deal: (S, { steps }) => { const s = steps.find(s => s.k === 'fight'); if (!s || steps.indexOf(s) > 1 || !freeNow(s)) return false; bare(s); s.new = 'g4-toll'; s.toll = true; } });
reg('g4-name', T['g4-name'], { fits: ({ g }) => ((g.g4 || {}).names || []).length < 3 });
reg('g4-land', T['g4-land'], { fits: ({ g }) => ((g.extras || {})['g4-land'] || 0) < 2, deal: S => !!S.g.landed });
// the lord makes ready: three preparations, each in the hands of an enemy who stands on the way
reg('g4-ready', T['g4-ready'], { deal: (S, { steps, dice: r }) => { const g = S.g, L = last(g), l = steps.filter(s => (s.k === 'fight' || s.k === 'elite') && freeNow(s)); if (l.length < 3) return false; l.sort((a, b) => !!a.alt - !!b.alt); const three = l.slice(0, 3).sort((a, b) => steps.indexOf(a) - steps.indexOf(b)), E = Fight.FOES[L.foe], body = E.body[0] + E.body[1] * 3, left = Object.keys(X.READY);
  now(S).ready = three.map(s => { delete s.alt; s.new = 'g4-ready'; const id = weighted(r, left, k => X.READY[k].w); left.splice(left.indexOf(id), 1); return Object.assign({ id, at: steps.indexOf(s), foe: s.foe }, X.READY[id].make(g.grade, g.n, body)); }); } });

// ======== dealing: what the shapes need, another kind of pay, and where something happens ========
HOOK.reset.push(S => { own(S).st = { was: { way: S.g.way, market: S.g.market, late: (S.g.late || []).slice(-4) } }; });   // was: who sold you something last, for a market that is dealt a second time
HOOK.dealt.push(S => { const g = S.g, st = now(S), r = rolls(S, 'further'), steps = g.steps, F = g.force4 || {}, before = steps.findIndex(s => s.k === 'lord'); if (g.landed) g.extra = 'g4-land';
  if (g.shape === 'g4-gate') { const l = steps.filter(s => s.gate); l.forEach((s, i) => { s.spoils = i < l.length - 1 ? 'gate' : 'gates'; s.way = null; bare(s); }); }
  if (g.shape === 'g4-markets' && !steps.some(s => s.spoils === 'salve')) { const l = steps.filter(s => s.k === 'fight'), s = l.find(s => s.spoils !== 'cards' && !s.alt) || l.find(s => s.spoils !== 'cards') || l[0]; if (s) { delete s.alt; s.spoils = 'salve'; s.way = null; s.sure = true; } }   // without a camp, one of the fights is sure to heal
  if (g.shape === 'g4-comes') { const l = steps.map((s, i) => i).filter(i => i > 2 && i < before - 1 && steps[i].k !== 'camp' && !steps[i].back); st.comesAt = l.length ? pick(r, l) : null; }
  // another kind of pay stands in the place of what one fight would have paid
  const can = steps.filter((s, i) => (s.k === 'fight' || s.k === 'elite') && freeNow(s) && !s.alt && ['cards', 'coin', 'gear', 'lesson', 'salve'].includes(s.spoils) && G.notYet(g, s.k, i));
  if (can.length && (F.gift || r() < X.ODDS.gift)) { const id = F.gift || weighted(r, Object.keys(X.GIFTS).filter(k => k !== own(S).last), k => X.GIFTS[k].w), taught = X.GIFTS[id].taught ? can.filter(s => s.spoils === 'lesson') : [], s = pick(r, taught.length ? taught : can);   // taught: it brings an upgrade, and stands in the place of one where there is one
    own(S).last = id; s.spoils = 'gift'; s.way = null; s.gift = id; if (id === 'g4-mark') s.mark = pick(r, Object.keys(X.MARKS)); }
  // what changed may have left the same way of laying out cards twice in a row
  { let way = st.was.way; for (const s of steps) for (const x of [s, s.alt]) if (x && isFight(s) && s.k !== 'lord') { if (x.spoils !== 'cards') { if (['gift', 'dead'].includes(x.spoils)) way = null; continue; } if (x.way && x.way === way) x.way = null; way = x.way || null; } g.way = way || 'three'; }
  // and something may happen on the way: before a step on which nothing else is new
  const spots = steps.map((s, i) => i).filter(i => i > (g.n > 1 ? 0 : 1) && i < before && freeNow(steps[i]) && i !== st.comesAt); if (spots.length && (F.hap || r() < X.ODDS.hap)) st.hapAt = pick(r, spots); });

// ======== the rules of a fight ========
HOOK.terms.push((S, s) => { const g = S.g, st = now(S), H = X.SHAPES[g.shape], R = ruleOf(S), l = [R && R.terms, H && H.terms], marked = m => S.me.deck.filter(c => c.mark === m).map(c => c.id), first = marked('first'), light = marked('light');
  for (const id of own(S).names) { l.push(X.NAMES[id].terms); if (id === 'g4-unburied' && !st.buried) l.push({ unburied: true }); }
  if (first.length) l.push({ startHand: first }); if (light.length) l.push({ light });
  if (s.nx) l.push(s.nx.terms); if (s.open && s.open !== 'walk') l.push(X.OPENINGS.find(o => o.id === s.open).terms(g.grade)); if (s.ground) l.push(X.GROUNDS[s.ground].terms); if (s.watched) l.push({ foeGuard: s.watched }); if (s.gate) l.push({ woundPart: H.part });
  if (s.k === 'lord') { const p = lacks(S); if (p > 0) l.push({ woundPart: p }); if (st.wary) l.push({ foeGuard: st.wary }); if (st.friend) l.push({ allyHits: st.friend }); if ((st.table || []).length) l.push({ deck: st.table }); for (const x of st.ready || []) if (!x.undone) l.push(x.terms); }
  return G.joined(l.map(t => t && Object.keys(t).length ? t : null)); });
// the part of its Health the lord starts without: a wounded lord, less what the lord got back while you rested; one who comes out; one who is not ready yet
const lacks = S => { const g = S.g, st = now(S), H = X.SHAPES[g.shape]; return Math.max(0, Math.round(100 * ((g.shape === 'g4-wounded' ? H.part - H.back * g.steps.filter(s => s.rested).length : 0) + (st.part || 0) + (st.ready ? T['g4-ready'].part : 0))) / 100); };
HOOK.lvl.push((S, s, k) => (s.nx && s.nx.up || 0) - (S.g.shape === 'g4-worst' && k === 'fight' ? X.SHAPES['g4-worst'].down : 0));
HOOK.price.push(S => own(S).names.includes('g4-closefist') ? X.NAMES['g4-closefist'].price : 1);
// what a fight pays. P.less: so much coin less, off the end of the reckoning (Run.stakes)
HOOK.pays.push((g, s, P) => { if (!s) return; const x4 = g.g4 || {}, st = x4.st || {}, names = x4.names || [], R = X.RULES[st.rule], x = s.spoils, role = s.k === 'elite' ? 'elite' : 'fight';
  if (x === 'gift') P.gift = { id: s.gift, mark: s.mark || null }; if (x === 'dead') { P.trophy = 0; P.dead = true; }
  if (x === 'gate') { P.coin = [0, 0]; P.trophy = 0; P.none = true; } if (x === 'gates') { P.coin[0] *= 3; P.cards = Object.assign(Land.pays(role, RULES.prize(g.n), g.grade).cards, { n: 4 }); P.trophy = 0; P.salve = RULES.salve; }
  if (s.open) { const o = X.OPENINGS.find(o => o.id === s.open); if (o.coin === 0) P.coin = [0, 0]; if (o.more) P.less = (P.less || 0) - o.more(g.grade); if (o.trophy != null) P.trophy = o.trophy; if (o.cards && P.cards) { P.cards.n += o.cards; delete P.way; } }
  for (const id of names) if (X.NAMES[id].less && P.coin[0]) P.less = (P.less || 0) + X.NAMES[id].less;
  if (R && R.pays === 'scars' && s.k !== 'lord') { P.coin = [0, 0]; P.each = s.twice ? 2 : 1; P.scars = P.each * R.most(g.grade); } if (R && R.offer === 'few' && P.cards) { P.cards.n = Math.max(1, P.cards.n - 1); P.cards.up = true; }
  if (s.k === 'lord' && s.new === 'g4-name') { P.gear = null; P.name = true; } });
HOOK.win.push((S, s) => s.spoils === 'gates' ? [['heal', Math.ceil(S.me.max * RULES.salve)]] : null);
Run.ALSO.stakes.push((S, F, c, st) => { if (!S.g) return; if (c.pays && c.pays.less) { st.coin = Math.max(c.pays.less > 0 ? 1 : 0, st.coin - c.pays.less); st.half = Math.ceil(st.coin / 2); } if (own(S).names.includes('g4-butcher')) st.half = 0; });
// the cards of a stretch among strangers, and those that come upgraded
{ const draw = Run.ALSO.draw; Run.ALSO.draw = (S, o) => { const R = S.g && ruleOf(S); if (!R || R.offer !== 'strange' || (o && o.school)) return draw(S, o); o = o || {}; const [a, b] = o.tier || [0, 2], n = Draft.does(S), of = lift => Draft.pool(S, Object.assign({}, o, { tier: [a, b], lift: (o.lift || 0) + lift }), 1).filter(x => x.ss.every(s => s !== 'common' && !S.me.schools.includes(s)) && Draft.alone(S, x.id, n)), l = of(1), out = [];
    while (out.length < (o.n || 3) && l.length) { const x = Run.weighted(S, l, x => x.w); out.push({ id: x.id }); l.splice(l.indexOf(x), 1); } return out.length ? out : draw(S, o); }; }

// ======== before a step ========
HOOK.always.push(S => { own(S); learn(S); fuses(S); rained(S); });
HOOK.before.push((S, s) => { const g = S.g, st = now(S), i = g.at;
  if (s.quiet) { s.s = 1; take(S, s); return true; }                                               // the second of two enemies: you have seen this one already
  if (st.comesAt === i && !st.met) { st.met = true; lay(S, comesSheet(S)); return true; }
  if (st.hapAt === i && !st.hap) { const M = hapSheet(S); st.hap = M ? M.hap : 'none'; if (M) { lay(S, M); return true; } }
  if (s.k === 'camp' || s.k === 'rest') { delete s.rested; return false; }
  const f = SHEETS[s.new]; if (f && !s.asked) { const M = f(S, s); s.asked = true; if (M) { lay(S, M); if (!isFight(s)) s.s = 1; return true; } }
  if (isFight(s)) { take(S, s); if (s.gift) giftFor(S, s); } return false; });
// what was said about your next fight goes with it
const take = (S, s) => { const x4 = own(S); if (x4.next && s.k !== 'hunt') { s.nx = x4.next; x4.next = null; } };
FX.g4next = (S, [, x]) => { const x4 = own(S), a = x4.next; x4.next = a ? { terms: G.joined([a.terms, x.terms]), up: (a.up || 0) + (x.up || 0), note: a.note + ' ' + x.note } : x; }; WORDS.g4next = () => null;
const SHEETS = {};

// ---- two enemies, one after the other ----
SHEETS['g4-first'] = (S, s) => { const g = S.g, i = g.at, b = g.steps[i + 1]; if (!s.pair || !b || !b.quiet) return null; G.due(g, s); G.due(g, b); take(S, s); const W = T['g4-first'], both = [s, b].map((x, j) => G.fightSheet(S, Object.assign({}, x, { watched: undefined, stake: null, nx: j ? undefined : x.nx }))); s.s = 1;
  return { kind: 'event', g: 'ways', dec: 'g4-first', from: 'A fight', title: W.title, text: W.text.replace('{n}', b.watched), who: null, verb: 'Fight this one first', notes: s.nx ? [{ k: 'On the way', t: s.nx.note }] : [], ways: both.map(M => ({ foe: M.foe, title: M.title, from: M.from, text: M.text, flavour: M.flavour, lvl: M.lvl, term: M.term, pays: M.pays, win: M.win })), jobs: both[0].jobs, options: both.map((M, j) => opt(`${M.title} first`, [['g4first', j]])) }; };
FX.g4first = (S, [, j]) => { const g = S.g, a = at(S), b = g.steps[g.at + 1]; if (!j) return; for (const k of ['foe', 'term', 'spoils', 'way', 'gift', 'mark']) { const x = a[k]; a[k] = b[k]; b[k] = x; } };
// ---- a toll at the gate ----
const COIN = 20, BLOOD = 3;
SHEETS['g4-toll'] = (S, s) => { const W = T['g4-toll']; take(S, s); G.due(S.g, s); const M = G.fightSheet(S, s), n = S.me.deck.filter(c => FITS['g4-give'](S, c, { tier: 1 })).length; s.s = 1;
  return Object.assign(turn('g4-toll', { from: `The gate of ${S.g.name}`, title: W.title, text: W.text }, [
    { sign: 'card', title: 'A card', lines: ['A card of your choice, Uncommon or better, leaves your deck'], label: 'Leave a card', fx: [['g4paid'], ['g4give', { n: 1, tier: 1, title: 'What you leave at the gate' }]], off: n ? undefined : 'You have no such card.' },
    { sign: 'body', title: 'Health', lines: [`Your maximum Health falls by **${BLOOD}**`], label: 'Leave your blood', fx: [['g4paid'], ['max', -BLOOD]], off: S.me.max > 15 ? undefined : 'You have too little to give.' },
    { sign: 'coin', title: 'All your coin', lines: [S.me.coin >= COIN ? `You pay **${S.me.coin}** coin` : `The ledger begins at **${COIN}** coin`], label: 'Leave your purse', fx: [['g4paid'], ['coin', -S.me.coin]], need: { coin: COIN } }], [opt(`Fight ${low(M.title)}`, [])]), { gate: { foe: M.foe, title: M.title, lvl: M.lvl, pays: M.pays, win: M.win, text: M.text, flavour: M.flavour, term: M.term, notes: M.notes } }); };
FX.g4paid = S => { S.g.at++; }; WORDS.g4paid = () => null;
FX.g4give = (S, [, o]) => { Run.push(S, { kind: 'deck', why: 'g4-give', n: o.n || 1, tier: o.tier || 0, must: true, title: o.title, say: `Choose ${o.n > 1 ? `**${o.n}** cards` : '**1** card'}${o.tier ? `, ${Run.RARITY[o.tier]} or better` : ''}. ${o.n > 1 ? 'They leave' : 'It leaves'} your deck for good.` }); };
FITS['g4-give'] = (S, c, X) => plain(c) && Fight.def(c).tier >= (X.tier || 0) && Fight.def(c).tier < 5;
WORDS.g4give = (S, [, o]) => ({ k: 'remove', n: o.n || 1, text: `${plural(o.n || 1, 'card')} of your choice leaves your deck.`, burden: false, type: null });
// ---- the guide ----
const nextFights = (S, n) => S.g.steps.filter((s, i) => i > S.g.at && s.k === 'fight' && s.new === 'g4-guide' && !s.s).slice(0, n);
SHEETS['g4-guide'] = (S, s) => { const l = nextFights(S, 2); if (l.length < 2) { for (const x of l) delete x.new; delete s.new; return null; } const n = 2 + 3 * S.g.grade, W = T['g4-guide'];
  return turn('g4-guide', { from: S.g.name, title: W.title, text: W.text, art: W.art }, [
    { sign: 'pass', title: 'The short way', lines: ['**1** fight fewer in this stretch', 'Your next enemy is a stronger one'], good: [0], bad: [1], label: 'Take the short way', fx: [['g4way', 'short']] },
    { sign: 'road', title: 'The long way', lines: ['**1** more thing waits on the road, after your next fight', `The lord starts with **${n}** more Guard`], good: [0], bad: [1], label: 'Take the long way', fx: [['g4way', 'long', n]] }], [opt('Go alone', [], 'The road is as it was')]); };
FX.g4way = (S, [, k, n]) => { const g = S.g, [a, b] = nextFights(S, 2), r = rolls(S, 'guide'); if (!a || !b) return; for (const s of [a, b]) delete s.new;
  if (k === 'short') { const here = g.steps.map(s => s.foe), l = G.pools(g.kind, g.n).elite.filter(id => !here.includes(id)); g.steps.splice(g.steps.indexOf(b), 1); a.k = 'elite'; if (l.length) { a.foe = pick(r, l); g.foes[a.foe] = (g.foes[a.foe] || 0) + 1; } moved(S); }
  else { const had = g.steps.filter(s => s.road).map(s => s.k), s = { k: G.dealRoad(g, r, had, false), s: 0, road: true }, K = G.pools(g.kind, g.n), taken = g.steps.map(s => s.foe).filter(Boolean); if (s.k === 'market' || s.k === 'stall') { G.dealSellers(S, s, r, K.services); s.mood = G.dealMood(r); }
    if (s.k === 'doors' || s.k === 'event') { s.ids = s.k === 'doors' ? G.dealEvents(g, r, 'door', 3, K.family, taken) : G.dealEvents(g, r, 'unknown', 1, K.family, taken); const local = K.fight.filter(id => !taken.includes(id)); s.local = local.length ? pick(r, local) : null; } if (s.local === null) delete s.local; g.steps.splice(g.steps.indexOf(a) + 1, 0, s); now(S).wary = (now(S).wary || 0) + n; moved(S); } };
WORDS.g4way = () => null;
// a step came or went: what is kept by its number finds its place again
const moved = S => { const st = now(S), g = S.g; if (st.hapAt != null && !st.hap && (st.hapAt >= g.steps.length - 1 || !freeNow(g.steps[st.hapAt]) || g.steps[st.hapAt].k === 'lord')) st.hapAt = null; };
// ---- somebody who helped you wants a share ----
SHEETS['g4-divide'] = S => { const g = S.g, m = S.me, r = rolls(S, 'divide'), gr = g.grade, a = Run.drawCards(S, { n: 2, tier: [gr > 1 ? 1 : 0, 2], lift: 1 }); if (a.length < 2) return null; const n = 6 + 3 * gr, h = Math.max(4, Math.round(m.max * .14)), who = r() < .5 ? 'She' : 'He';
  const THING = { card1: { cards: [a[0]], fx: ['card', a[0].id], say: cardName(a[0].id), word: 'the card' }, card2: { cards: [a[1]], fx: ['card', a[1].id], say: cardName(a[1].id), word: 'the card' }, coin: { coin: n, fx: ['coin', n], say: `**${n}** coin`, word: 'the purse' }, salve: { heal: h, fx: ['heal', h], say: `a salve (**${h}** Health)`, word: 'the salve' } };
  const heap = (l, more) => Object.assign({ cards: l.flatMap(k => THING[k].cards || []), coin: l.reduce((t, k) => t + (THING[k].coin || 0), 0) || undefined, heal: l.reduce((t, k) => t + (THING[k].heal || 0), 0) || undefined, fx: l.map(k => THING[k].fx) }, more);
  if (g.n < 3) return turn('g4-divide', { from: g.name, art: T['g4-divide'].art, title: 'Two heaps', text: `A stranger held the rope when you crossed. ${who} lays everything out in two heaps on a stone, and lets you choose first.` }, [heap(['card1', 'salve'], { title: 'The left heap', label: 'Take this heap' }), heap(['card2', 'coin'], { title: 'The right heap', label: 'Take this heap' })]);
  // later you divide, and the other one chooses: the heap with the thing wanted most goes, whatever lies beside it
  const want = pick(r, ['coin', 'salve', 'card1']), rest = Object.keys(THING).filter(k => k !== want);
  return turn('g4-divide', { from: g.name, art: T['g4-divide'].art, title: 'You divide, and the other one chooses', text: `A stranger held the rope when you crossed, and wants a share. ${who} keeps looking at ${want === 'card1' ? `one of the cards, ${cardName(a[0].id)},` : THING[want].word}, and will take the heap it lies in.`, want: heap([want], {}) }, rest.map(k => { const mine = rest.filter(x => x !== k); return heap(mine, { title: 'You keep', lines: [`${who} takes ${THING[want].say} and ${THING[k].say}`], label: 'Divide it so' }); })); };
// ---- the wounded man ----
SHEETS['g4-wounded-man'] = S => { const g = S.g, W = T['g4-wounded-man'], n = Math.max(5, Math.round(S.me.max * .15)), f = 1 + g.grade, c = 9 + 5 * g.grade; if (now(S).friend) return null;
  return turn('g4-wounded-man', { from: g.name, title: W.title, text: W.text, art: W.art }, [
    { sign: 'salve', title: 'Your salve', lines: [`You lose **${n}** Health`, `He stands beside you against the lord. While you have at least half your Health there, the lord loses **${f}** Health each round`], good: [1], bad: [0], label: 'Give it to him', fx: [['body', -n], ['g4friend', f]], text: 'He gets up by himself. He says that he will be there.' },
    { sign: 'coin', title: 'His purse', coin: c, lines: ['A **Guilt** is added to your deck'], bad: [0], label: 'Take it', fx: [['coin', c], ['burden', 'guilt', 1]] }], [opt('Walk on', [])]); };
FX.g4friend = (S, [, n]) => { now(S).friend = n; }; WORDS.g4friend = () => null;
// ---- the lord comes out ----
const comesSheet = S => { const g = S.g, L = last(g), W = X.SHAPES['g4-comes'], n = 4 + 3 * g.grade, left = g.steps.length - 1 - g.at, camp = g.steps.slice(g.at).some(s => s.k === 'camp');
  return turn('g4-comes', { from: g.name, title: `You meet ${nameOf(L).replace(/^The /, "the ")}`, text: 'Nobody told you, and nobody told the lord. You both stop where you are.', foe: L.foe }, [
    { sign: 'lord', title: 'Here and now', lines: [`The lord was not ready for this, and starts with **${Math.round(W.part * 100)}%** less Health`, `You skip the ${plural(left, 'step')} that ${left === 1 ? 'is' : 'are'} left${camp ? ', and the camp among them' : ''}`], good: [0], bad: [1], label: 'Fight the lord now', fx: [['g4meet']] },
    { sign: 'road', title: 'Not today', lines: ['You go your way, and the stretch goes on', `The lord knows you now, and starts the last fight with **${n}** more Guard`], good: [0], bad: [1], label: 'Leave the road', fx: [['g4wary', n]] }]); };
FX.g4meet = S => { const g = S.g; now(S).part = X.SHAPES['g4-comes'].part; g.at = g.steps.length - 1; delete at(S).stake; now(S).hap = now(S).hap || 'none'; }; WORDS.g4meet = () => null;
FX.g4wary = (S, [, n]) => { now(S).wary = (now(S).wary || 0) + n; }; WORDS.g4wary = () => null;
// ---- how you begin, and where you stand: on the sheet of the fight itself ----
FX.g4open = (S, [, id]) => { at(S).open = id; }; FX.g4ground = (S, [, id]) => { at(S).ground = id; }; WORDS.g4open = WORDS.g4ground = () => null;
HOOK.sheet.push((S, s, M) => { const g = S.g, st = now(S), H = X.SHAPES[g.shape], R = ruleOf(S), add = (k, t, sign) => M.notes.push(Object.assign({ k, t }, sign ? { sign } : null)); if (M.g === 'ways') { if (s.nx) M.notes = [{ k: 'On the way', t: s.nx.note }]; if (R) (M.notes = M.notes || []).unshift({ k: R.name, t: wordOf(R, g.grade) }); return; }
  if (R) M.notes.unshift({ k: R.name, t: wordOf(R, g.grade) }); if (s.nx) add('On the way', s.nx.note); if (s.gate) { const l = g.steps.filter(x => x.gate), i = l.findIndex(x => !x.s || x === s || x.foe === s.foe && x.s < 2); add('Three at the gate', `This is number **${i + 1}** of **3**. The enemy starts with **${Math.round(H.part * 100)}%** less Health.${s.spoils === 'gate' ? ' Only the third one pays.' : ''}`); }
  { const x = (st.ready || []).find(x => x.at === g.at && !x.undone); if (x && s.k !== 'lord') add('An order of the lord', `${x.text} Slay this enemy, and the order is not carried out.`); }
  if (s.k === 'lord') { const p = Math.round(100 * lacks(S)); if (p > 0) add(st.ready ? 'Not ready yet' : st.part ? 'Met on the road' : 'The wounded lord', `The lord starts with **${p}%** less Health.`); if (st.wary) add('The lord knows of you', `The lord starts with **${st.wary}** more Guard.`); if (st.friend) add('The man from the milestone', `He stands beside you. While you have at least half your Health, the lord loses **${st.friend}** Health each round.`);
    if ((st.table || []).length) add('From the table', `The lord holds ${st.table.map(id => `**${cardName(id)}**`).join(' and ')}, and plays one of them every third round.`); if (st.ready) M.ready = readyWords(S); }
  if (s.opens && !s.open) { const x = split(X.OPENINGS.map(o => ({ title: o.label, lines: o.lines(g.grade), good: o.good, bad: o.bad, label: o.verb, fx: [['g4open', o.id]] }))); M.dec = 'g4-open'; M.picks = 'How you begin'; M.cols = x.cols; M.options = x.options; delete M.stake; }
  if (s.grounds && !s.ground) { const x = split(s.grounds.map(id => { const W = X.GROUNDS[id]; return { sign: W.sign, title: W.name, lines: [W.rule], label: 'Stand here', fx: [['g4ground', id]] }; })); M.dec = 'g4-ground'; M.picks = 'Where you stand'; M.cols = x.cols; M.options = x.options; delete M.stake; } });
const readyWords = S => now(S).ready.map(x => ({ text: x.text, foe: nameOf(S.g.steps[x.at] && S.g.steps[x.at].foe === x.foe ? S.g.steps[x.at] : { foe: x.foe }), undone: !!x.undone, past: !x.undone && S.g.at > x.at }));

// ======== the start of a stretch, the camp, the market ========
HOOK.start.push((S, L, M) => { const g = S.g, st = now(S), R = ruleOf(S), H = X.SHAPES[g.shape]; if (H && H.hidden) M.shape = null; if (H && H.fog) { M.fog = true; M.options = [opt('Set out', [])]; } if (R) M.rule = { name: R.name, rule: wordOf(R, g.grade) }; if (st.ready) M.ready = readyWords(S); if (L.new === 'g4-name') M.name = T['g4-name'].pay; });
HOOK.rest.push((S, s, M) => { if (S.g.shape !== 'g4-wounded') return; const H = X.SHAPES['g4-wounded'], n = Math.round(H.back * 100); M.from = H.name; const p = Math.round(lacks(S) * 100); M.text = `The lord starts the last fight with **${p}%** less Health. If you stop here, it is **${Math.max(0, p - n)}%**.`; for (const o of M.options) o.fx = (o.fx || []).map(e => e[0] === 'ready' ? ['g4rest'] : e); M.options[2].hint = 'The lord heals nothing'; });
FX.g4rest = S => { at(S).rested = true; }; WORDS.g4rest = () => null;
HOOK.camp.push((S, s, M) => { if (now(S).awake) Object.assign(M.options[0], { off: 'You have slept in the barn already.' }); if (M.options.every(o => o.off || Run.lack(S, o))) M.options.push(opt('Go on', [], 'There is nothing to do here')); });
FX.g4awake = S => { now(S).awake = true; }; WORDS.g4awake = () => null;
// It rains on the market: once you have bought from one of them, the others are gone
HOOK.market.push((S, s, M) => { const st = now(S); if (M.g === 'stall') st.keeper = M.keeper ? M.keeper.name : null; if (s.new !== 'g4-rain' || !M.stands) return; const open = M.stands.map((T, i) => M.offers.some(o => o.kp === i && (o.price || 0) <= S.me.coin && !Run.lack(S, o) && !Run.idle(S, o.fx))).filter(Boolean).length; if (open < 2) return; M.rain = true; M.line = T['g4-rain'].line; S.last = { sheet: 'rain' }; });
const rained = S => { const M = [S.modal].concat(S.queue || []).find(x => x && x.rain && x.stayed == null), l = S.last; if (!M || !l || l.sheet !== 'service' || l.offer == null || !M.offers[l.offer]) return; M.stayed = M.offers[l.offer].kp; for (const o of M.offers) if (o.kp !== M.stayed) { o.used = true; o.shut = true; delete o.work; } };

// ======== small things on the way ========
// What the run remembers of what you did: a card you removed, a keeper who sold you nothing, the lord you slew, whoever you did a job for, or failed.
function learn(S) { const g = S.g, x4 = own(S), M = x4.mem, l = S.last || {}, st = x4.st; if (l.sheet === 'deck' && l.why === 'remove' && l.id && !l.told) { l.told = true; const K = C()[l.id]; if (K && K.type !== 'burden' && K.tier != null) M.thrown = { id: l.id }; }
  if (st.keeper && l.sheet === 'service') { if (l.offer != null) st.keeper = null; else if (l.left) { if (S.me.coin > 0) M.unpaid = st.keeper; st.keeper = null; } }
  for (const id in g.askers || {}) { const a = g.askers[id], was = (M.jobs || {})[id] || [0, 0], who = ((D.road || {}).ASKERS || []).find(x => x.id === id); if (who && a.kept > was[0]) M.kept = `${Run.personOf(S, id, who.sex)} the ${who.title}`; if (who && a.lost > was[1]) M.lost = `${Run.personOf(S, id, who.sex)} the ${who.title}`; if (a.kept !== was[0] || a.lost !== was[1]) (M.jobs = M.jobs || {})[id] = [a.kept, a.lost]; } }
const USES = { 'g4-thrown': 'thrown', 'g4-unpaid': 'unpaid', 'g4-kin': 'lord', 'g4-kept': 'kept', 'g4-lost': 'lost' };
function hapSheet(S) { const g = S.g, x4 = own(S), M = x4.mem, r = rolls(S, 'happens'), all = X.HAPS, made = {}, make = id => { const H = all[id]; if (H.fits && !H.fits(S, M, g)) return null; let two; if (H.two) { const l = S.me.deck.filter(c => free(c) && Fight.def(c).type !== 'burden' && H.two({ up: c.up, can: Run.upgradable(c), bound: c.bound, errand: c.errand, lent: c.lent, tier: Fight.def(c).tier })), seen = new Set(), one = l.filter(c => !seen.has(c.id) && seen.add(c.id)); two = some(r, one, 2); } return H.make(S, M, g.grade, cardName, two); };
  let l = Object.keys(all); if ((g.force4 || {}).hap) l = l.filter(k => k === g.force4.hap); while (l.length) { const id = weighted(r, l, k => all[k].w * (USES[k] && !M[USES[k]] ? 0 : 1) / (1 + 2 * (x4.haps[k] || 0)) + 1e-6), W = make(id); if (!W || !W.options.some(o => !Run.lack(S, o))) { l = l.filter(k => k !== id); continue; }
    x4.haps[id] = (x4.haps[id] || 0) + 1; if (USES[id]) M[USES[id]] = null; return { kind: 'event', g: 'hap', hap: id, from: 'On the way', art: all[id].art || id, title: W.title, text: W.text, who: W.who || null, options: W.options.map(o => Object.assign({ hint: null }, o)) }; } return null; }
// one card is lost, or upgraded, by its name
FX.g4lose = (S, [, id, up], out) => { const l = S.me.deck, i = l.findIndex(c => c.id === id && !!c.up === !!up && free(c)); if (i >= 0) { l.splice(i, 1); out.push({ k: 'lost', id, up: !!up }); } }; WORDS.g4lose = (S, [, id, up]) => ({ k: 'onelost', id, up: !!up });
FX.g4better = (S, [, id], out) => { const c = S.me.deck.find(c => c.id === id && Run.upgradable(c)); if (c) { c.up = true; out.push({ k: 'upgraded', id }); } }; WORDS.g4better = (S, [, id]) => ({ k: 'oneup', id });

// ======== when a fight is over ========
HOOK.fight.push(S => { now(S).body = S.me.body; });
// the coin for scars, before anything else is told; what enemies are worth to somebody with your name
Run.ALSO.after.push((S, F, how, c, out) => { const g = S.g; if (!g) return; const s = at(S), x4 = own(S), st = x4.st, won = how === 'slain' || how === 'broke', here = isFight(s) && s.s === 2, L = here && s.k === 'lord', R = ruleOf(S), spared = how === 'broke' && !!F.spared; if (F.unburied) st.buried = true; if (!won) return;
  const names = x4.names; if (how === 'slain' && names.includes('g4-butcher')) Run.apply(S, [['heal', X.NAMES['g4-butcher'].heal]], out); if (spared && names.includes('g4-openhand')) Run.apply(S, [['heal', X.NAMES['g4-openhand'].heal]], out);
  if (here && R && R.pays === 'scars' && !L) { const got = out.reduce((t, o) => t + ((o.k === 'body' || o.k === 'max') && o.n > 0 ? o.n : 0), 0), e = s.twice ? 2 : 1, n = Math.min(e * R.most(g.grade), e * Math.max(0, (st.body || 0) - (S.me.body - got))); if (n) Run.apply(S, [['coin', n]], out); }
  if (here && how === 'slain') for (const x of st.ready || []) if (x.at === g.at && !x.undone) { x.undone = true; out.push({ say: `With this enemy the lord has lost something: “${x.text.replace(/\*\*/g, '')}”` }); }
  // a card that was on its way
  if (x4.later.length) { for (const x of x4.later) x.wins--; const due = x4.later.filter(x => x.wins <= 0); x4.later = x4.later.filter(x => x.wins > 0); for (const x of due) { out.push({ say: `${cardName(x.id)} has found you, as was promised.` }); Run.apply(S, [['card', x.id, { up: true }]], out); } }
  if (R && R.offer === 'few') for (const q of [S.modal].concat(S.queue)) if (q && q.kind === 'cards') for (const k of q.cards) if (Run.upgradable(k)) k.up = true;
  if (!here) return;
  if (s.spoils === 'dead') dead(S, s, F, how); if (s.spoils === 'gift') gift(S, s, F); if (WAYS[s.way] && !s.twice && (s.spoils === 'cards' || s.spoils === 'both')) WAYS[s.way](S, s, F);
  if (L) { x4.mem.lord = how === 'slain' ? low(F.foe.called || F.foe.name) : x4.mem.lord; for (let i = S.me.deck.length - 1; i >= 0; i--) if (S.me.deck[i].lent) { const k = S.me.deck.splice(i, 1)[0]; out.push({ say: `${cardName(k.id)} was only lent to you, and goes back.` }); } if (s.new === 'g4-name') name(S); } });

// ---- what you take from the dead ----
function dead(S, s, F, how) { const g = S.g, W = T['g4-dead'], P = Land.pays('elite', RULES.prize(g.n), g.grade), K = Fight.FOES[F.foe.id], coin = W.purse(g.grade); if (how !== 'slain') return Run.push(S, { kind: 'cards', title: 'Spoils', cards: Run.drawCards(S, P.cards) });
  const t = K.trophy && C()[K.trophy], own = t && t.tier < 4 && !S.me.deck.some(c => c.id === K.trophy), card = own ? { id: K.trophy, trophy: true } : Run.drawCards(S, { n: 1, tier: [1, 3], lift: 1 })[0], gear = Run.drawGear(S, { n: 1, tier: P.gear.tier })[0];
  under(S, 'g4-dead', { title: W.title, text: W.text }, [card && { title: own ? 'Its trophy' : 'Its best card', cards: [card], label: 'Take the card', fx: [['card', card.id]] }, gear && { title: 'Its gear', gear, label: 'Take the gear', fx: [['gear', gear]] }, { title: 'Its purse', coin, label: 'Take the purse', fx: [['coin', coin]] }].filter(Boolean), 'Leave it all'); }
// ---- what they call you ----
function name(S) { const W = T['g4-name'], x4 = own(S), r = rolls(S, 'name'), two = some(r, Object.keys(X.NAMES).filter(k => !x4.names.includes(k)), 2), lord = l => l.filter(q => q && !(q.kind === 'gear')); if (two.length < 2) return; S.queue = lord(S.queue); if (S.modal && S.modal.kind === 'gear') S.modal = S.queue.shift() || null;
  under(S, 'g4-name', { title: W.title, text: W.text }, two.map(id => { const N = X.NAMES[id]; return { sign: N.sign, title: N.name, lines: [N.rule], label: 'Answer to it', fx: [['g4name', id]] }; }), 'Answer to neither'); }
FX.g4name = (S, [, id], out) => { const x4 = own(S), N = X.NAMES[id]; if (!N || x4.names.includes(id)) return; x4.names.push(id); if (N.max) Run.apply(S, [['max', N.max]], out); out.push({ say: `They call you ${N.name.replace(/^The /, 'the ')} now.`, seen4: true }); }; WORDS.g4name = () => null;

// ---- which land ----
// Two stretches are dealt on a copy, each with its own dice (S.g.fork), and shown by their lord and their shape. The one you choose is dealt again in the same way.
HOOK.begin.push(S => { const g = S.g; if (!g.n || g.landed) return false; let l; if (g.force) l = g.force === 'g4-land' && g.n ? [{ id: 'g4-land' }] : []; else { g.n++; try { l = G.dealNew(S, g.n); } finally { g.n--; } }   // whoever is asked whether it fits reads the stretch that comes
  if (!l.length || l[0].id !== 'g4-land') return false; const keep = JSON.stringify(g), seen = []; let more = null;
  try { for (const f of ['a', 'b', 'c', 'd', 'e']) { S.g = JSON.parse(keep); S.g.fork = f; S.g.landed = true; if (!g.force) delete S.g.force; else S.g.force = null; G.dealStretch(S); const L = last(S.g), H = SHAPES[S.g.shape], x = { f, kind: S.g.kind, name: S.g.name, foe: L.foe, title: nameOf(L), lvl: G.lvlOf(S, 'lord', L), shape: S.g.shape === 'plain' ? null : { name: H.name, rule: H.rule }, steps: S.g.steps.filter(isFight).length, back: L.back || null }; if (!seen.length) seen.push(x); else if (x.kind !== seen[0].kind && x.foe !== seen[0].foe) { more = x; break; } } } finally { S.g = JSON.parse(keep); }
  if (!more) { S.g.landed = null; return false; } seen.push(more); const W = T['g4-land'];
  lay(S, { kind: 'event', g: 'land', dec: 'g4-land', from: `Stretch ${S.g.n + 1}`, title: W.title, text: W.text, who: null, lands: seen, options: seen.map(x => opt(`Go to ${x.name}`, [['g4land', x.f]])) }); return true; });
FX.g4land = (S, [, f]) => { const g = S.g, force = g.force; g.fork = f; g.landed = true; g.force = null; G.dealStretch(S); g.force = force; if (force == null) delete g.force; delete g.fork; delete g.landed; g.special = g.extra = 'g4-land'; g.extras['g4-land'] = (g.extras['g4-land'] || 0) + 1; g.said = null; }; WORDS.g4land = () => null;

// ======== other kinds of pay ========
// Each is a sheet that stands under the result, or comes after it. `can`: whether this character has any use for it now; if not, another takes its place.
const simple = c => { const K = C()[c.id], ok = ['id', 'name', 'type', 'tier', 'cost', 'school', 'pool', 'text', 'fx', 'keywords', 'flavour', 'up', 'basic', 'foeText', 'art', 'at', 'kw', 'traits']; return !!K && plain(c) && !c.mark && !c.hold && !c.ed && K.tier <= 1 && K.cost != null && ['attack', 'guard', 'trick', 'curse'].includes(K.type) && !K.fuse && !(K.traits || []).length && Object.keys(K).every(k => ok.includes(k)) && !!K.up && Object.keys(K.up).every(k => k === 'text' || k === 'fx') && !/hand|discard|draw pile|this card/i.test(K.text); };
const deckOf = (S, why, title, say, then, must) => Run.push(S, { kind: 'deck', why, n: 1, title, say, must: !!must, then }), any = (S, f, n) => S.me.deck.filter(f).length >= (n || 1);
const markable = (S, c, m) => plain(c) && !c.mark && !c.hold && Fight.def(c).cost != null && (m === 'held' ? !(Fight.def(c).traits || []).includes('held') : m === 'light' ? Fight.def(c).cost > 0 : true);
FITS['g4-fuse'] = (S, c) => simple(c); FITS['g4-turn'] = (S, c) => plain(c) && Fight.def(c).tier < 4 && Fight.def(c).school !== 'trophy'; FITS['g4-mark'] = (S, c, X) => markable(S, c, X.mark); FITS['g4-twin'] = (S, c) => plain(c) && !c.mark && Fight.def(c).tier <= 2 && Fight.def(c).school !== 'trophy' && !Run.fullOf(S, c.id) && !C()[c.id].fuse;
const GIFTS = {
  'g4-fuse': { can: S => any(S, simple, 2), give: S => deckOf(S, 'g4-fuse', 'Two become one', 'Choose the first of **2** cards, Common or Uncommon. They become 1 card that does what both do, and costs what the dearer one costs.', [['g4fuse', 1]]) },
  'g4-turn': { can: S => any(S, c => FITS['g4-turn'](S, c)), give: S => deckOf(S, 'g4-turn', 'A card becomes another', 'Choose **1** card. It becomes another card of the same rarity, chosen by chance, and is upgraded.', [['g4turn']]) },
  'g4-mark': { can: (S, s) => any(S, c => markable(S, c, s.mark)), give: (S, s) => { const W = X.MARKS[s.mark]; Run.push(S, { kind: 'deck', why: 'g4-mark', n: 1, mark: s.mark, title: `A mark: ${W.name}`, say: `Choose **1** card. ${W.say}`, then: [['g4mark', s.mark]] }); } },
  'g4-lent': { can: () => true, give: S => Run.push(S, { kind: 'cards', title: 'Lent until the lord is beaten', cards: Run.drawCards(S, { n: 3, tier: [2, 3], lift: 1 }).map(c => Object.assign(c, Run.upgradable(c) ? { up: true } : null)), then: [['g4lent']] }) },
  'g4-own': { can: S => { const K = Fight.FOES[last(S.g).foe], t = K.trophy && C()[K.trophy]; return !!t && t.tier < 4 && !S.me.deck.some(c => c.id === K.trophy); }, give: S => { const L = last(S.g), own = { id: Fight.FOES[L.foe].trophy, trophy: true }, q = [S.modal].concat(S.queue || []).find(m => m && m.kind === 'cards' && m.cards.length && m.cards.every(c => c.trophy)); if (q) { q.cards.push(own); return; }   // the beaten enemy left a trophy too: one sheet, one of the two
    Run.push(S, { kind: 'cards', title: `What ${low(nameOf(L))} is known for`, cards: [{ id: Fight.FOES[L.foe].trophy, trophy: true }] }); } },
  'g4-twin': { can: S => any(S, c => FITS['g4-twin'](S, c)), give: S => deckOf(S, 'g4-twin', 'A card a second time', 'Choose **1** card, Rare at most. A second one like it is added to your deck.', [['g4twin']]) },
  'g4-later': { can: () => true, give: S => Run.push(S, { kind: 'cards', title: 'It comes to you after 2 more wins', cards: Run.drawCards(S, { n: 3, tier: [S.g.grade > 1 ? 1 : 0, 2], lift: 1 }), then: [['g4later']] }) } };
function giftFor(S, s) { if (s.k !== 'lord' && GIFTS[s.gift] && !GIFTS[s.gift].can(S, s)) { const r = rolls(S, 'instead'), l = Object.keys(GIFTS).filter(k => k !== s.gift && k !== 'g4-mark' && GIFTS[k].can(S, s)); s.gift = pick(r, l); } }
const gift = (S, s) => { if (GIFTS[s.gift]) GIFTS[s.gift].give(S, s); }, back = (S, more) => { const p = S.picked || {}, c = Object.assign({ id: p.id }, p.up ? { up: true } : null, more); S.me.deck.push(c); return c; };
FX.g4mark = (S, [, m], out) => { const c = back(S, m === 'held' ? { hold: true } : { mark: m }); out.length = 0; out.push({ say: `${Fight.def(c).name} is marked: ${X.MARKS[m].name}. ${X.MARKS[m].rule}` }); };
FX.g4twin = (S, e, out) => { const c = back(S); out.length = 0; Run.apply(S, [['card', c.id, c.up ? { up: true } : null]], out); };
FX.g4turn = (S, e, out) => { const p = S.picked, t = C()[p.id].tier, x = Run.drawCards(S, { n: 4, tier: [t, t] }).find(c => c.id !== p.id); if (!x) { back(S); out.length = 0; return; } S.me.deck.push(Object.assign({ id: x.id }, Run.upgradable(x) ? { up: true } : null)); out.push({ k: 'card', id: x.id, up: Run.upgradable(x) }); };
FX.g4lent = (S, e, out) => { const c = S.me.deck[S.me.deck.length - 1]; c.lent = S.g.n; };
FX.g4later = (S, e, out) => { const c = S.me.deck.pop(); S.stats.cards--; own(S).later.push({ id: c.id, wins: 2 }); out.length = 0; out.push({ say: `${cardName(c.id)} comes to you, upgraded, after you have won 2 more fights.` }); };
// ---- two cards made one ----
// Its id says which two they are, so it can be made again whenever a saved run is opened: 'g4-f:cut+:guard' (+: that one was upgraded). Upgraded, it does what both do upgraded.
function fused(id) { const l = C(); if (l[id]) return l[id]; const [a, b] = id.split(':').slice(1).map(x => ({ id: x.replace(/\+$/, ''), up: x.endsWith('+') })), A = l[a.id], B = l[b.id]; if (!A || !B) return null; const of = (K, up) => up ? Object.assign({ text: K.text, fx: K.fx }, K.up) : { text: K.text, fx: K.fx }, both = (p, q) => ({ text: `${p.text} ${q.text}`, fx: p.fx.concat(q.fx) }), dear = B.cost > A.cost || (B.cost === A.cost && B.tier > A.tier) ? B : A, type = [A, B].find(K => K.type === 'attack') || dear, base = both(of(A, a.up), of(B, b.up)), fine = both(of(A, true), of(B, true));
  const K = Object.assign({ id, name: A === B ? `${A.name}, Twice` : `${A.name} and ${B.name}`, type: type.type, tier: Math.max(A.tier, B.tier), cost: Math.max(A.cost, B.cost), school: dear.school, keywords: [...new Set((A.keywords || []).concat(B.keywords || []))], flavour: null, art: type.art, pic: type.pic || type.id, fuse: [a.id, b.id] }, base, a.up && b.up ? { up: null } : { up: fine }); Object.defineProperty(l, id, { value: K, enumerable: false, configurable: true, writable: true }); return K; }   // not to be listed: it is nobody else’s card, and is never offered
const fuses = S => { for (const l of [S.me.deck, own(S).later]) for (const c of l) if (String(c.id).startsWith('g4-f:')) fused(c.id); };
FX.g4fuse = (S, [, n, first], out) => { const p = S.picked, tag = p.id + (p.up ? '+' : ''); out.length = 0; if (n === 1) return deckOf(S, 'g4-fuse', 'Two become one', `Choose the second card. It becomes one with ${Fight.def(p).name}.`, [['g4fuse', 2, tag]], true); const id = `g4-f:${first}:${tag}`; fused(id); S.me.deck.push({ id }); out.push({ k: 'card', id }); };
Run.ALSO.wake = S => { if (S && S.g) { own(S); fuses(S); } };   // for a run that was just opened: the cards made in it are made again

// ======== three more ways to win a card ========
const WAYS = {};
Object.assign(RULES.ways, X.WAYS); Object.assign(RULES, { wayFrom: { table: 2, showed: 2 } }); for (const k of Object.keys(X.WAYS)) Run.ALSO.ways[k] = () => {};   // laid when the fight is over, below: they ask who was fought
const three = (S, s) => Run.push(S, { kind: 'cards', title: 'Spoils', cards: Run.drawCards(S, G.paysOf(S.g, s.k, s, 0).cards) });
// ---- the dear card: one card, a rarity better than you could expect, with its price ----
WAYS.dear = (S, s) => { const g = S.g, gr = g.grade, r = rolls(S, 'dear ' + g.at), card = Run.drawCards(S, { n: 1, tier: gr > 1 ? [2, 3] : [1 + (r() < .5), 2], lift: 1 })[0]; if (!card) return three(S, s); const t = C()[card.id].tier, mine = S.me.deck.filter(c => FITS['g4-give'](S, c, { tier: 1 })).length, by = { guilt: 1, doubt: 1, max: S.me.max > 40 ? 1.2 : 0, cards: mine > 3 ? 1.6 : 0 }, k = weighted(r, Object.keys(by), k => by[k]);
  const P = { guilt: ['A **Guilt** is added to your deck', [['burden', 'guilt', 1]]], doubt: ['A **Doubt** is added to your deck', [['burden', 'doubt', 1]]], max: [`Your maximum Health falls by **${2 + t}**`, [['max', -2 - t]]], cards: ['**2** cards of your choice, Uncommon or better, leave your deck', [['g4give', { n: 2, tier: 1, title: 'The price of the card' }]]] }[k];
  under(S, 'g4-dear', { title: 'The dear card', text: 'One card, and it has a price.' }, [{ title: 'The price', lines: [P[0]], bad: [0], cards: [card], label: 'Pay, and take it', fx: P[1].concat([['card', card.id]]) }], 'Leave it'); };
// ---- what the enemy showed you ----
// What a card does, in a few numbers: the card of yours that is most like one the enemy played in the fight is the one you can learn from it
function profile(fx, w) { const p = { hit: 0, times: 0, guard: 0, hex: 0, bleed: 0, heal: 0, weak: 0, fear: 0, draw: 0, lose: 0, breakGuard: 0 }, n = x => typeof x === 'number' ? x : Array.isArray(x) ? (typeof x[0] === 'number' ? x[0] : 0) + 2 : 0; for (const e of fx || []) { if (e[0] === 'if') { for (const b of [e[2], e[3]]) { const q = profile(b); for (const k in q) p[k] += q[k] / 2; } continue; } if (e[0] === 'hit') { const t = e[2] && typeof e[2].times === 'number' ? e[2].times : 1; p.hit += n(e[1]) * t; p.times = Math.max(p.times, t); if (e[2] && e[2].through) p.breakGuard += 1; } else if (e[0] === 'doom') p.lose += n(e[2]); else if (e[0] === 'breakGuard') p.breakGuard += 2; else if (p[e[0]] != null) p[e[0]] += n(e[1]) || 1; } return p; }
const SCALE = { hit: 12, times: 2, guard: 10, hex: 2.5, bleed: 3, heal: 5, weak: 1, fear: 3, draw: 2, lose: 8, breakGuard: 2 }, far = (a, b) => Object.keys(SCALE).reduce((t, k) => t + Math.min(2, Math.abs(a[k] - b[k]) / SCALE[k]) + (!!a[k] !== !!b[k] ? .5 : 0), 0);
WAYS.showed = (S, s, F) => { const g = S.g, r = rolls(S, 'showed ' + g.at), foe = Fight.FOES[F.foe.id], P = Land.pays(s.k === 'elite' ? 'elite' : 'fight', RULES.prize(g.n), g.grade).cards, n = Draft.does(S), seen = [...new Set(F.foe.showed)].filter(id => C()[id] && id !== foe.signature && Object.values(profile(C()[id].fx)).some(Boolean)), lo = Math.max(P.tier[0], 0), l = Draft.pool(S, { tier: [lo, P.tier[1]], lift: 1 }, .5).filter(x => Draft.alone(S, x.id, n) && !x.K.basic), used = [], out = [];
  for (const id of some(r, seen, seen.length)) { if (out.length > 2) break; const p = profile(C()[id].fx), near = l.filter(x => !used.includes(x.id)).map(x => ({ x, d: far(p, profile(x.K.fx)) })).sort((a, b) => a.d - b.d).slice(0, 4).filter((y, i, a) => y.d <= a[0].d + .8); if (!near.length || near[0].d > 2.6) continue; const y = weighted(r, near, y => y.x.w + 1e-6).x; used.push(y.id); out.push({ from: id, id: y.id }); }
  if (out.length < 2) return three(S, s); under(S, 'g4-showed', { title: 'What the enemy showed you', text: 'You have seen it done. You may learn 1 of these.' }, out.map(y => ({ title: cardName(y.from), seen: y.from, cards: [{ id: y.id }], label: 'Learn it', fx: [['card', y.id]] })), 'Learn nothing'); };
// ---- six on the table: you take one, then the lord of the stretch takes one, until each has two ----
const threat = id => { const K = C()[id], p = profile(K.fx); return p.hit + p.guard * .6 + p.hex * 3 + p.bleed * 2.5 + p.heal + p.weak * 4 + p.breakGuard * 2 + p.lose + K.tier * 2; };
WAYS.table = (S, s) => { const n = Draft.does(S), g = S.g, l = Draft.pool(S, { tier: [0, 3], lift: 1 }, .5).filter(x => x.K.foeText && !x.K.basic && !(x.K.traits || []).length && Draft.alone(S, x.id, n)), out = []; while (out.length < 6 && l.length) { const x = Run.weighted(S, l, x => x.w); out.push(x.id); l.splice(l.indexOf(x), 1); } if (out.length < 6 || last(g).s) return three(S, s); Run.push(S, { kind: 'table', title: 'Six on the table', lord: lordOf(S), cards: out.map(id => ({ id })), mine: [], theirs: [] }); };
Run.ALSO.sheets.table = (S, j) => { const M = S.modal; if (!M || M.kind !== 'table') return false; S.note = []; if (j == null) { if (M.mine.length) return false; S.last = { sheet: 'table', id: null }; Run.advance(S); return true; } const c = M.cards[j]; if (!c || c.by) return false; c.by = 'you'; M.mine.push(c.id); Run.apply(S, [['card', c.id]], S.note);
  const left = M.cards.filter(c => !c.by), t = left.reduce((a, b) => threat(b.id) > threat(a.id) ? b : a); t.by = 'lord'; M.theirs.push(t.id); if (M.mine.length < 2) return true; now(S).table = (now(S).table || []).concat(M.theirs); S.g.debt = Math.round(((S.g.debt || 0) + 1) * 100) / 100; S.note.push({ say: `${M.lord} takes ${M.theirs.map(cardName).join(' and ')}, and will play them against you.`, seen4: true }); S.last = { sheet: 'table', id: M.mine.slice() }; Run.advance(S); return true; };

// ======== for the page ========
HOOK.strip.push((S, B) => { const g = S.g, st = now(S), H = X.SHAPES[g.shape], R = ruleOf(S); if (H && H.hidden) B.shape = null; if (R) B.rule = { name: R.name, rule: wordOf(R, g.grade) }; if (own(S).names.length) B.names = own(S).names.map(id => ({ id, name: X.NAMES[id].name, sign: X.NAMES[id].sign, rule: X.NAMES[id].rule })); if (st.ready) B.ready = readyWords(S); if (own(S).later.length) B.later = own(S).later.map(x => ({ id: x.id, wins: x.wins }));
  const lord = []; if (lacks(S) > 0) lord.push(`The lord starts with ${Math.round(lacks(S) * 100)}% less Health.`); if (st.wary) lord.push(`The lord starts with ${st.wary} more Guard.`); if (st.friend) lord.push('The man from the milestone stands beside you there.'); if ((st.table || []).length) lord.push(`The lord holds ${st.table.map(cardName).join(' and ')}.`); if (lord.length) B.lord = lord;
  if (H && H.fog) { B.fog = true; B.steps = B.steps.map((s, i) => i <= g.at ? s : Object.assign({}, s, { k: 'road', sort: null, what: 'In the fog', title: 'In the fog', text: 'You see what it is when you get there.', foe: null, lvl: null, cards: null })); } });
// what holds in the fight under way, beside its condition: [{ name, rule }]
HOOK.says.push(S => { const g = S.g, s = at(S) || {}, st = now(S), l = [], add = (name, rule) => l.push({ name, rule }), R = ruleOf(S), H = X.SHAPES[g.shape]; if (R && !R.offer && !R.pays) add(R.name, wordOf(R, g.grade)); if (H && H.fog) add(H.name, 'In round 1 of every fight you draw **1** more card.');
  if (s.ground) add(X.GROUNDS[s.ground].name, X.GROUNDS[s.ground].rule); if (s.open && s.open !== 'walk') { const o = X.OPENINGS.find(o => o.id === s.open); add(o.label, o.lines(g.grade)[s.open === 'call' ? 1 : 0] + '.'); } if (s.nx) add('On the way', s.nx.note);
  if (s.k === 'lord') { for (const x of st.ready || []) if (!x.undone) add('The lord made ready', x.text); if (st.friend) add('The man from the milestone', 'He stands beside you.'); if ((st.table || []).length) add('From the table', `The lord plays ${st.table.map(cardName).join(' or ')} every third round.`); }
  for (const id of own(S).names) if (X.NAMES[id].terms || id === 'g4-unburied') add(X.NAMES[id].name, X.NAMES[id].rule); return l; });

// ======== for the bots: what they do on these sheets ========
// by: 'random', 'first', 'second', 'last', or 'worth': a plain sense for Health, coin and cards. Null: this sheet is not one of these
function botPick(S, r, by) { const M = S.modal; if (!M || !(['turn', 'land', 'hap'].includes(M.g) || M.dec || M.kind === 'g4')) return null; const m = S.me, h = m.body / m.max, ok = M.options.map((o, i) => i).filter(i => !M.options[i].off && !Run.lack(S, M.options[i])); if (!ok.length) return null; if (by === 'random') return pick(r, ok); if (by === 'first') return ok[0]; if (by === 'second') return ok[Math.min(1, ok.length - 1)]; if (by === 'last') return ok[ok.length - 1];
  const worth = fx => (fx || []).reduce((t, e) => t + (e[0] === 'coin' ? e[1] * .3 : e[0] === 'heal' ? Math.min(e[1], m.max - m.body) * (h < .5 ? .7 : .4) : e[0] === 'body' ? e[1] * (h < .5 ? 1.2 : .5) : e[0] === 'max' ? e[1] * 1.2 : e[0] === 'burden' ? -4 : e[0] === 'nerve' ? e[1] * 1.5 : e[0] === 'card' ? 3 + 2.5 * (C()[e[1]] || {}).tier : e[0] === 'gear' ? 5 + 2 * (D.gear[e[1]] || {}).tier - (m.gear[(D.gear[e[1]] || {}).slot] ? 4 : 0) : e[0] === 'g4give' ? -4 * e[1].n : e[0] === 'g4next' ? -(e[1].up || 0) * 4 - (Object.keys(e[1].terms || {}).length ? 2 : 0) + (e[1].terms && e[1].terms.woundPart ? 7 : 0) : e[0] === 'g4friend' ? 9 : e[0] === 'g4lose' ? -1 - 2 * (C()[e[1]] || {}).tier : e[0] === 'g4better' ? 5 : e[0] === 'g4awake' ? (h < .5 ? 0 : -6) : 0), 0);
  if (M.dec === 'g4-open') return h > .75 ? 0 : h < .45 ? 1 : 2; if (M.dec === 'g4-comes') return h > .7 ? 0 : 1; if (M.dec === 'g4-guide') return h > .75 ? 1 : h > .5 ? 0 : 2; if (M.dec === 'g4-toll') return h > .6 || !ok.length ? ok[ok.length - 1] : ok[0]; if (M.dec === 'g4-first') { const f = M.ways.map(w => { const E = Fight.FOES[w.foe]; return (E.body[0] + E.body[1] * w.lvl) * (E.stage || 1); }); return +(f[1] > f[0]); } if (['g4-ground', 'g4-name'].includes(M.dec) || M.g === 'land') return pick(r, ok);
  const b = ok.reduce((a, i) => worth(M.options[i].fx) > worth(M.options[a].fx) ? i : a, ok[0]); return M.kind === 'g4' && worth(M.options[b].fx) <= 0 ? null : b; }
Object.assign(G, { botPick, fused, profile, threat, lacks, hapSheet, GIFTS, G4: X, g4: own });
if (node) { module.exports = G; globalThis.GAUNTLET_API = G; }   // sim.js asks there, since it does not load the mode itself
})(typeof self !== 'undefined' ? self : this);
