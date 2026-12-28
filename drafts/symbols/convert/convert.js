// Gravitas — writes the effect texts of the data in lines (step 2 of the symbols; the form: play/game/WORDING.md, "Effects in lines").
//   node drafts/symbols/convert/convert.js            what each kind would become: counts, and the texts no rule covers
//   node drafts/symbols/convert/convert.js --list [kind]      every text, before and after
//   node drafts/symbols/convert/convert.js --write    writes them into the data's sources (events.js, sheet.js, make-places.js, and build.js for the
//                                                     two texts that stand there). Then run make-places.js and build.js, then
//   node drafts/symbols/convert/convert.js --proof    holds the built data against the lines that were meant (want.json, written by --write; delete it after)
// A text is taken apart sentence by sentence: the table (RULES) knows the sentences that repeat, lines.js holds the texts written by hand.
// check.js proves that nothing was lost on the way.
// Applied to all 505 texts, on the state of commit 4586cfc. It is kept for a text that somebody writes in sentences later; a text in lines is left as
// it is. The lines written by hand (lines.js) stay as the record of what each stood for.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../../../play/game/data/');
const { HAND } = require('./lines.js');

const C = s => s[0].toUpperCase() + s.slice(1), ATTR = 'Might|Finesse|Wits|Will|Presence', BURD = 'Wound|Dread|Guilt|Debt|Doubt|Burden';
const up = w => /more|higher/.test(w), sg = (w, n) => `[${up(w) ? '+' : '-'}${n}]`, KIND = { attack: '**attack** card', Guard: '**Guard card**', curse: '**curse** card', trick: '**trick** card' };
const cardOf = s => s.replace(/\b(attack|Guard|curse|trick) card(s?)\b/, (m, k, p) => p ? (k === 'Guard' ? '**Guard cards**' : `**${k}** cards`) : KIND[k]);

