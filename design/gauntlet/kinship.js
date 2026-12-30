// Which schools feed each other. For each school: how many of its cards make a thing (Bleed, Fear, Guard …), and how many ask for it
// (are better, or only work, where it is there). Counted from the card data, so that the table in NEXT.md can be made anew when cards change.
//   node design/gauntlet/kinship.js            the table of what each school makes and asks for, and the best partners of each school
'use strict';
const path = require('path'), game = path.join(__dirname, '..', '..', 'play', 'game');
require(path.join(game, 'data', 'index.js')); const Fight = require(path.join(game, 'fight.js')), D = require(path.join(game, 'run.js')).D;

// what counts as making and as asking: words of the card language (EFFECTS.md)
const THINGS = {
  Bleed: { make: ['bleed', 'bleedOnHit', 'caltrops'], ask: ['foeBleeding', 'theirBleed', 'bleedTimes', 'bleedNow', 'salt', 'rend'] },
  Hex: { make: ['hex', 'hexFlat', 'hexOnHit'], ask: ['theirHex', 'hexTwice', 'hexNow', 'hexTimes'] },
  Fear: { make: ['fear', 'haunt'], ask: ['theirFear', 'foeCanBreak', 'breakNow', 'ransomFear', 'ransomCap'] },
  'weaker enemy attacks': { make: ['weak', 'cut', 'cutNext', 'cutFight', 'stall', 'stallNext', 'delay', 'slow'], ask: ['foeWeak', 'foeIdle', 'foeQuiet'] },
  Guard: { make: ['guard', 'guardNext', 'keep'], ask: ['tookNoneLast', 'dropGuard', 'spentGuard', 'unhurt', 'cleanRounds', 'afterGuard', 'guarded', '#guard'] },
  'Health paid': { make: ['pay'], ask: ['lostLast', 'missing', 'reached', 'lostNow', 'bloodShare', 'scar', 'paid', '#missing'] },
  'many attacks': { make: ['*cheap'], ask: ['attacked', 'attacks', 'edge', 'chain', 'played', '#attacks', '#played'] },
  Burdens: { make: ['burden'], ask: ['burdensHand', 'woundHand', 'wounds', 'woundsHand', 'dreadHand', 'burdens', 'toss', 'thrown', 'unburden'] },
  Companions: { make: ['*companion', 'muster', 'recall'], ask: ['companionPlayed', 'companions', 'companionsHand', 'companionHand', 'companionsNow', 'companionsAll', 'companionsDiscard', 'followers', 'firstCompanion', 'ordered'] },
  'single great blows': { make: ['*great', 'windup'], ask: ['heavyPlayed', 'myWind', 'once', 'onceNext'] },
  Nerve: { make: ['nerve', 'steel', 'calm'], ask: ['spend', 'nerveSpent', 'nerveUsed', 'spendNerve', '#nerve'] },
  'the enemy’s Guard gone': { make: ['breakGuard', 'stealGuard'], ask: ['foeNoGuard', 'open'] },
  'Stone Rites': { make: ['*rite'], ask: ['rite', 'field', 'riteRounds', 'riteFast', 'riteEcho', 'released', 'ripen', 'riteOrAlly', 'freeRite', 'riteGone', 'fallNow', 'releaseDraw', 'releaseGuard'] },
  Litany: { make: ['~litany'], ask: ['litany', 'litany2', 'onlyLitany', 'allLitany', 'noLitany'] },
  Oaths: { make: ['~oath'], ask: ['oaths', 'twoOaths', 'mendOath', 'unmarkedOath', '#oaths'] },
};
const MADE = new Set(Object.values(THINGS).flatMap(t => t.make));   // `guard` as an effect gives Guard; as a counter (`#guard`) it asks how much there is
const SKIP = new Set(['name', 'text', 'flavour', 'foeText', 'art', 'id', 'up', 'type', 'school', 'schools', 'keywords', 'lights', 'traits', 'at', 'needsText']);
const words = c => { const out = new Set(), walk = o => { if (typeof o === 'string') out.add(o); else if (Array.isArray(o)) { if (typeof o[0] === 'number' && typeof o[1] === 'string') { out.add('#' + o[1]); if (!MADE.has(o[1])) out.add(o[1]); } o.forEach((x, i) => { if (!(typeof o[0] === 'number' && i === 1)) walk(x); }); } else if (o && typeof o === 'object') for (const k in o) if (!SKIP.has(k)) walk(o[k]); }; walk(c); if (c.type === 'attack' && (c.cost === 0 || JSON.stringify(c.fx || []).includes('"times"'))) out.add('*cheap'); if (c.type === 'companion') out.add('*companion'); if (c.type === 'rite' || c.school === 'rite' && (c.fx || []).some(x => x[0] === 'rite')) { out.add('*rite'); out.delete('rite'); } if (c.type === 'attack' && c.cost >= 2) out.add('*great'); for (const t of c.traits || []) out.add('~' + t); return out; };
const SCHOOLS = Object.keys(D.schools), T = {}; for (const s of SCHOOLS) T[s] = { n: 0, alone: 0, make: {}, ask: {} };
for (const c of Object.values(Fight.CARDS)) { if (c.enemy || c.token || c.schools || c.tier == null || !T[c.school]) continue; const w = words(c), t = T[c.school]; t.n++; if (!Object.values(THINGS).some(x => x.ask.some(y => w.has(y)))) t.alone++; for (const k in THINGS) for (const side of ['make', 'ask']) if (THINGS[k][side].some(x => w.has(x))) t[side][k] = (t[side][k] || 0) + 1; }
// How well B feeds A: for each thing A asks for, how much of it A lacks at home and B makes. A thing A makes plenty of itself counts little.
const feeds = (a, b) => { let sum = 0; const why = []; for (const k in T[a].ask) { const need = T[a].ask[k], give = T[b].make[k] || 0; if (need < 2 || give < 3) continue; const v = need * Math.min(1, give / 8); sum += v; why.push([v, k]); } return { sum, why: why.sort((x, y) => y[0] - x[0]).map(x => x[1]) }; };
const CLASH = [['oath', 'foul']], clash = (a, b) => CLASH.some(p => p.includes(a) && p.includes(b));
const partners = a => SCHOOLS.filter(b => b !== a).map(b => { const x = feeds(a, b), y = feeds(b, a); return { b, v: x.sum + y.sum, gets: x.why, gives: y.why, clash: clash(a, b) }; }).sort((x, y) => y.v - x.v);
// Which cards of the other schools could be offered to a deck one at a time: those that ask for nothing, and those whose need the deck already feeds
// with FED cards or more. The rest has to come as a set. `never`: Foul for a deck with Oaths, since one Foul card played breaks every Oath card.
const FED = 3, needs = c => { const w = words(c); return Object.keys(THINGS).filter(k => THINGS[k].ask.some(x => w.has(x)) && !THINGS[k].make.some(x => w.has(x))); };
const makes = deck => { const m = {}; for (const id of deck) { const w = words(Fight.CARDS[id]); for (const k in THINGS) if (THINGS[k].make.some(x => w.has(x))) m[k] = (m[k] || 0) + 1; } return m; };
function pool(deck, own) { const m = makes(deck), oath = deck.some(id => (Fight.CARDS[id].traits || []).includes('oath')) || own.includes('oath'), foul = own.includes('foul'), out = { own: 0, common: 0, alone: 0, fed: 0, set: 0, never: 0, fedBy: {} };
  for (const c of Object.values(Fight.CARDS)) { if (c.enemy || c.token || c.tier == null || c.tier > 3 || !(c.school === 'common' || T[c.school])) continue; if (c.schools ? c.schools.every(s => own.includes(s)) : own.includes(c.school)) { out.own++; continue; } if (c.school === 'common') { out.common++; continue; } if (c.schools) { out.set++; continue; }
    const t = c.traits || []; if ((oath && t.includes('foul')) || (foul && t.includes('oath'))) { out.never++; continue; } const n = needs(c); if (!n.length) out.alone++; else if (n.every(k => (m[k] || 0) >= FED)) { out.fed++; n.forEach(k => out.fedBy[k] = (out.fedBy[k] || 0) + 1); } else out.set++; }
  return out; }
