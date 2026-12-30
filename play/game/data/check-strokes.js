// Every card has its animation (data/strokes.js), every animation named there exists (ui/fight-fx.js), and none of them lasts too long.
// Prints how many cards go with each stroke.
//   node play/game/data/check-strokes.js        exit 1 if a card has no entry, an entry names no card or no stroke, or a stroke outlasts its limit
//   node play/game/data/check-strokes.js list   the same, with the names of the cards
'use strict';
const path = require('path'), G = path.join(__dirname, '..'), X = require(path.join(G, 'fight.js')); require('./index.js');
const B = require('./strokes.js'), FX = require(path.join(G, 'ui', 'fight-fx.js')), SHAPES = require(path.join(G, 'ui', 'fight-shapes.js'));
const C = X.CARDS, ids = Object.keys(C), faults = [], say = (id, what) => faults.push(`${id}${C[id] ? ` (${C[id].name}, ${C[id].type})` : ''}: ${what}`), named = (l, what) => { for (const id of l) if (!C[id]) say(id, `is named in ${what}, but there is no such card`); };
// A canvas that draws nothing: the strokes run here as in the game, and only their time is taken.
const ctx = new Proxy({}, { get: (o, k) => k in o ? o[k] : /^create.*Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 1 }) : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
if (typeof Path2D === 'undefined') globalThis.Path2D = class {};
const doc = { createElement: () => ({ style: {}, getContext: () => ctx, width: 0, height: 0 }) }, box = { me: { x: 40, y: 58, w: 243, h: 400 }, foe: { x: 1283, y: 58, w: 243, h: 400 } };
const field = () => FX.field({ doc, layer: { appendChild(n) { n.parentNode = this; } }, size: () => ({ W: 1566, H: 880, k: 1 }), box: w => box[w], manual: true }), drawn = new Set(field().styles), STEP = 10;

// ---- the table
for (const id of ids) if (!B.BY_ID[id]) say(id, `has no entry; by rule it would be "${B.rule(C[id])}"`);
for (const id of B.TWICE) say(id, 'has two entries');
named(Object.keys(B.BY_ID), 'TABLE'); named(Object.keys(B.HIT_BY_ID), 'HITS'); named(Object.keys(B.TOOL), 'WITH'); named(B.AT_SELF, 'AT_SELF'); named(B.AT_OTHER, 'AT_OTHER');
for (const k of Object.keys(B.TABLE).concat(Object.keys(B.HITS))) if (!B.KINDS[k] || !drawn.has(k)) faults.push(`"${k}" is no stroke`);
for (const k in B.KINDS) if (!drawn.has(k)) faults.push(`the stroke "${k}" is not drawn in ui/fight-fx.js`);
for (const k of drawn) if (!B.KINDS[k]) faults.push(`the stroke "${k}" of ui/fight-fx.js has no kind in data/strokes.js`);
// the list the player turns them on and off in (ui/anims.js) knows every one by a name of its own
const AN = require(path.join(G, 'ui', 'anims.js')); for (const k in B.KINDS) if (!AN.NAMES[k]) faults.push(`the stroke "${k}" has no name in ui/anims.js`); for (const k in AN.NAMES) if (!B.KINDS[k]) faults.push(`ui/anims.js names "${k}", which is no stroke`); { const l = Object.values(AN.NAMES).concat(Object.values(AN.MOVES).map(m => m[0])); if (new Set(l).size !== l.length) faults.push('two animations have the same name in ui/anims.js'); }
for (const t in B.WITH) { if (!SHAPES.names.includes(t)) faults.push(`"${t}" in WITH is no shape of ui/fight-shapes.js`); }
for (const id of ids) { const D = C[id]; if (B.BY_ID[id] && B.hits(D) && !B.strikes(B.of(D)) && !B.HIT_BY_ID[id]) say(id, `can hit, but "${B.of(D)}" is no blow, and HITS does not name it`); }
for (const id of ids) { const k = B.rule(Object.assign({}, C[id], { id: 'new' })); if (!B.KINDS[k] || !drawn.has(k)) say(id, `the rule for cards without an entry gives "${k}", which is no stroke`); }

// ---- the time each takes, by rarity
const longest = FX.LONGEST.map(() => [0, '']); for (const k of drawn) for (let tier = 0; tier < longest.length; tier++) for (const who of ['me', 'foe']) for (const soft of [false, true]) { const f = field(), from = who === 'foe' ? { x: 680, y: 554, w: 202, h: 310 } : { x: 738, y: 69, w: 198, h: 278 }; f.play(k, who, { tier, soft, from, ms: 125 }); let t = 0; while (f.live && t < 4000) { f.step(STEP); t += STEP; } if (t > longest[tier][0]) longest[tier] = [t, k]; if (t > FX.LONGEST[tier] + 2 * STEP) faults.push(`"${k}" lasts ${t} ms at rarity ${tier}, more than ${FX.LONGEST[tier]}`); }

const by = {}; for (const id of ids) if (B.BY_ID[id]) (by[B.of(C[id])] = by[B.of(C[id])] || []).push(C[id].name);
for (const s of ['blow', 'spell', 'defence', 'skill', 'state']) { const l = Object.keys(B.KINDS).filter(k => B.KINDS[k].sort === s).sort((a, b) => (by[b] || []).length - (by[a] || []).length); console.log(`${s}: ${l.map(k => `${k} ${(by[k] || []).length}`).join(', ')}`); if (process.argv[2] === 'list') for (const k of l) if (by[k]) console.log(`  ${k}: ${by[k].join(', ')}`); }
console.log(`the longest, by rarity: ${longest.map(l => `${l[0]} ms (${l[1]})`).join(', ')}`);
console.log(faults.length ? faults.join('\n') : `${ids.length} cards: each has a stroke of its kind, and every stroke is drawn.`); process.exit(faults.length ? 1 : 0);
