// origins.js: every Burden says why it is in your deck, when it came, and where. The sentences stand in data/origins.js.
// A card of the deck carries   from: 'You went through a dead man’s pack and left him lying.'   at: 'Day 12, Skalm'   (in the Gauntlet 'Stretch 4, The King’s Silver').
// Three ways to the sentence, the first that there is:
//   1. whoever lays the Burden in the deck says it:  ['burden', 'guilt', 1, 'You slew …']  (run.js, apply), or Fight.give in a fight. Such a reason is also told on the sheet, because no choice of yours stood before it
//   2. data/origins.js, by the sheet and the choice you made on it
//   3. what the sheet itself said in the line before, or else the title and the choice:  'The Old Mill: you chose “Go in”.'
// watch(api, names) hangs itself around the calls that the page makes. Only the outermost one looks at the deck, before and after. It may be called again after a later file has laid its own call over one of them.
(function (root) {
const node = typeof module !== 'undefined' && module.exports, LINES = node ? require('./data/origins.js') : root.OriginLines, cards = () => (node ? require('./fight.js') : root.Fight).CARDS;
const CALLS = ['choose', 'buy', 'pickCard', 'takeCard', 'takeGear', 'answer', 'door', 'fightOver', 'advance', 'next', 'keepWay', 'ordealDo', 'ordealOn', 'travel', 'camp', 'campSet', 'townDo', 'roadDo', 'roadWait', 'huntDo', 'leadDo', 'deed', 'seatDo', 'postDo', 'workAnswer', 'workCall', 'workNext', 'sendWork', 'buyPardon', 'payFine', 'take', 'trade', 'use', 'giveUp', 'act', 'serve', 'step'];
const burden = c => (cards()[c.id] || {}).type === 'burden', plain = s => String(s == null ? '' : s).replace(/\*\*|_/g, '').replace(/\[([^\]]+)\]/g, '$1').trim(), stop = s => /[.!?”]$/.test(s) ? s : s + '.';
// when and where
function at(S) { const g = S && S.g, M = S && S.map; if (g && g.n) return `Stretch ${g.n}${g.name ? `, ${g.name}` : ''}`; if (!M) return null; const R = node ? require('./run.js') : root.Run; let n = null; try { const st = R.standing(S); n = st && (st.name || (st.land && st.land.name)); } catch (e) { n = null; } return `Day ${Math.floor(M.day || 1)}${n ? `, ${n}` : ''}`; }
const labelOf = o => o && plain(o.label || o.name || o.say || ''), titleOf = X => X && plain(X.title || (X.shop && X.shop.name) || X.name || X.from || '');
// what you chose: the sheet that was open before the call, what the call was given, and what the game wrote down about it afterwards
const tale = S => { const o = (S.map && S.map.ordeal) || (S.g && S.g.ordeal) || null, R = node ? require('./run.js') : root.Run; let n = null; try { n = R.ordealNow ? R.ordealNow(S) : null; } catch (e) { n = null; } return (n && (n.id || n.i)) || (o && o.now && o.now.i) || (o && o.done && o.done.id) || null; };
function choice(S, X, name, arg, story) { const L = S.last || {}, ids = [L.ordeal && L.ordeal !== 'next' ? L.ordeal : null, X && X.who && typeof X.who === 'string' ? X.who : null, L.id, X && X.id, L.service, X && X.service, L.ordealId, name === 'roadDo' || name === 'act' ? 'road' : null].filter(x => typeof x === 'string');
  const o = X && (X.options || X.offers || X.opts || [])[arg], labels = [L.say, L.label, labelOf(o), typeof arg === 'string' ? arg : null, typeof L.choice === 'string' ? L.choice : null].filter(Boolean).map(plain); if (story) ids.push(story);
  for (const i of ids) for (const l of labels) if (LINES[`${i}|${l}`]) return { line: LINES[`${i}|${l}`] };
  const t = titleOf(X) || plain(L.title), l = labels.find(x => /\s|^[A-Z]/.test(x)); return { told: t && l ? `${t}: you chose “${l}”.` : t ? stop(t) : null }; }
const count = S => { const n = {}; for (const c of (S.me && S.me.deck) || []) if (burden(c)) n[c.id] = (n[c.id] || 0) + 1; return n; };
// the Burdens that are new since `had`, each with its reason and its place. X: the sheet that was open before
function stamp(S, had, X, name, arg, story) { if (!S || !S.me || !S.me.deck) return; const now = count(S); let w = null, where = null; for (const id in now) { let n = now[id] - (had[id] || 0); if (n <= 0 && !S.me.deck.some(c => c.id === id && (c.hint || (c.from && !c.at)))) continue;
    for (let i = S.me.deck.length - 1; i >= 0; i--) { const c = S.me.deck[i]; if (c.id !== id) continue; const open = c.from && !c.at; if (!open && (n <= 0 || c.at)) { delete c.hint; continue; } n--; if (!c.from) { w = w || choice(S, X, name, arg, story || tale(S)); const why = w.line || c.hint || w.told; if (why) c.from = why; } delete c.hint; where = where || at(S); if (where) c.at = where; } } }
let deep = 0; const marked = new WeakSet();
function watch(api, names) { for (const k of names || CALLS) { const f = api[k]; if (typeof f !== 'function' || marked.has(f)) continue;
    const g = function (S) { if (deep || !S || !S.me || !S.me.deck || S.fight && !S.fight.done) return f.apply(this, arguments); const had = count(S), X = S.modal, arg = arguments[1], story = tale(S); deep++; try { return f.apply(this, arguments); } finally { deep--; try { stamp(S, had, X, k, arg, story); } catch (e) { if (node) throw e; } } };
    marked.add(g); api[k] = g; } return { watch }; }
// what a hover box and a sheet say: [the reason, when and where]
const told = c => c && c.from ? { from: c.from, at: c.at || null } : null;
const api = { LINES, CALLS, watch, stamp, count, at, told };
if (node) module.exports = api; else root.Origins = api;
})(typeof self !== 'undefined' ? self : this);