// ---- standing facts: gear, traits, followers. A sentence → a line, or several. ----
const FACTS = [
  [/^Each of your attacks deals (\d+) (more|less) damage$/, (m, n, w) => `Damage of each of your **attacks** ${sg(w, n)}`],
  [/^Each of your cards that gives Guard gives (\d+) (more|less) Guard$/, (m, n, w) => `**Guard** from each of your cards that gives Guard ${sg(w, n)}`],
  [/^Adds (.+) to your deck$/, (m, c) => `Adds **${c}** to your deck`],
  [/^Your cards apply (\d+) more Hex, and the Weakened you apply is (\d+) stronger$/, (m, a, b) => `**Hex** your cards apply [+${a}]\n**Weakened** you apply [+${b}] stronger`],
  [/^Your maximum Health is (\d+) (higher|lower)$/, (m, n, w) => `**Maximum Health** ${sg(w, n)}`],
  [/^Your maximum Nerve is (\d+) (higher|lower)$/, (m, n, w) => `Maximum **Nerve** ${sg(w, n)}`],
  [/^You have (\d+) (more|less) Effort in the first round of every fight$/, (m, n, w) => `_First round of every fight:_ **Effort** ${sg(w, n)}`],
  [/^You start every round with (\d+) Guard$/, (m, n) => `**Guard** at the start of every round [+${n}]`],
  [/^The numbers on your Companion cards are (\d+) (higher|lower)$/, (m, n, w) => `Numbers on your **Companion** cards ${sg(w, n)}`],
  [/^You cannot take a Foul choice in an event or at a service$/, () => 'You cannot take a **Foul** choice in an event or at a service'],
  [/^Nothing removes this card$/, () => '> Nothing removes this card'],
];
// ---- one amount or act, with a small or a capital first letter: services and event outcomes ----
const ACTS = [
  [/^(?:gain )?(\d+) coin( more)?$/i, (m, n, x) => `**Coin** [+${n}]${x || ''}`],
  [/^pay (\d+) coin$/i, (m, n) => `**Coin** [-${n}]`],
  [/^spend (\d+) Nerve$/i, (m, n) => `**Nerve** [-${n}]`],
  [/^(?:gain|regain|you gain) (\d+) Nerve$/i, (m, n) => `**Nerve** [+${n}]`],
  [/^(?:you )?heal (\d+) Health$/i, (m, n) => `**Health** [+${n}]`],
  [/^lose (\d+) Health$/i, (m, n) => `**Health** [-${n}]`],
  [/^(gain|lose) (\d+) maximum Health$/i, (m, w, n) => `**Maximum Health** [${/gain/i.test(w) ? '+' : '-'}${n}]`],
  [/^your maximum Health (rises|falls) by (\d+)$/i, (m, w, n) => `**Maximum Health** [${w === 'rises' ? '+' : '-'}${n}]`],
  [/^your maximum Nerve rises by (\d+)$/i, (m, n) => `Maximum **Nerve** [+${n}]`],
  [/^gain (\d+) maximum Nerve$/i, (m, n) => `Maximum **Nerve** [+${n}]`],
  [new RegExp(`^(gain|lose) (\\d+) (${ATTR})$`, 'i'), (m, w, n, a) => `**${a}** [${/gain/i.test(w) ? '+' : '-'}${n}]`],
  [new RegExp(`^your (${ATTR}) rises by (\\d+)$`, 'i'), (m, a, n) => `**${a}** [+${n}]`],
  [new RegExp(`^remove (\\d+) (${BURD})(?: from your deck)?$`, 'i'), (m, n, b) => `**${b}** in your deck [-${n}!]`],
  [new RegExp(`^remove every (${BURD})(?: from your deck)?$`, 'i'), (m, b) => `Removes every **${b}** from your deck`],
  [/^remove every (Dread|Guilt) and (?:every )?(Dread|Guilt)$/i, (m, a, b) => `Removes every **${a}** and every **${b}** from your deck`],
  [/^remove every (Dread|Guilt) and 1 (Dread|Guilt)$/i, (m, a, b) => `Removes every **${a}** and 1 **${b}** from your deck`],
  [/^remove (\d+) Burden of your choice(?: from your deck)?$/i, (m, n) => `Removes ${n} **Burden** of your choice from your deck`],
  [/^remove (\d+) (cards?) of your choice$/i, (m, n, c) => `Removes ${n} ${c} of your choice`],
  [new RegExp(`^add (\\d+) (${BURD})(?: cards)?(?: to your deck)?$`, 'i'), (m, n, b) => `**${b}** in your deck [+${n}!]`],
  [/^upgrade (.+)$/i, (m, r) => `**Upgrade** ${cardOf(r)}`],
  [/^all your Nerve is restored$/i, () => '**Nerve** up to your maximum'],
  [/^(costs no) coin$/i, () => 'Costs no **coin**'],
  [/^choose (\d+ of \d+ .+)$/i, (m, r) => `Choose ${cardOf(r)}`],
  [/^no healing until you win a fight$/i, () => 'No healing until you win a fight'],
  [/^get (\d+) piece of gear$/i, (m, n) => `Get ${n} piece of gear`],
  [/^(a|the same) fight$/i, m => C(m)],
];
const act = s => { for (const [re, f] of ACTS) if (re.test(s)) return s.replace(re, f); return null; };
// "gain 4 coin and lose 3 Health", "remove every Dread, regain 1 Nerve": one line, its parts joined as they were
function acts(s) { const one = act(s); if (one) return one; const parts = s.split(/(, and |, | and )/), out = parts.map((p, i) => i % 2 ? p.replace(/^, $/, ', ') : act(p)); return parts.length > 1 && out.every(x => x != null) ? out.join('') : null; }
const low = l => l.replace(/^(Removes|Choose|Get|A|No) /, m => m.toLowerCase()).replace(/^\*\*Upgrade/, '**upgrade');

