// Gravitas — the draft of the Gauntlet: which cards a run without a map offers, and in which ways. Pure rules, no page. Told in design/gauntlet/GAUNTLET.md, THE DRAFT.
//   Cards of every school can come. Your own schools come most often, the common cards now and then, and every other school the more often the more of its cards you have taken.
//   A card of another school that is worth nothing alone (data/kin.js, `needs`) is not offered alone before your deck holds enough of what it needs. It can come in a set.
//   Oath and Foul never meet (run.js, clashes).
// It hooks into run.js (Run.ALSO): draw, two ways of laying a card reward beside “1 of 3”, and the sheets they need. All of it asks for S.g, so the Journey is not touched.
//   ways.sets    three sets of 2 cards that belong together. You take 1 set, or none
//   ways.piles   three piles, face down. You look at one after another, and take all of it or leave it, and what you leave grows by 1 card. S.g.piles keeps them for the whole run
// Both can bring more than 1 card. What is more is written down in S.g.debt, and gauntlet.js takes it off a later reward.
(function (root) {
'use strict';
const node = typeof module !== 'undefined' && module.exports, Fight = node ? require('./fight.js') : root.Fight, Run = node ? require('./run.js') : root.Run, KIN = node ? require('./data/kin.js') : root.KIN, D = Run.D;
const RULES = {
  own: 1, common: .6, other: .12, full: 3,               // how often a school comes, against each other: yours, the common cards, and every other school before you hold a card of it. With `full` cards of it, it comes as often as your own
  pair: 3, pairAt: 2,                                   // cards of two schools come this much more often than single ones, if each of the two is yours or stands in your deck with this many cards
  half: .9,                                             // and this often if only one of the two is yours: there are many of those
  sets: { n: 3, other: .45 },                           // in a set, other schools come more often: it brings what it needs with it
  piles: { n: 3, lift: 1 },                             // the card that is left at the end is drawn as if it were this many grades rarer
  most: 5,                                              // no pile grows beyond this
  worth: .6,                                            // what each card more in a pile counts as, since you take it unasked
};
let C = Fight.CARDS; const OUT = ['bound', 'burden', 'trophy', 'enemy'], T = KIN.THINGS, NEEDS = {}, GAINS = {};
for (const t in T) { for (const id of T[t].needs) (NEEDS[id] = NEEDS[id] || []).push(t); for (const id of T[t].needs.concat(T[t].more)) (GAINS[id] = GAINS[id] || []).push(t); }
const schoolsOf = K => K.schools || [K.school];

// ---- how often each school comes ----
function shares(S, other) { C = Fight.CARDS; const m = S.me, count = {}, b = other == null ? RULES.other : other, w = { common: RULES.common }; for (const c of m.deck) for (const s of schoolsOf(Fight.def(c))) count[s] = (count[s] || 0) + 1;
  for (const s of Object.keys(D.schools)) if (!D.schools[s].closed) w[s] = m.schools.includes(s) ? RULES.own : b + (RULES.own - b) * Math.min(1, (count[s] || 0) / RULES.full); return { w, count }; }
// what the deck brings, thing by thing
function does(S) { const n = {}, l = S.me.deck.map(c => Fight.def(c)); for (const t in T) n[t] = l.filter(K => T[t].brings(K)).length; return n; }
const stands = (id, n) => !(NEEDS[id] || []).some(t => n[t] < T[t].fed);   // your deck brings what the card needs
Run.ALSO.stands = (S, id) => !NEEDS[id] || stands(id, does(S));   // the Journey asks here for cards of two schools of which one is yours (run.js, inSchool)
// a card stands on its own if it is one of your own schools or a common one, or if your deck brings what it needs. Of a card of two schools, both count
const alone = (S, id, n) => C[id].schools && !C[id].schools.every(s => S.me.schools.includes(s)) ? stands(id, n) : C[id].school === 'common' || schoolsOf(C[id]).some(s => S.me.schools.includes(s)) || stands(id, n);
// every card that may be offered at all, with its weight: first the school is weighed, then the card within it by its rarity
function pool(S, o, other) { o = o || {}; const [lo, hi] = o.tier || [0, 2], odds = Run.ODDS[Run.band(S)], lift = o.lift || 0, { w, count } = shares(S, other), m = S.me, sum = {}, l = [], near = s => m.schools.includes(s) || (count[s] || 0) >= RULES.pairAt;
  const by = K => Math.max(.5, odds[Math.min(4, K.tier + lift)] || 0);
  for (const id in C) { const K = C[id]; if (K.type === 'burden' || K.bound || K.enemy || K.token || K.tier == null || K.tier < lo || K.tier > hi || OUT.includes(K.school) || (o.type && K.type !== o.type)) continue; const ss = schoolsOf(K); if (!ss.every(s => w[s])) continue;
    const both = ss.every(near); if (K.schools && !both && !ss.some(s => m.schools.includes(s))) continue; if ((K.tier >= 3 && m.deck.some(c => c.id === id)) || Run.fullOf(S, id) || Run.clashes(S, K)) continue; l.push({ id, K, ss, both, by: by(K) }); if (!K.schools) sum[K.school] = (sum[K.school] || 0) + by(K); }
  for (const x of l) x.w = x.ss.reduce((t, s) => t + w[s] * x.by / (sum[s] || 60), 0) / x.ss.length * (x.K.schools ? (x.both ? RULES.pair : RULES.half) : 1); return l; }
const draw = (S, l, n) => { const out = [], left = l.slice(); while (out.length < n && left.length) { const x = Run.weighted(S, left, x => x.w); out.push(x.id); left.splice(left.indexOf(x), 1); } return out; };
// cards offered one by one (Run.drawCards asks here). A reward that names a school of its own is drawn as in the Journey
function offer(S, o) { if (o && o.school && o.school !== 'open' && o.school !== 'any') return null; const n = does(S), l = pool(S, o).filter(x => alone(S, x.id, n)); return draw(S, l, (o && o.n) || 3).map(id => ({ id })); }
Run.ALSO.draw = offer;

// ---- three sets ----
// Each set rests on another thing: one card that brings it, and one that needs it or gains from it. One of the three holds a card of your own schools (or a common one), and rests on something your deck does already, if it does anything.
function makeSets(S, o) { o = o || {}; const hi = (o.tier || [0, 2])[1], lo = (o.tier || [0, 2])[0], l = pool(S, { tier: [0, hi], lift: o.lift }, RULES.sets.other), n = does(S), used = [], sets = [], at = id => l.find(x => x.id === id);
  const makes = t => l.filter(x => T[t].brings(x.K) && !(NEEDS[x.id] || []).some(k => k !== t && n[k] < T[k].fed) && !T[t].needs.includes(x.id)), takes = t => T[t].needs.concat(T[t].more).map(at).filter(x => x && !(NEEDS[x.id] || []).some(k => k !== t && n[k] < T[k].fed)).map(x => n[t] || !T[t].needs.includes(x.id) ? x : Object.assign({}, x, { w: x.w * .4 }));   // to a deck that has nothing of the kind, a card that is worth nothing without it comes less often
  const things = Object.keys(T).map(t => { const a = makes(t), b = takes(t); return { t, a, b, w: a.length && b.length && (a.length > 1 || b.length > 1 || a[0].id !== b[0].id) ? Math.sqrt(b.reduce((s, x) => s + x.w, 0)) : 0 }; }).filter(x => x.w > 0), known = x => n[x.t] >= Math.min(3, x.a.length ? T[x.t].fed : 9) && x.t !== 'guard';
  const mine = y => y.ss.some(s => s === 'common' || S.me.schools.includes(s)), own = l => l.some(mine) ? l.filter(mine) : l, yours = x => x.a.some(mine) || x.b.some(mine);
  for (let i = 0; i < RULES.sets.n && things.length; i++) { const near = i ? [] : things.filter(yours), from = near.some(known) ? near.filter(known) : near.length ? near : things, x = Run.weighted(S, from, x => x.w); things.splice(things.indexOf(x), 1);
    const free = l => l.filter(y => !used.includes(y.id)), b = i ? free(x.b) : own(free(x.b)), two = b.length ? draw(S, b.some(y => y.K.tier >= lo) ? b.filter(y => y.K.tier >= lo) : b, 1)[0] : null; if (!two) { i--; continue; }
    const mates = (i || b.some(mine) ? free(x.a) : own(free(x.a))).filter(y => y.id !== two && !(y.K.traits || []).some(q => (C[two].traits || []).includes(q === 'oath' ? 'foul' : q === 'foul' ? 'oath' : ''))), kin = schoolsOf(C[two]), one = mates.length ? draw(S, mates.map(y => Object.assign({}, y, { w: y.w * (y.ss.some(s => kin.includes(s)) ? 3 : 1) })), 1)[0] : null; if (!one) { i--; continue; }
    used.push(one, two); sets.push({ t: x.t, cards: [{ id: one }, { id: two }] }); }
  for (let i = sets.length - 1; i > 0; i--) { const j = Math.floor(Fight.rand(S) * (i + 1)); [sets[i], sets[j]] = [sets[j], sets[i]]; } return sets; }
const debt = (S, n) => { if (S.g && n > 0) S.g.debt = Math.round(((S.g.debt || 0) + n) * 100) / 100; };
Run.ALSO.ways.sets = (S, P) => { const sets = makeSets(S, P.cards); if (sets.length < 2) return Run.push(S, { kind: 'cards', title: 'Spoils', cards: offer(S, P.cards) }); Run.push(S, { kind: 'sets', title: 'Three sets', sets }); };
Run.ALSO.sheets.sets = (S, j) => { const X = S.modal; if (!X || X.kind !== 'sets') return false; const s = j == null ? null : X.sets[j]; if (j != null && !s) return false; S.last = { sheet: 'sets', id: s ? s.t : null }; S.note = [];
  if (s) { Run.apply(S, s.cards.map(c => ['card', c.id]), S.note); debt(S, s.cards.length - 1); } Run.advance(S); return true; };

// ---- three piles ----
// The piles belong to the run. Whatever can no longer be offered (a card you hold too many of, an Oath beside Foul) is changed for another before they are laid out.
// EXPANSION 4B begin: nor do an Oath and a Foul card lie in one pile (it is taken whole)
const sides = id => schoolsOf(C[id]).concat(C[id].traits || []), meet = (id, p) => { const l = sides(id); return (p || []).some(c => c && c.id !== id && sides(c.id).some(q => l.includes(q === 'oath' ? 'foul' : q === 'foul' ? 'oath' : ''))); };
// EXPANSION 4B end
function readyPiles(S) { C = Fight.CARDS; const G = S.g, P = G.piles || (G.piles = Array.from({ length: RULES.piles.n }, () => [])), fits = id => { const K = C[id]; return !!K && !(K.tier >= 3 && S.me.deck.some(c => c.id === id)) && !Run.fullOf(S, id) && !Run.clashes(S, K); };
  for (const p of P) { for (let i = 0; i < p.length; i++) if (!fits(p[i].id) || meet(p[i].id, p.slice(0, i))) p[i] = one(S, 0, p.filter((c, k) => k !== i)); if (!p.length) p.push(one(S)); } return P; }
const one = (S, lift, p) => { const lying = new Set((S.g.piles || []).flat().filter(Boolean).map(c => c.id)), n = does(S), l = pool(S, { tier: [0, 3], lift }).filter(x => alone(S, x.id, n) && !lying.has(x.id) && !meet(x.id, p)); return { id: draw(S, l, 1)[0] }; };
Run.ALSO.ways.piles = S => { readyPiles(S); Run.push(S, { kind: 'piles', title: 'Three piles', at: 0 }); };
// j: 0 takes what lies there (or, when all three were left, the card nobody has seen), 1 leaves this pile and goes on to the next, null goes without anything
Run.ALSO.sheets.piles = (S, j) => { const X = S.modal; if (!X || X.kind !== 'piles') return false; const P = S.g.piles, p = P[X.at]; S.note = [];
  if (p) for (const c of p) c.seen = true;
  if (j === 1 && p) { if (p.length < RULES.most) p.push(one(S, 0, p)); X.at++; return true; }
  if (j === 1) return false; S.last = { sheet: 'piles', id: j == null ? null : X.at }; if (j === 0) { const l = p ? p.map(c => c.id) : [one(S, RULES.piles.lift).id]; Run.apply(S, l.map(id => ['card', id]), S.note); if (p) { P[X.at] = [one(S)]; debt(S, (l.length - 1) * RULES.worth); } } Run.advance(S); return true; };

const api = { RULES, THINGS: T, NEEDS, GAINS, shares, does, alone, pool, offer, makeSets, readyPiles };
if (node) module.exports = api; else root.Draft = api;
})(typeof self !== 'undefined' ? self : this);
