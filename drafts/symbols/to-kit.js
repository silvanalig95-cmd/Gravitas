// Gravitas — brings the chosen symbols into the game: writes the table between the two marks in play/game/ui/kit.js from symbols.js,
// and the drawings the map shares with the game into play/game/ui/map-view.js in the same way.
//   node drafts/symbols/to-kit.js          (then reload; nothing is built)
//   node drafts/symbols/to-kit.js --check  says whether the kit holds the drawings as they stand here; changes nothing
// The drawings have one source, symbols.js. The kit's names are the ones the screens call: Kit.icon('guard').
const fs = require('fs'), path = require('path'), S = require('./symbols.js'), KIT = path.join(__dirname, '../../play/game/ui/kit.js');
const m = id => S.MECHANICS.find(x => x.id === id).pick, s = key => S.SCHOOLS.find(x => x.key === key).pick;
const GROUPS = [
  ['what you have', [['body', m('health')], ['max', m('maxhealth')], ['guard', m('guard')], ['effort', m('effort')], ['spent', 'effort-void'], ['nerve', m('nerve')], ['coin', m('coin')]]],
  ['what is done to a fighter', [['hex', m('hex')], ['bleed', m('bleed')], ['fear', m('fear')], ['skull', m('doom')], ['weak', m('weakened')], ['armour', m('armour')], ['counter', m('counter')], ['wound', m('wound')], ['hourglass', m('windup')], ['spoil', m('spoil')], ['flag', 'banner']]],
  ['the kinds of card', [['fight', m('attack')], ['trick', m('trick')], ['companion', m('companion')], ['burden', m('burden')], ['card', 'card']]],
  ['the schools', S.SCHOOLS.map(x => ['s-' + x.key, x.pick])],
  ['the attributes', S.ATTRIBUTES],
  ['the gear slots (the off hand is guard)', S.SLOTS.filter(x => x[0] !== 'guard')],
  ['the table and the road', S.UTILITY],
];
const part = p => typeof p === 'string' ? `'${p}'` : `['${p.d}', ${p.w}]`, seen = {};
const table = GROUPS.map(([title, list]) => `  // ${title}\n` + list.map(([name, id]) => { if (!S.SYMBOLS[id]) throw new Error('no drawing ' + id); if (seen[name]) throw new Error('twice: ' + name); seen[name] = 1; const key = /^\w+$/.test(name) ? name : `'${name}'`; return `  ${key}: F(${S.SYMBOLS[id].paths.map(part).join(', ')}),`; }).join('\n')).join('\n');
const A = '// >>> drawn in drafts/symbols/symbols.js, written here by drafts/symbols/to-kit.js', B = '// <<<';
// the map draws on a canvas and stands without the kit in dev-map.html: it holds its own copy of the drawings it shares, written here as well
const MAP = path.join(__dirname, '../../play/game/ui/map-view.js'), SAME = { flag: 'u-pennon', fight: m('attack'), elite: m('doom'), healer: m('health'), trader: 'u-shop', cache: 'u-find', tick: 'u-tick', days: m('windup') };
const same = 'const SAME = {\n' + Object.entries(SAME).map(([k, id]) => { const p = [].concat(S.SYMBOLS[id].paths); if (p.some(x => typeof x !== 'string')) throw new Error('the map fills only: ' + id); return `  ${k}: ${`[${p.map(d => `'${d}'`).join(', ')}]`}`; }).join(',\n') + ' };\n';
const FILES = [[KIT, '\nconst ICONS = {\n' + table + '\n};\n'], [MAP, '\n' + same]], check = process.argv.includes('--check'); let differs = 0;
for (const [file, text] of FILES) { const src = fs.readFileSync(file, 'utf8'), i = src.indexOf(A), j = src.indexOf(B, i), name = path.basename(file); if (i < 0 || j < 0) { console.error('The two marks are not in ' + name); process.exit(1); }
  const next = src.slice(0, i) + A + text + src.slice(j); if (next !== src) differs++; if (!check && next !== src) fs.writeFileSync(file, next); console.log(`${name}: ${next === src ? 'holds these drawings' : check ? 'differs from symbols.js' : 'written'}`); }
if (!check) console.log(Object.keys(seen).length + ' symbols in the kit.'); process.exit(check && differs ? 1 : 0);