const SERVICES = [
  [/^Choose 1 card in your deck that is not a Burden$/, () => 'Removes 1 card of your choice from your deck for the rest of the run\n> Not a **Burden**'],
  [/^It is removed for the rest of the run$/, () => ''],
  [/^You are offered (\d+) (.+ cards)$/, (m, n, c) => `You may add 1 of ${n} ${cardOf(c)} to your deck`],
  [/^You may add 1 of them to your deck$/, () => ''],
  [/^(.+) joins you as a follower$/, (m, n) => `${n} joins you as a **follower**`],
  [/^The enemy in your next fight plays no card in round 1$/, () => '_Your next fight:_ the enemy plays no card in round 1'],
  [/^Choose 1 of your cards$/, () => '1 card of your choice is **Held** from now on'], [/^It is Held from now on$/, () => ''],
  [/^Choose 1 attribute$/, () => '1 attribute of your choice [+1]'], [/^It rises by 1$/, () => ''],
];
const EVENTS = [
  [/^Foul$/, () => '**Foul**'], [/^Oathbound only$/, () => 'Oathbound only'],
  [new RegExp(`^Needs (${ATTR}) (\\d+)$`), (m, a, n) => `Needs **${a}** [${n}]`],
  [new RegExp(`^Needs a (${BURD})$`), (m, b) => `Needs a **${b}**`],
  [/^Needs a curse card in your deck$/, () => 'Needs a **curse** card in your deck'],
  [/^Needs a follower$/, () => 'Needs a **follower**'], [/^Needs (.+) as a follower$/, (m, n) => `Needs ${n} as a **follower**`],
  [/^(?:A chance of )?(\d+) in 100: (.+)$/, (m, n, r) => { const a = acts(r); return a && `_${n} in 100:_ ${low(a)}`; }],
  [/^Otherwise: (.+)$/, (m, r) => { const a = acts(r); return a && `_Otherwise:_ ${low(a)}`; }],
  [new RegExp(`^Tests (${ATTR}) (\\d+)$`), (m, a, n) => `Tests **${a}** [${n}]`],
  [/^(Pass|Fail): (.+)$/, (m, w, r) => { const a = acts(r); return a && `> _${w}:_ ${low(a)}`; }],
  [/^If you win: (.+)$/, (m, r) => { const a = acts(r); return a && `> _If you win:_ ${low(a)}`; }],
  [/^Fight an enemy (\d+) (levels?) stronger$/, (m, n, l) => `Fight an enemy [${n}] ${l} stronger`],
  [/^Enemy attacks deal (\d+) more damage$/, (m, n) => `> Damage of each of the enemy’s **attacks** [+${n}!]`],
  [/^You start with (\d+) Guard$/, (m, n) => `> You start with [${n}] **Guard**`],
  [/^The enemy starts with (\d+) Guard$/, (m, n) => `> The enemy starts with [${n}] **Guard**`],
  [/^The enemy has (\d+) more Health$/, (m, n) => `> **Health** of the enemy [+${n}!]`],
  [/^(.+) joins you$/, (m, n) => `${n} joins you`],
  [/^The enemy in your next fight plays no card in round 1$/, () => '_Your next fight:_ the enemy plays no card in round 1'],
  [/^You cannot be healed until you have won your next fight$/, () => 'You cannot be healed until you have won your next fight'],
  [/^1 follower of your choice leaves for good$/, () => '1 **follower** of your choice leaves for good'],
  [/^(No fight|Nothing else happens|Nothing happens|No fight, and nothing else happens|Then choose .+|Then a fight|Then gain .+)$/, m => m],
];
const RULES = { gear: FACTS, traits: FACTS, followers: FACTS, later: [], services: SERVICES, events: EVENTS, laws: [], lawShort: [], twist: [], terms: [] };
const sentences = t => t.replace(/([.!?]["”’]?)\s+(?=[A-Z0-9“"])/g, '$1\u0000').split('\u0000');

// one text → { lines, by: 'hand' | 'table' }, or null with the sentence that no rule covers
function convert(kind, text) { const h = (HAND[kind] || []).find(([a]) => a === text); if (h) return { lines: h[1], by: 'hand' }; const R = RULES[kind], out = [];
  for (const s of sentences(text)) { const t = s.replace(/\.$/, ''); let l = null; for (const [re, f] of R) if (re.test(t)) { l = t.replace(re, f); if (l !== 'null' && l != null) break; l = null; }
    if (l == null && (kind === 'services' || kind === 'events')) { l = act(t); if (l == null) { const a = acts(t); l = a && a.split(/, and | and /).map(C).join('\n'); } }
    if (l == null) return { lines: null, by: 'none', at: s }; if (l) out.push(l); }
  return { lines: out.join('\n'), by: 'table' }; }