module.exports = { T, partners, feeds, SCHOOLS, needs, makes, pool };
if (require.main === module) { const top = (o, n) => Object.entries(o).filter(x => x[1] >= n).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(', ');
  const pairs = Object.values(D.heroes).map(h => h.schools.slice().sort().join('+')); for (const s of SCHOOLS) { const l = partners(s); console.log(`${s} (${D.schools[s].name}, ${T[s].n}, ${T[s].alone} ask for nothing)\n  makes ${top(T[s].make, 4)}\n  asks for ${top(T[s].ask, 2)}`); console.log('  partners ' + l.slice(0, 5).map(p => `${p.b} ${p.v.toFixed(0)}${pairs.includes([s, p.b].sort().join('+')) ? '*' : ''}${p.clash ? '!' : ''} (gets ${p.gets.slice(0, 2).join(', ') || '–'}; gives ${p.gives.slice(0, 2).join(', ') || '–'})`).join('; ') + `\n  least ${l.slice(-3).map(p => `${p.b} ${p.v.toFixed(0)}`).join(', ')}`); } }
if (require.main === module) { console.log('\nWhat a character could be offered at the start of a run, if cards of every school may come:'); for (const h in D.heroes) { const H = D.heroes[h], p = pool(H.deck, H.schools); console.log(`  ${h} (${H.schools.join(', ')}): today ${p.own + p.common}; with every school ${p.own + p.common + p.alone + p.fed} one at a time (${p.alone} work alone, ${p.fed} fed by the deck: ${Object.entries(p.fedBy).map(x => x.join(' ')).join(', ') || '–'}), ${p.set} only as part of a set, ${p.never} never`); } }
