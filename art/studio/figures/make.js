// node art/studio/figures/make.js [--list]
//
// Where the figure stands in each painting of a person or a beast: from what find.py saw (found.json) and what was set by hand
// (by-hand.json) to play/game/data/focus.js, which the game reads. Wherever the game cuts such a painting, it keeps the figure in view.
//   --list  only prints the paintings that nobody has looked at yet, one path a line (the input of find.py)
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../../..'), read = f => JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8'));
const s = fs.readFileSync(path.join(root, 'art/final/manifest.js'), 'utf8'), P = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)).pictures;
const allies = new Set(read('../data/assets.json').assets.filter(a => a.class === 'card' && a.facts && a.facts.type === 'ally').map(a => a.id));
const T = {}; for (const [id, p] of Object.entries(P)) if (/^(enemy|figure|follower|hero)\//.test(id) || allies.has(id)) for (const x of [p].concat(p.more || [])) if (x && x.file) T[x.file.replace(/\.[a-z]+$/, '')] = x.t;
const found = read('found.json'), hand = read('by-hand.json'), known = (o, k) => o[k] && o[k].t === T[k] ? o[k] : null;   // a picture painted anew has another mark: what was seen on the old one is void
const fresh = Object.keys(T).filter(k => !known(found, k) && !known(hand, k)).sort();
if (process.argv.includes('--list')) { for (const k of fresh) console.log(path.join(root, 'art/final', k + '.png')); process.exit(0); }
const area = b => (b[2] - b[0]) * (b[3] - b[1]), all = l => [Math.min(...l.map(b => b[0])), Math.min(...l.map(b => b[1])), Math.max(...l.map(b => b[2])), Math.max(...l.map(b => b[3]))];
function box(k) { const h = known(hand, k); if (h) return h.box; const f = known(found, k); if (!f) return null;
  const of = who => f.seen.filter(x => (x[0] === 'person') === who && x[5] >= 45).map(x => ({ b: x.slice(1, 5), s: x[5] })), top = l => l.reduce((m, x) => !m || area(x.b) * x.s > area(m.b) * m.s ? x : m, null), people = of(true), beasts = of(false), p = top(people), a = top(beasts);
  // the largest person, with those who are nearly as large; the beasts instead where they are what the picture is of (and always on an Ally's card that shows one)
  const pick = a && (!p || k.startsWith('card/') || area(a.b) > 2.2 * area(p.b)) ? all(beasts.map(x => x.b).filter(b => area(b) > .3 * area(a.b))) : p ? all(people.map(x => x.b).filter(b => area(b) > .6 * area(p.b))) : null;
  return pick && area(pick) >= 30000 ? pick : null; }
const rows = [], none = []; for (const k of Object.keys(T).sort()) { const b = box(k); if (b) rows.push(`  "${T[k]}": [${b.join(',')}]`); else none.push(k); }
fs.writeFileSync(path.join(root, 'play/game/data/focus.js'), `// Where the figure stands in a painting: left, top, right, bottom in thousandths of its size, by the mark that art/final/manifest.js gives the\n// picture (made from the file itself: a picture painted anew has another mark, and until it is looked at it is cut as before).\n// Made by art/studio/figures/make.js; do not edit.\n(typeof self !== 'undefined' ? self : this).GRAVITAS_FOCUS = {\n${rows.join(',\n')}\n};\n`);
console.log(`${rows.length} of ${Object.keys(T).length} paintings of persons and beasts have their figure marked${none.length ? `; none yet: ${none.slice(0, 12).join(', ')}${none.length > 12 ? ` … and ${none.length - 12} more` : ''}` : ''}`);