// every text of the data, by kind: [{ kind, where, text }]. `later` holds the lines that wait on a rule.
// The texts of the data that are still written in sentences. A text in lines has no full stop at its end, and is left as it is.
const inLines = t => !/[.!?\u2026][\u201d\u2019")]*$/.test(t);
function texts() { const G = require(path.join(ROOT, 'game.js')).DATA, T = [], add = (kind, where, text) => { if (typeof text === 'string' && text && !(inLines(text) && !process.argv.includes('--proof'))) T.push({ kind, where, text }); };
  for (const [k, list] of [['gear', G.gear], ['traits', G.traits], ['followers', G.followers]]) for (const [id, x] of Object.entries(list)) { add(k, id, x.text); add('later', k + ' ' + id, x.later); }
  for (const [id, s] of Object.entries(G.services)) (s.offers || []).forEach(o => add('services', `${id} · ${o.label}`, o.text));
  for (const e of Object.values(G.events)) (e.options || []).forEach(o => add('events', `${e.id} · ${o.label}`, o.hint));
  for (const [id, p] of Object.entries(G.places)) { add('laws', id, p.law); add('lawShort', id, p.lawShort); add('twist', id, p.twist); }
  for (const t of Object.values(G.terms)) add('terms', t.id, t.rule); return T; }

// the helpers in sheet.js that build an offer's text from its numbers: each written over whole
const HELPERS = [
  ['text: `Heal ${n} Health.`', 'text: `**Health** [+${n}]`'],
  ['text: `Remove 1 ${name} from your deck.`', 'text: `**${name}** in your deck [-1!]`'],
  ["text: type ? `Upgrade 1 ${type === 'guard' ? 'Guard' : type} card of your choice.` : 'Upgrade 1 card of your choice.'", "text: `**Upgrade** 1 ${type === 'guard' ? '**Guard card**' : type ? `**${type}** card` : 'card'} of your choice`"],
  ['text: `${name} joins you as a follower.`', 'text: `${name} joins you as a **follower**`'],
];
module.exports = { convert, texts, HAND, RULES, ACTS, sentences };
if (require.main === module) { const args = process.argv.slice(2);
  // after --write and a rebuild: every text of the data must be the lines meant for it
  if (args[0] === '--proof') { const want = JSON.parse(fs.readFileSync(path.join(__dirname, 'want.json'), 'utf8')); let bad = 0; for (const t of texts()) if (want[t.kind + ' · ' + t.where] !== t.text) { bad++; console.log(`✗ ${t.kind} · ${t.where}: ${t.text}`); } console.log(`${Object.keys(want).length} texts, ${bad} are not the lines meant for them`); process.exit(bad ? 1 : 0); }
  const T = texts().map(t => Object.assign(t, convert(t.kind, t.text))), kinds = [...new Set(T.map(t => t.kind))];
  if (!T.length) return console.log('Every text of the data is written in lines.');
  if (args[0] === '--list') { for (const t of T) if (!args[1] || t.kind === args[1]) console.log(`${t.kind} · ${t.where} (${t.by})\n  ${t.text}\n${t.lines == null ? '  NOT COVERED: ' + t.at : t.lines.split('\n').map(l => '    ' + l).join('\n')}\n`); }
  else for (const k of kinds) { const l = T.filter(t => t.kind === k), n = b => l.filter(t => t.by === b).length; console.log(`${k.padEnd(10)} ${String(l.length).padStart(4)} texts: ${n('table')} by the table, ${n('hand')} by hand${n('none') ? `, ${n('none')} NOT COVERED` : ''}`); if (args[0] !== '--write') for (const t of l) if (!t.lines) console.log(`    ${t.where}: ${t.text}\n      at: ${t.at}`); }
  // Each file is read, patched text by text and written back at once, so that what others changed in it meanwhile stays.
  if (args[0] === '--write') { const out = process.env.OUT || ROOT, want = {}, found = new Set(), esc = (s, q) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(new RegExp(q, 'g'), '\\' + q), KEY = { events: 'hint', laws: 'law', terms: 'rule', later: 'later', lawShort: 'lawShort', twist: 'twist' };
    for (const t of T) want[t.kind + ' · ' + t.where] = t.lines; fs.writeFileSync(path.join(__dirname, 'want.json'), JSON.stringify(want));
    for (const f of ['events.js', 'sheet.js', 'make-places.js', 'build.js']) { const src = fs.readFileSync(path.join(out, f), 'utf8'); let s = src, n = 0; const seen = new Set();
      for (const [a, b] of HELPERS) if (s.includes(a)) { s = s.replace(a, () => b); n++; found.add(a); }
      for (const t of T) { const key = KEY[t.kind] || 'text', id = key + t.text; if (!t.lines || t.lines === t.text || seen.has(id)) continue; seen.add(id);
        for (const q of ["'", '"', '`']) { const a = q + esc(t.text, q) + q, b = q + esc(t.lines, q) + q; let i = 0; while ((i = s.indexOf(a, i)) >= 0) { if (new RegExp(`\\b${key}['"]?\\s*:\\s*$`).test(s.slice(Math.max(0, i - 40), i))) { s = s.slice(0, i) + b + s.slice(i + a.length); n++; found.add(id); i += b.length; } else i += a.length; } } }
      if (s === src) continue; if (fs.readFileSync(path.join(out, f), 'utf8') !== src) { console.error(f + ' was changed while it was read: run this again.'); process.exit(1); } fs.writeFileSync(path.join(out, f), s); console.log(`${f}: ${n} texts written`); }
    for (const [a] of HELPERS) if (!found.has(a)) console.log('a helper is not there as expected: ' + a); console.log('Now make-places.js, build.js, and convert.js --proof.'); } }
