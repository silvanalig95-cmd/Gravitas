// Gravitas — what your character, or a follower, says outside of a fight. One line at a time, in one fixed place on the screen (ui/run-view.js, the block EXPANSION 3V); nothing opens, nothing waits for a click.
//
// These are no rules of the game: nothing here changes a run, and nothing here draws from the run's dice. After each step the screen calls look(S). It compares the run with what stood
// there at the last look, takes the weightiest thing that happened, and chooses a line for it with a number of its own. Where there is no line for it, or none that is fresh, nobody speaks.
//
// WHO HAS THE WORD, the weightiest first:
//   always       a follower lost, a lord fallen, the hundredth day, the first day, a promise kept or broken, you stand low, a follower who leaves, joins, or is back, a Burden taken on, gear or a card of high
//                rarity (Legendary or better), the last coin gone
//   sometimes    a new land, a land with fever, hunger, or war, a keeper who knows you, a night in camp, a town, a service, a crossing, a cache.
//                Such a line needs a silence before it (GAP moves since the last one), and the lot decides (ODDS, in hundredths), so that it does not come at every place.
// A line stands until the next one, or until you have moved on STAYS times.
// The lines are in DATA.voices.more (design/cards/voices-heroes.js): heroes[id].road, and followers[id]. No line comes again in a run before 60 others were said, here or in a fight (S.vox.said, fight.js).
// What a run keeps is S.vox: { said, let } of fight.js, and here { was: the last look, now: { who: 'me' | a follower, text, why, at } or null, n }. An older saved run gets it at the first look, and says nothing then.
(function (root) { 'use strict';
const NODE = typeof module !== 'undefined' && module.exports;
const GAP = 2, STAYS = 2, HIGH = 3, LOW = 1 / 3;
const ODDS = { land: 100, trouble: 70, known: 60, camp: 50, village: 45, town: 45, city: 60, healer: 25, rest: 35, smith: 25, trader: 25, trainer: 35, shrine: 35, crossing: 45, cache: 45 };
const BIG = ['lost', 'lordfell', 'hundred', 'first', 'unkept', 'kept', 'low', 'leaves', 'joins', 'back', 'burden', 'gear', 'card', 'coin'];

function make(E) { const { Run, Fight, Land, data: D } = E, mix = Fight.voiceMix, hash = t => { let h = 7; for (const c of String(t)) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h; };
  const more = () => (Fight.VOICES || {}).more || {}, clock = S => S.map ? S.map.moves || 0 : S.g ? S.g.at || 0 : 0, seed = S => S.map ? S.map.run || 0 : S.g ? S.g.seed || 0 : 0;
  // what a look keeps: small, and plain enough for a saved run
  function snap(S) { const m = S.me, M = S.map, X = S.modal, st = M && M.at != null ? Run.standing(S) : null, a = M && M.work && M.work.a, tier = id => (D.gear[id] || {}).tier || 0;
    return { at: st ? st.site : null, land: st && st.land ? st.land.id : null, day: M ? M.day : 0, fol: (m.followers || []).slice(), away: a ? a.who : null, gear: Object.values(m.gear || {}).flat().map(g => g && g.id || g).filter(id => typeof id === 'string' && tier(id) >= HIGH),
      great: m.deck.filter(c => (Fight.def(c).tier || 0) >= HIGH && Fight.def(c).type !== 'burden').length, burd: m.deck.filter(c => Fight.def(c).type === 'burden' && !c.errand).length, coin: m.coin, low: m.body <= m.max * LOW, lords: M ? M.lords || 0 : 0, kept: S.stats.kept || 0, unkept: S.stats.unkept || 0,
      shop: X && X.kind === 'shop' ? X.key || X.service || null : null, camp: X && X.camp && X.how === 'rested' ? M.day : null }; }
  // what happened between two looks: [occasion, who else speaks of it (a follower), the kind of the land]
  function events(S, a, b) { const l = [], gone = a.fol.filter(f => !b.fol.includes(f)), come = b.fol.filter(f => !a.fol.includes(f)), M = S.map, X = S.modal; const add = (o, who, kind) => l.push([o, who || null, kind || null]);
    if (a.away && !b.away) b.fol.includes(a.away) ? add('back', a.away) : add('lost'); for (const f of gone) if (b.away !== f) add('leaves', f); for (const f of come) if (a.away !== f) add('joins', f);
    if (b.lords > a.lords) add('lordfell'); if (a.day < 100 && b.day >= 100) add('hundred'); if (b.unkept > a.unkept) add('unkept'); if (b.kept > a.kept) add('kept');
    if (b.low && !a.low) add('low', b.fol[mix(seed(S), b.day + 5) % Math.max(1, b.fol.length * 2)]); if (b.burd > a.burd) add('burden'); if (b.gear.some(g => !a.gear.includes(g))) add('gear'); if (b.great > a.great) add('card'); if (!b.coin && a.coin) add('coin');
    if (b.camp != null && b.camp !== a.camp) add('camp', b.fol[mix(seed(S), b.day) % Math.max(1, b.fol.length * 2)]);
    if (b.shop && b.shop !== a.shop) { const kp = X.keeper; if (kp && kp.known) add('known'); const s = kp ? kp.sort : Land && X.service ? Land.sortOf(D, X.service) : null; if (s) add(s); }
    if (M && b.at !== a.at && b.at != null) { const st = Run.standing(S), c = st.kind === 'town' && Run.scene ? Run.scene(S, b.at) : null;
      if (c) for (const [k, o] of [['fever', 'fever'], ['hunger', 'hunger'], ['war', 'war']]) if (c[k]) { add(o); break; }
      if (b.land !== a.land && st.land) add('land', null, st.land.kind); if (st.kind === 'town') add(st.sub === 'city' || st.sub === 'village' ? st.sub : 'town'); else if (st.kind === 'crossing' || st.kind === 'cache') add(st.kind); }
    return l; }
  const linesOf = (S, who, occ, kind) => { const M = more(); if (who !== 'me') return ((M.followers || {})[who] || {})[occ] || []; const H = ((M.heroes || {})[S.me.hero] || {}).road || {}; return occ === 'land' ? (H.lands || {})[kind] || [] : H[occ] || []; };
  // one line for one thing that happened, by whoever has a fresh one: the follower it is about or your character, as the lot falls
  function say(S, V, occ, fol, kind) { const n = V.n = (V.n || 0) + 1, sides = fol ? mix(seed(S), n * 7) % 2 || occ === 'back' ? [fol, 'me'] : ['me', fol] : ['me'];
    for (const who of sides) { const L = linesOf(S, who, occ, kind).filter(t => !V.said.includes(Fight.voiceKey(t))).map(t => [t, Fight.voiceFill(S, t, null)]).filter(x => x[1]); if (!L.length) continue;
      const [raw, text] = Fight.voicePick(S, L, mix(seed(S), n * 16 + hash(occ) % 16)); Fight.voiceSaid(S, raw); V.now = { who, text, why: occ, at: clock(S) }; return true; }
    return false; }
  function look(S) { if (!S || S.over || !S.me || (S.fight && !S.fight.done)) return null; const V = Fight.voxOf(S), b = snap(S), t = clock(S), a = V.was; V.was = b;
    if (V.now && t - V.now.at >= STAYS) V.now = null;
    if (!a) { if (S.map && !t && !b.day && !(S.stats.fights || 0)) say(S, V, 'first'); return V.now; }
    const l = events(S, a, b); if (!l.length) return V.now || null; const rank = o => BIG.indexOf(o);
    for (const [occ, fol, kind] of l.filter(e => rank(e[0]) >= 0).sort((x, y) => rank(x[0]) - rank(y[0]))) if (say(S, V, occ, fol, kind)) return V.now;
    if (V.last != null && V.now && t - V.now.at < GAP) return V.now; if (V.last != null && t - V.last < GAP) return V.now || null;
    for (const [occ, fol, kind] of l.filter(e => rank(e[0]) < 0)) { const odds = ODDS[occ] != null ? ODDS[occ] : ODDS.trouble; if (mix(mix(seed(S), t * 31 + (b.at || 0)), hash(occ)) % 100 < odds && say(S, V, occ, fol, kind)) { V.last = t; return V.now; } }
    return V.now || null; }
  return { look, now: S => S && S.vox && S.vox.now || null, linesOf, ODDS, BIG, GAP, STAYS }; }

const api = { make }; if (NODE) module.exports = api; else root.VoiceRoad = api;
})(typeof self !== 'undefined' ? self : this);
