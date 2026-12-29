// Gravitas — holds every text written in lines against the text it stands for.   node drafts/symbols/convert/check.js
// Faults (exit 1): a text no rule covers; an amount that is lost, added or has the wrong direction; a word that carries meaning is gone; two
// different texts that become the same lines; a bold word that is neither a keyword nor a card; a mark that is left over when it is drawn.
'use strict';
const path = require('path'), { convert, texts, HAND } = require('./convert.js'), P = f => path.join(__dirname, '../../../play/game', f);
const K = require(P('ui/kit.js')), Kit = K.Kit || global.Kit || K, CARDS = require(P('data/game.js')).DATA.cards; Kit.learn(require(P('data/glossary.js')).GLOSSARY);
let faults = 0; const bad = (t, why) => { faults++; console.log(`✗ ${t.kind} · ${t.where}: ${why}\n    ${t.text}\n    ${String(t.lines).replace(/\n/g, '\n    ')}`); };
const plain = l => l.replace(/\*\*|_|^> /gm, '').replace(/\[([+-]?)(\d+)!?\]/g, '$1$2');
const nums = s => (s.replace(/^A Dread/, '1 Dread').replace(/round 1 to|rounds 1 to 3/g, 'rounds').match(/\d+/g) || []).sort().join(' ');
// amounts with a direction, as the sentence says them
function said(t) { t = t.replace(/^A Dread/, 'Add 1 Dread'); const out = []; const add = (re, d) => { for (const m of t.matchAll(re)) out.push(d + m[1]); };
  add(/\b(?:gain|regain|gains) (\d+) (?:coin|Nerve|maximum|Will|Presence|Might)/gi, '+'); add(/\bheals? (?:the enemy )?(\d+) Health/gi, '+'); add(/\b(?:raises|rises)[a-zA-Z ]*? by (\d+)/gi, '+'); add(/\badds? (\d+) (?:Dread|Guilt|Debt|Wake)/gi, '+');
  add(/\b(?:start|begin) every round with (\d+) Guard/gi, '+'); add(/: (\d+) coin(?: more)?\b/g, '+'); add(/pays (\d+) (?:more )?coin/g, '+'); add(/\bheals (\d+) more Health/g, '+'); add(/\b(\d+) (?:more|higher)(?! (?:better|fight))\b/g, '+'); add(/apply (?:is )?(\d+) stronger/g, '+'); add(/is (\d+) stronger/g, '+'); add(/for (\d+) Nerve/g, '+'); add(/for (\d+) coin more/g, '+');
  add(/\blose(?:s)? (\d+) (?:Health|Nerve|maximum|Presence)/gi, '-'); add(/\bpay (\d+) coin/gi, '-'); add(/\bspend (\d+) Nerve/gi, '-'); add(/\b(?:falls|lowers)[a-zA-Z ]*? by (\d+)/gi, '-'); add(/\bremoves? (\d+) (?:Wound|Guilt|Dread|Debt)/gi, '-'); add(/\b(\d+) (?:less|lower)\b/g, '-'); add(/lose \d+ Health(?:, or only| and) (\d+) /gi, '-'); return out; }
const signed = l => [...l.matchAll(/\[([+-])(\d+)!?\]/g)].map(m => m[1] + m[2]);
// words that carry meaning, and what else may say the same in lines
const WORDS = { may: [/\bmay\b/, /can pay/], can: [/\b(can|may)\b/], cannot: [], every: [/every|each/i], each: [/each|every/i], until: [], unless: [/unless/i], without: [], instead: [], random: [], 'at once': [], half: [], 'no more than': [], 'up to': [], 'Uncommon': [], 'Rare': [], 'better': [], 'first round': [/first round/i],
  'for good': [], 'next round': [], 'next fight': [], 'set aside': [], 'attack card': [/attack\W* card/], 'curse card': [/curse\W* card/], 'Guard card': [], 'trick card': [], 'lord': [], 'mine': [], 'half Health': [], 'sooner': [], 'Charm slot': [], 'Pack slot': [], 'Worn slot': [], 'the rest of the run': [], 'Held': [], 'breaking point': [/breaking point/i],
  'choice': [/choice|you may|choose/i], 'choose': [/choose|choice/i], 'not': [/\b(not|cannot|no|unless)\b/i], 'when': [/\b(when|each time|after|until|if)\b/i], 'while': [/while/i], 'before': [/before/i], 'after': [/after/i], 'once in': [/once in/i], 'same': [], 'leaves': [], 'hidden': [], 'follower': [] };
// what the lines may leave out, and why: the two sentences "Choose ..." and "It is removed" become one, and so on
const T = texts().map(t => Object.assign(t, convert(t.kind, t.text))), seen = new Map();
for (const t of T) { if (!t.lines) { bad(t, 'no rule covers it: ' + t.at); continue; } const l = plain(t.lines), a = nums(t.text), b = nums(l);
  if (a !== b) bad(t, `the numbers differ: ${a} | ${b}`);
  const S = said(t.text), G = signed(t.lines); for (const g of G) { const i = S.indexOf(g); if (i < 0) bad(t, `“${g}” has no such change in the text (${S.join(' ')})`); else S.splice(i, 1); }
  for (const [w, re] of Object.entries(WORDS)) if (new RegExp('\\b' + w + '\\b', /^[A-Z]/.test(w) ? '' : 'i').test(t.text) && !(re.length ? re : [new RegExp(w, 'i')]).some(r => r.test(l))) bad(t, `“${w}” is gone`);
  if (/\.(\n|$)/.test(t.lines)) bad(t, 'a line ends with a full stop'); if (/, *(\n|$)/.test(t.lines)) bad(t, 'a line ends in the middle');
  for (const [, w] of t.lines.matchAll(/\*\*(.+?)\*\*/g)) if (!Kit.gloss(w) && !Object.values(CARDS).some(c => c.name === w)) bad(t, `“${w}” is neither a keyword nor a card`);
  const h = Kit.lines(t.lines, { tips: false }).replace(/<svg[\s\S]*?<\/svg>|<[^>]+>/g, ''); if (/\*\*|[\[\]_]|&gt;|>/.test(h)) bad(t, 'marks are left over: ' + h);
  const key = t.kind + '|' + t.lines, o = seen.get(key), same = s => s.toLowerCase().replace(/regain/g, 'gain').replace(/a chance of /g, '').replace(/ to your deck/g, ''); if (o && same(o) !== same(t.text)) bad(t, 'the same lines stand for another text: ' + o); seen.set(key, t.text); }
const used = new Set(T.map(t => t.kind + t.text)), stale = Object.entries(HAND).flatMap(([k, l]) => l.filter(([a]) => !used.has(k + a)).map(([a]) => k + ': ' + a)); if (stale.length && process.argv.includes('--unused')) console.log(`Written by hand for a text that is no longer in the data (${stale.length}):\n  ` + stale.join('\n  '));
if (!T.length) { console.log('Every text of the data is written in lines.'); process.exit(0); }
const lens = T.filter(t => t.lines).flatMap(t => plain(t.lines).split('\n').map(x => [x.length, t.kind + ' · ' + t.where])).sort((a, b) => b[0] - a[0]); console.log(`${T.length} texts, ${T.filter(t => t.lines).reduce((n, t) => n + t.lines.split('\n').length, 0)} lines; the longest line has ${lens.length ? lens[0][0] : 0} letters (${lens.length ? lens[0][1] : 'none'}).\n${faults} faults`); process.exit(faults ? 1 : 0);
