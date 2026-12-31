// Gravitas: more than one line for one thing. Our own short line stays; beside it stand lines that people wrote (design/writing/lines/*.json, put into the
// data by data/build.js as D.lines: a place in the data → the further lines for it). Which one is shown is dealt by the seed of the run, so a card, a piece
// of gear, an event, or a person says something else in another run, and the same thing all through one. Nothing here touches a rule or a number.
(function (root) { 'use strict';
const OWN = new Map();   // the line of our own, kept before the first deal
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
// 'events/the-ice-standard/text' → the event and 'text'. A list is searched by id, or by number
function find(top, at) { const l = at.split('/'), key = l.pop(); let o = top[l.shift()]; for (const k of l) { if (!o) return null; o = Array.isArray(o) ? o.find(x => x && x.id === k) || o[+k] : o[k]; } return o && typeof o === 'object' && typeof o[key] === 'string' ? [o, key] : null; }
// our own line is said in one run of three, a line that somebody wrote in the other two, however many there are
// deals the lines for a run; `seed` null puts our own back
function deal(top, lines, seed) { let n = 0; for (const at in lines || {}) { const f = find(top, at); if (!f) continue; const [o, key] = f; if (!OWN.has(at)) OWN.set(at, o[key]); const l = lines[at], h = seed == null ? 0 : hash(seed + ':' + at), i = h % 3 ? 1 + Math.floor(h / 3) % l.length : 0; o[key] = i ? l[i - 1] : OWN.get(at); n++; } return n; }
const api = { deal, find, hash };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Lines = Object.assign(api, { run(seed) { const R = root.Run, F = root.Fight, G = root.GameData; if (R && F && G && G.DATA.lines) return deal(Object.assign({}, R.D, { cards: F.CARDS, foes: F.FOES }), G.DATA.lines, seed); return 0; } });
})(typeof self !== 'undefined' ? self : this);
