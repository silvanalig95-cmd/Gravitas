// A rarer card must never be plainly worse than a commoner one: same kind, same effects, and no number better, at the same cost or a higher one.
// Said of the card as it is and of its upgraded form. And no two cards you can own have one name.
//   node play/game/data/check-rarity.js        exit 1 if there is such a pair
'use strict';
const path = require('path'), G = path.join(__dirname, '..'), X = require(path.join(G, 'fight.js')); require('./index.js');
const C = X.CARDS, SKIP = new Set(['id', 'name', 'text', 'flavour', 'art', 'tier', 'school', 'pool', 'bound', 'up', 'cost', 'keywords', 'ranged']);   // what says nothing about how good a card is
const NAMES = new Set(['Borrowed Time', 'Broken Oath']);   // known and left: a piece of gear lends its name to its card, an oath broken is a Burden and a card about it
const mine = Object.keys(C).filter(k => !/^(s_|e_|so_)/.test(k) && C[k].type !== 'burden' && C[k].fx), faults = [];
const form = (D, up) => { const u = up && D.up ? Object.assign({}, D, D.up) : D, nums = [], rest = {}; for (const k of Object.keys(u).sort()) if (!SKIP.has(k) && u[k] != null) rest[k] = u[k]; return { cost: u.cost, shape: JSON.stringify(rest, (k, v) => typeof v === 'number' ? (nums.push(v), '#') : v), nums, tier: D.tier || 0, name: D.name }; };
for (const up of [false, true]) { const by = new Map(); for (const k of mine) { const f = form(C[k], up); if (!by.has(f.shape)) by.set(f.shape, []); by.get(f.shape).push(f); }
  for (const l of by.values()) for (const a of l) for (const b of l) if (a.tier > b.tier && a.cost >= b.cost && a.nums.every((n, i) => n <= b.nums[i])) faults.push(`${a.name} (${a.nums.join(', ')}) is rarer than ${b.name} (${b.nums.join(', ')}) and no better${up ? ', both upgraded' : ''}`); }
const seen = {}; for (const k of mine) { const n = C[k].name; if (seen[n] && !NAMES.has(n)) faults.push(`two cards are named ${n}: ${seen[n]} and ${k}`); seen[n] = k; }
console.log(faults.length ? faults.join('\n') : `${mine.length} cards: no rarer card is plainly worse than a commoner one, and no name stands twice.`); process.exit(faults.length ? 1 : 0);
