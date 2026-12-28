// Checks events.js and writes events.md from it, so the readable list and the data cannot drift apart.
// Run: node design/world/make-events.js
// It refuses to write if the data fails a check: a repeated id, a flavour line over 14 words, a number in a hint,
// a tag outside the shared vocabulary, a requirement in an unknown key, a Term or a mark named in the text that does not exist.
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./events.js');
let W = null, PICS = null;
try { W = require('../../play/road/world.js'); } catch (e) { /* the catalogue stands without the game */ }
try { PICS = new Set(require('../../art/manifest.json').pictures.map(p => p.id)); } catch (e) { /* and without the pictures */ }

const entries = E.ENTRIES, chains = E.CHAINS, links = chains.flatMap(c => c.links);
const of = g => entries.filter(e => e.group === g);
const TIER_COLOUR = E.TIER_NOTES.map(t => t.colour);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const cell = s => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
const words = s => String(s).trim().split(/\s+/).length;
const famName = f => f === 'any' ? 'Any place' : E.FAMILIES[f];
const stepName = { gate: 'gate', door: 'door', service: 'service', unknown: '“?”', fight: 'fight step', wayout: 'way out', road: 'road' };

// ---------------------------------------------------------------------------------------------------------------------
// names for what an option needs
// ---------------------------------------------------------------------------------------------------------------------
const TRAIT_NAME = { oathbound: 'Oathbound', forhire: 'For Hire', sight: 'The Sight', marked: 'Branded', touched: 'Barrow-touched', scarred: 'Scarred', pactbound: 'Pact-bound', landed: 'Landed' };
const HERO_NAME = { sworn: 'The Sworn', sellsword: 'The Sellsword', crone: 'The Crone' };
const CARD_NAME = { oath: 'an Oath', bones: 'Knucklebones', pact: 'a Pact' };
const SLOT_NAME = { hand: 'hand', off: 'off-hand', body: 'body', feet: 'feet', charm: 'charm', pack: 'pack' };
const DID = { broke: 'you broke an enemy here without killing', slew: 'you killed here', yielded: 'you yielded here', wounded: 'you took a Wound here', bought: 'you bought a fight off here' };
const short = s => String(s).split(' (')[0];
const thing = id => E.THINGS[id] ? short(E.THINGS[id]) : (W && W.ITEMS[id] ? W.ITEMS[id].name : id);
const follower = id => id === 'any' ? 'any follower' : short(E.FOLLOWERS[id] || id);
const trait = id => E.TRAITS[id] ? E.TRAITS[id].name : (TRAIT_NAME[id] || id);
const markName = id => id === 'any' ? 'any mark' : 'the mark ' + E.MARKS[id].split(':')[0];
function need(n) {
  if (!n) return '';
  const out = [];
  for (const k of Object.keys(n)) { const v = n[k];
    if (k === 'attr') out.push(`${cap(v[0])} ${v[1]} or more`);
    else if (k === 'attrMax') out.push(`${cap(v[0])} ${v[1]} or less`);
    else if (k === 'slot') out.push(`something in the ${SLOT_NAME[v]} slot`);
    else if (k === 'slotEmpty') out.push(`an empty ${SLOT_NAME[v]} slot`);
    else if (k === 'item') out.push(thing(v));
    else if (k === 'itemTier') out.push(`gear that is ${E.TIERS[v]} or better`);
    else if (k === 'follower') out.push(follower(v));
    else if (k === 'followers') out.push(`${v} followers or more`);
    else if (k === 'alone') out.push('no follower');
    else if (k === 'room') out.push('room for a follower');
    else if (k === 'trait') out.push(trait(v));
    else if (k === 'hero') out.push(HERO_NAME[v] || v);
    else if (k === 'burden') out.push(v === 'any' ? 'any burden' : `a ${cap(v)}`);
    else if (k === 'burdens') out.push(`${v[1]} ${cap(v[0])}s or more`);
    else if (k === 'clean') out.push('no burden in the deck');
    else if (k === 'coin') out.push(`${v} coin or more`);
    else if (k === 'coinMax') out.push(`${v} coin or less`);
    else if (k === 'nerve') out.push(`${v} Nerve`);
    else if (k === 'hurt') out.push('Health at half or less');
    else if (k === 'whole') out.push('Health full');
    else if (k === 'salve') out.push(`${v} salve`);
    else if (k === 'name') out.push(`Name ${v} or more`);
    else if (k === 'nameMax') out.push(`Name ${v} or less`);
    else if (k === 'card') out.push(`${CARD_NAME[v] || v} in the deck`);
    else if (k === 'cardType') out.push(`${v[1]} ${v[0]} card${v[1] > 1 ? 's' : ''} or more`);
    else if (k === 'deckMin') out.push(`a deck of ${v} or more`);
    else if (k === 'deckMax') out.push(`a deck of ${v} or fewer`);
    else if (k === 'ambition') out.push(v === 'any' ? 'an ambition' : `the ambition ${v}`);
    else if (k === 'law') out.push(`law of the place: ${v}`);
    else if (k === 'did') out.push(DID[v]);
    else if (k === 'mark') out.push(markName(v));
    else if (k === 'any') out.push(v.map(need).join(' or '));
  }
  return out.join(', ');
}

// ---------------------------------------------------------------------------------------------------------------------
// checks
// ---------------------------------------------------------------------------------------------------------------------
const errs = [];
const err = (id, m) => errs.push(`${id}: ${m}`);
const FAM = new Set(Object.keys(E.FAMILIES).concat('any')), STEP = new Set(Object.keys(E.STEPS)), HOOK = new Set(E.HOOKS.map(h => h.id));
const ATTR = new Set(['might', 'finesse', 'wits', 'will', 'presence']), SLOT = new Set(Object.keys(SLOT_NAME));
const termNames = of('term').map(t => t.name), markNames = Object.values(E.MARKS).map(s => s.split(':')[0]);
const ids = new Set();
const strings = (o, out) => { if (typeof o === 'string') out.push(o); else if (Array.isArray(o)) o.forEach(x => strings(x, out)); else if (o && typeof o === 'object') Object.values(o).forEach(x => strings(x, out)); return out; };
function checkNeed(id, n) {
  if (!n) return;
  for (const k of Object.keys(n)) { const v = n[k];
    if (!(k in E.NEEDS)) { err(id, `requirement in an unknown key: ${k}`); continue; }
    if ((k === 'attr' || k === 'attrMax') && !ATTR.has(v[0])) err(id, `no such attribute: ${v[0]}`);
    if ((k === 'slot' || k === 'slotEmpty') && !SLOT.has(v)) err(id, `no such slot: ${v}`);
    if (k === 'item' && !(v in E.THINGS) && !(W && v in W.ITEMS)) err(id, `no such thing: ${v}`);
    if (k === 'follower' && v !== 'any' && !(v in E.FOLLOWERS)) err(id, `no such follower: ${v}`);
    if (k === 'trait' && !(v in E.TRAITS) && !(v in TRAIT_NAME)) err(id, `no such trait: ${v}`);
    if (k === 'hero' && !(v in HERO_NAME)) err(id, `no such beginning: ${v}`);
    if (k === 'burden' && !['wound', 'debt', 'dread', 'any'].includes(v)) err(id, `no such burden: ${v}`);
    if (k === 'mark' && v !== 'any' && !(v in E.MARKS)) err(id, `no such mark: ${v}`);
    if (k === 'did' && !(v in DID)) err(id, `no such deed: ${v}`);
    if (k === 'any') v.forEach(x => checkNeed(id, x));
  }
}
function check(e, kind) {
  if (ids.has(e.id)) err(e.id, 'id used twice'); ids.add(e.id);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) err(e.id, 'id is not kebab-case');
  if (kind !== 'link') {
    if (!e.name) err(e.id, 'no name');
    if (!e.line) err(e.id, 'no flavour line'); else if (words(e.line) > 14) err(e.id, `flavour line has ${words(e.line)} words`);
    if (!e.hint) err(e.id, 'no hint'); else if (/\d/.test(e.hint)) err(e.id, 'a number in the hint');
    if (!Array.isArray(e.fits) || !e.fits.length) err(e.id, 'no families');
    if (![0, 1, 2, 3, 4].includes(e.tier)) err(e.id, `no such tier: ${e.tier}`);
    if (!E.DEPTHS.includes(e.depth)) err(e.id, `no such depth: ${e.depth}`);
  }
  (e.fits || []).forEach(f => { if (!FAM.has(f)) err(e.id, `no such family: ${f}`); });
  if (kind !== 'chain') { if (!e.step || !e.step.length) err(e.id, 'no step'); else e.step.forEach(s => { if (!STEP.has(s)) err(e.id, `no such step: ${s}`); }); }
  if (PICS) for (const k of ['who', 'art']) if (e[k] && !PICS.has(e[k])) err(e.id, `no such picture: ${e[k]}`);
  if (e.how && !(e.how in E.HOW)) err(e.id, `no such resolution kind: ${e.how}`);
  if (e.sk && !(e.sk in E.SKELETONS)) err(e.id, `no such skeleton: ${e.sk}`);
  if (e.up && !(e.up in E.UPGRADES)) err(e.id, `no such way to upgrade: ${e.up}`);
  (e.reads || []).forEach(r => { if (!HOOK.has(r)) err(e.id, `reads something that is not a hook: ${r}`); });
  checkNeed(e.id, e.needs);
  (e.options || []).forEach(o => { checkNeed(e.id, o.needs); if (!o.label || !o.out) err(e.id, 'an option without a label or an outcome'); });
  (e.ways || []).forEach(o => { checkNeed(e.id, o.needs); if (!(o.cost in E.COSTS)) err(e.id, `no such kind of cost: ${o.cost}`); });
  for (const s of strings(e, [])) {
    if (s.includes('\'')) err(e.id, 'a straight apostrophe in the text');
    let m; const reT = /\bTerm ((?:[A-Z][\w’]*)(?: (?:of\b|the\b|to\b|by\b|a\b|in\b|on\b|for\b|[A-Z][\w’]*))*)/g;
    while ((m = reT.exec(s))) if (!termNames.some(t => m[1] === t || m[1].startsWith(t))) err(e.id, `names a Term that is not in the catalogue: ${m[1]}`);
    const reM = /the mark ((?:[A-Z][\w’-]*)(?: (?:of\b|the\b|to\b|at\b|a\b|on\b|[A-Z][\w’-]*))*)/g;
    while ((m = reM.exec(s))) if (!markNames.some(t => m[1] === t || m[1].startsWith(t))) err(e.id, `names a mark that is not in the catalogue: ${m[1]}`);
  }
}
for (const e of entries) {
  check(e, 'entry');
  if (e.group === 'door' && !e.out && !e.options) err(e.id, 'a door with no outcome');
  if (e.group === 'door' && !e.hidden) err(e.id, 'a door with nothing hidden');
  if (e.group === 'unknown') { const n = (e.options || []).length; if (n < 2 || n > 4) err(e.id, `${n} options behind a “?”`); if (!e.text) err(e.id, 'no situation'); }
  if (e.group === 'obstacle') { const k = (e.ways || []).map(w => w.cost); if (k.length < 2) err(e.id, 'fewer than two ways past'); if (new Set(k).size !== k.length) err(e.id, `two ways past cost the same kind of thing: ${k.join(', ')}`); }
  if (e.group === 'challenge') for (const f of ['setup', 'turns', 'twist', 'win', 'lose']) if (!e[f]) err(e.id, `a challenge with no ${f}`);
  if (e.group === 'term') for (const f of ['rule', 'shows', 'pays']) if (!e[f]) err(e.id, `a Term with no ${f}`);
  if (e.group === 'parting') { if ((e.options || []).length < 2) err(e.id, 'a parting with fewer than two options'); if (!e.counts) err(e.id, 'a parting that counts nothing'); }
}
const entryIds = new Set(entries.map(e => e.id));
for (const c of chains) {
  check(c, 'chain');
  if (c.links.length < 2 || c.links.length > 4) err(c.id, `${c.links.length} links`);
  for (const l of c.links) { check(l, 'link'); if (!l.when) err(l.id, 'a link with no trigger'); if (l.see && !entryIds.has(l.see)) err(l.id, `points at an entry that is not there: ${l.see}`);
    if (!l.see && !l.options.length) err(l.id, 'a link with nothing in it'); [].concat(l.sets || []).forEach(m => { if (!(m in E.MARKS)) err(l.id, `sets a mark that is not in the catalogue: ${m}`); }); }
}
const sheetOpt = e => !!e.needs || (e.options || []).some(o => o.needs && Object.keys(o.needs).some(k => k !== 'foul'));
const unk = of('unknown'), unkSheet = unk.filter(sheetOpt).length;
if (unkSheet * 2 < unk.length) errs.push(`only ${unkSheet} of ${unk.length} events behind a “?” have an option opened by the sheet`);
if (errs.length) { console.error(`events.js fails ${errs.length} check${errs.length > 1 ? 's' : ''}; events.md was not written.`); errs.forEach(x => console.error('  ' + x)); process.exit(1); }

// ---------------------------------------------------------------------------------------------------------------------
// counts
// ---------------------------------------------------------------------------------------------------------------------
const all = entries.concat(chains);
const groupList = g => g === 'chain' ? chains : of(g);
const skCount = {}, skEg = {};
for (const e of entries) { skCount[e.sk] = (skCount[e.sk] || 0) + 1; if (!skEg[e.sk] || (e.best && !skEg[e.sk].best)) skEg[e.sk] = e; }
for (const c of chains) for (const l of c.links.slice(1)) if (!l.see) { skCount.return = (skCount.return || 0) + 1; if (!skEg.return) skEg.return = { name: `${c.name}: ${l.name}` }; }
const everyNeed = [];
const pushNeed = n => { if (!n) return; for (const k of Object.keys(n)) { if (k === 'any') n.any.forEach(pushNeed); else everyNeed.push(k); } };
for (const e of entries.concat(links)) { pushNeed(e.needs); (e.options || []).forEach(o => pushNeed(o.needs)); (e.ways || []).forEach(o => pushNeed(o.needs)); }
const needCount = k => everyNeed.filter(x => x === k).length;
const hookCount = h => {
  if (h.id === 'odds') return entries.filter(e => e.how === 'check' || e.how === 'wager' || (e.ways || []).some(w => w.cost === 'luck') || (e.reads || []).includes('odds')).length;
  if (h.key) return [].concat(h.key).reduce((a, k) => a + needCount(k), 0);
  return entries.concat(chains).filter(e => (e.reads || []).includes(h.reads)).length;
};

// ---------------------------------------------------------------------------------------------------------------------
// the page
// ---------------------------------------------------------------------------------------------------------------------
const out = [];
const P = (...a) => out.push(...a);
const tierOf = e => `${E.TIERS[e.tier]}`;
const star = e => e.best ? '★ ' : '';
const tags = e => {
  const t = [tierOf(e)];
  if (e.how && e.group !== 'term') t.push(E.HOW[e.how].name);
  t.push((e.fits || []).map(famName).join(', '));
  if (e.step) t.push('at: ' + e.step.map(s => stepName[s]).join(', '));
  if (e.depth && e.depth !== 'any') t.push(e.depth);
  if (e.where) t.push(e.where.replace(/\.$/, ''));
  const pic = [e.who, e.art].filter(Boolean); if (pic.length) t.push('picture: ' + pic.join(', '));
  return t.join(' · ');
};
// a requirement, as it is shown beside an option: what is needed, and whether the act is foul
const needs = n => { if (!n) return ''; const t = need(n); return ` — *${[t ? 'needs ' + t : '', n.foul ? 'foul' : ''].filter(Boolean).join('; ')}*`; };
const opt = o => `- **${o.label}**${o.pay ? ` (${o.pay})` : ''}${needs(o.needs)}: ${o.out}`;
function head(e, level) {
  P(`${'#'.repeat(level)} ${star(e)}${e.name}`, '');
  P(`*${e.line}*`, '');
  P(`\`${e.id}\` · ${tags(e)}`, '');
  if (e.needs && need(e.needs)) P(`**Comes only with:** ${need(e.needs)}.`, '');
  if (e.needs && e.needs.foul) P('**Foul:** the whole of it. Closed to the Oathbound.', '');
  P(`**Shown before choosing:** ${e.hint}`, '');
}

P('# Events', '');
P(`Everything that can happen at a step that is not a plain fight: ${entries.length} entries and ${chains.length} chains of ${links.length} links. Written from \`events.js\` by \`make-events.js\`: change the data, not this file.`, '');
P('The page has three parts. **The process** says how to write a new entry that fits. **How to read the entries** defines every word the rules lean on. **The entries** are the catalogue itself. Nothing here has been played, and the last section says what is in doubt.', '');

P('## Counts', '');
P(`| | ${E.TIERS.join(' | ')} | All | ★ |`, `|---|${E.TIERS.map(() => '---').join('|')}|---|---|`);
for (const g of Object.keys(E.GROUPS)) { const L = groupList(g); P(`| ${E.GROUPS[g]} | ${E.TIERS.map((t, i) => L.filter(e => e.tier === i).length || '').join(' | ')} | ${L.length} | ${L.filter(e => e.best).length || ''} |`); }
P(`| All | ${E.TIERS.map((t, i) => all.filter(e => e.tier === i).length).join(' | ')} | ${all.length} | ${all.filter(e => e.best).length} |`, '');
P(`| Place family | ${Object.keys(E.GROUPS).filter(g => g !== 'chain').map(g => E.GROUPS[g]).join(' | ')} | Chains |`, `|---|${Object.keys(E.GROUPS).map(() => '---').join('|')}|`);
for (const f of Object.keys(E.FAMILIES).concat('any')) P(`| ${famName(f)} | ${Object.keys(E.GROUPS).filter(g => g !== 'chain').map(g => of(g).filter(e => e.fits.includes(f)).length || '').join(' | ')} | ${chains.filter(c => c.fits.includes(f)).length || ''} |`);
P('', 'An entry that fits several families is counted under each. “Any place” entries are about the character, not the place.', '');
P(`Of the ${unk.length} events behind a “?”, ${unkSheet} have at least one option that is only there because of what the character carries. ${entries.filter(e => e.up).length + chains.filter(c => c.up).length} entries can end in an upgraded card, by ${Object.keys(E.UPGRADES).length} different roads.`, '');

// ---- part one
P('# Part one: the process', '');
P('How to write an entry that belongs here. Everything in the catalogue was written this way, and the counts beside the skeletons and the hooks are counted from the data, so they show what is thin.', '');
P('## What an event is for', '', 'Every entry should do at least one of three jobs. An entry that does none is flavour, and should be a line of text on the map.', '');
E.JOBS.forEach((j, i) => P(`${i + 1}. ${j}`)); P('');
P('## The recipe', '');
E.RECIPE.forEach((r, i) => P(`${i + 1}. **${r[0]}** ${r[1]}`)); P('');
P('## Ten tests before an entry is kept', '');
E.TESTS.forEach((t, i) => P(`${i + 1}. ${t}`)); P('');
P('## Skeletons', '', `An entry is a skeleton with a place’s skin on it. There are ${Object.keys(E.SKELETONS).length} here. Pick the skeleton before the noun; if two entries share a skeleton, a family, and a price, one of them is spare. The count says how often each was used in this catalogue.`, '');
P('| Skeleton | Shape | Used | For example |', '|---|---|---|---|');
for (const k of Object.keys(E.SKELETONS)) P(`| **${cell(E.SKELETONS[k][0])}** | ${cell(E.SKELETONS[k][1])} | ${skCount[k] || 0} | ${skEg[k] ? cell(skEg[k].name) : ''} |`);
P('');
P('## Ways the character sheet opens or changes an option', '', `${E.HOOKS.length} of them. A requirement is written as data in \`needs\`, under the key shown, so that a page can grey an option out and say why. A hook with no key changes a price or an outcome and is tagged in \`reads\`. The count is the number of options, ways, and entries that use it.`, '');
P('| | Part of the sheet | How it opens or changes an option | For example | Written as | Used |', '|---|---|---|---|---|---|');
E.HOOKS.forEach((h, i) => P(`| ${i + 1} | ${h.part} | ${cell(h.how)} | ${cell(h.eg)} | \`${h.key ? 'needs.' + [].concat(h.key).join(', needs.') : 'reads: ' + h.reads}\` | ${hookCount(h)} |`));
P('');
P('## Twists', '', 'One per entry is enough. Two is a puzzle; none is a shop.', '');
E.TWISTS.forEach(t => P(`- **${t[0]}.** ${t[1]}`)); P('');
P('## The price list', '', 'What things are worth to each other, so that an entry can be priced by comparison. These are guesses reasoned from the last playable, and the first thing a playtest should correct.', '');
P('| Thing | Worth about | Why |', '|---|---|---|');
E.PRICES.forEach(p => P(`| ${cell(p[0])} | ${cell(p[1])} | ${cell(p[2])} |`)); P('');
P('## What an entry can pay in', '');
E.GAINS.forEach(g => P(`- ${g}`)); P('');
P('## Seeds by family', '', 'Who is there, what they are short of, what they pay in, and the turn a place of that family gives to an ordinary skeleton.', '');
P('| Family | Who is there | Short of | Pays in | The turn |', '|---|---|---|---|---|');
for (const f of Object.keys(E.SEEDS)) { const s = E.SEEDS[f]; P(`| **${famName(f)}** | ${cell(s.who)} | ${cell(s.short)} | ${cell(s.pays)} | ${cell(s.turns)} |`); }
P('');
P('## Mistakes', '');
E.MISTAKES.forEach(m => P(`- **${m[0]}.** ${m[1]}`)); P('');
P(`## ${E.EXAMPLE.title}`, '');
E.EXAMPLE.steps.forEach((s, i) => P(`${i + 1}. ${s}`)); P('');
P('## How a place draws from this file', '');
E.PLACING.forEach(p => P(`- ${p}`)); P('');

// ---- part two
P('# Part two: how to read the entries', '');
P('- **The line in italics** is flavour. **Shown before choosing** is all the player sees of gains and risks until they commit: kinds, never numbers. **Prices are always shown in full.** **Hidden** is what a door keeps back until you are inside.');
P('- **★** marks the ' + all.filter(e => e.best).length + ' entries to build first. They are picked for the decision they make.');
P('- **Needs** on an option means it is only there for a character who has it. **Comes only with** on an entry means the whole event only turns up for such a character.');
P('- **Foul** is the combat catalogue’s word: closed to the Oathbound, and it breaks Oaths for anybody who holds them.');
P('- Numbers are set against the last playable: Health 20 to 40, Nerve 2 to 5, a fight pays 10 to 30 coin, gear costs 7 to 44, a hand of 5 and 3 Effort a round.', '');
P('## How a thing that is not a fight is settled', '');
P('| Kind | Rule | Entries |', '|---|---|---|');
for (const k of Object.keys(E.HOW)) { const h = E.HOW[k]; P(`| **${h.name}**${h.isNew ? ' (new here)' : ''} | ${cell(h.rule)}${h.why ? ` *Why a new kind:* ${cell(h.why)}` : ''} | ${entries.filter(e => e.how === k).length} |`); }
P('');
P('## Words', '');
P('| Word | Rule | Standing |', '|---|---|---|');
const STATUS = { new: 'new in this catalogue', planned: 'planned; defined by the cards', catalogue: 'from the combat catalogue', game: 'in the last playable', other: 'owned by the catalogue of places' };
for (const k of Object.keys(E.WORDS)) { const w = E.WORDS[k]; P(`| **${w.name}** | ${cell(w.rule)} | ${STATUS[w.status] || w.status} |`); }
P('');
P('## Rarity', '');
P('| Tier | Colour | How often | What it is for | Here |', '|---|---|---|---|---|');
E.TIER_NOTES.forEach(t => P(`| **${t.name}** | ${t.colour} | ${t.share} | ${cell(t.text)} | ${all.filter(e => e.tier === t.tier).length} |`));
P('', 'Burdens have no rarity. The tier of an entry is how often it should be offered, not how strong it is: a Common door should still be worth taking.', '');
P('## What an option may need', '');
P('| Key | Meaning | Used |', '|---|---|---|');
for (const k of Object.keys(E.NEEDS)) P(`| \`${k}\` | ${cell(E.NEEDS[k])} | ${needCount(k) || ''} |`);
P('');
P('## The kinds of cost a way past an obstacle can carry', '', Object.keys(E.COSTS).map(k => `\`${k}\` ${E.COSTS[k].toLowerCase()}`).join(' · ') + '.', '');
P('## The roads to an upgraded card', '');
for (const k of Object.keys(E.UPGRADES)) { const L = all.filter(e => e.up === k); P(`- **${cap(k)}.** ${E.UPGRADES[k]} ${L.length ? `(${L.map(e => e.name).join('; ')})` : ''}`); }
P('');
P('## Things, followers, traits, and marks named here', '');
P('**Things:** ' + Object.values(E.THINGS).join('; ') + '.', '');
P('**Followers:** ' + Object.values(E.FOLLOWERS).join('; ') + '.', '');
P('**Traits given by entries here:**', '');
for (const k of Object.keys(E.TRAITS)) P(`- **${E.TRAITS[k].name}.** ${E.TRAITS[k].text}`);
P('', '**Marks:**', '');
for (const k of Object.keys(E.MARKS)) { const [n, ...r] = E.MARKS[k].split(':'); P(`- **${n}.**${r.join(':')}`); }
P('');
P('## The ones to build first', '');
P('| Entry | Group | Tier | Shown before choosing |', '|---|---|---|---|');
for (const e of all.filter(e => e.best)) P(`| **${cell(e.name)}** | ${E.GROUPS[e.group || 'chain']} | ${tierOf(e)} | ${cell(e.hint)} |`);
P('');

// ---- part three
P('# Part three: the entries', '');
const INTRO = {
  door: 'Options that stand as one of three doors at a place to go. A door is taken once, and the other two close.',
  unknown: 'Events behind a “?”. A situation, then two to four options. Where an option says *needs*, it is only there for a character who has it.',
  obstacle: 'Things in the way, on the road between places or inside one. No two ways past one obstacle cost the same kind of thing, and one way is always open to an empty purse.',
  challenge: 'Tests with something to play well. None is a fight in other words, and none is one click and one roll. Each uses a resolution kind and bends it once; the twist says how.',
  term: 'Conditions laid over a fight step. A Term is not an enemy: any enemy that fits can carry it. Each is shown on the map before the player commits.',
  parting: 'What closes a stay, after the fight at the way out is won and before the three roads. Its kind is hinted on the way-out step from the start, so a stay can be played towards it.',
  chain: 'Something that leaves a mark and comes back in a later place. A link waits until a place that fits is entered; a chain never forces a road.',
};
for (const g of ['door', 'unknown', 'obstacle', 'challenge', 'term', 'parting']) {
  const L = of(g);
  P(`## ${E.GROUPS[g]} (${L.length})`, '', INTRO[g], '');
  for (const e of L) {
    head(e, 3);
    if (g === 'door') { if (e.ask) P(`**Asked:** ${e.ask}`, ''); if (e.out) P(`**What happens:** ${e.out}`, ''); if (e.options) P(...e.options.map(opt), ''); P(`**Hidden until inside:** ${e.hidden}`, ''); }
    if (g === 'unknown') { P(e.text, ''); P(...e.options.map(opt), ''); }
    if (g === 'obstacle') { if (e.text) P(e.text, ''); P(...e.ways.map(w => `- **${w.label}** — ${E.COSTS[w.cost].toLowerCase()}${w.pay ? ` (${w.pay})` : ''}${needs(w.needs)}: ${w.out}`), ''); }
    if (g === 'challenge') { P(`**On the table:** ${e.setup}`, '', `**The decision, turn by turn:** ${e.turns}`, '', `**Its own twist:** ${e.twist}`, '', `**Won:** ${e.win}`, '', `**Lost:** ${e.lose}`, ''); if (e.sheet) P('**What you carry:**', '', ...e.sheet.map(s => `- ${s}`), ''); }
    if (g === 'term') { P(`**Rule:** ${e.rule}`, '', `**On the map:** ${e.shows}`, '', `**Pays:** ${e.pays}`, ''); if (e.sheet) P('**What you carry:**', '', ...e.sheet.map(s => `- ${s}`), ''); }
    if (g === 'parting') { P(`**Counts:** ${e.counts}`, '', e.text, '', ...e.options.map(opt), ''); }
  }
}
P(`## ${E.GROUPS.chain} (${chains.length})`, '', INTRO.chain, '');
for (const c of chains) {
  head(c, 3);
  c.links.forEach((l, i) => {
    P(`**${i + 1}. ${l.name}** \`${l.id}\` · at: ${l.step.map(s => stepName[s]).join(', ')}${l.fits ? ' · ' + l.fits.map(famName).join(', ') : ''}${l.ends ? ' · ends the chain' : ''}`, '');
    P(`*Comes when:* ${l.when}`, '');
    P(l.text + (l.see ? ` (This link is the entry \`${l.see}\`.)` : ''), '');
    if (l.options.length) P(...l.options.map(opt), '');
  });
}

// ---- notes
P('# The second pass', '');
E.NOTES.secondPass.forEach(n => P(`- ${n}`)); P('');
P('# Doubts', '');
E.NOTES.doubts.forEach((n, i) => P(`${i + 1}. ${n}`)); P('');

fs.writeFileSync(path.join(__dirname, 'events.md'), out.join('\n'));
const by = Object.keys(E.GROUPS).map(g => `${groupList(g).length} ${E.GROUPS[g].toLowerCase()}`).join(', ');
console.log(`events.md written: ${by}. Tiers: ${E.TIERS.map((t, i) => `${all.filter(e => e.tier === i).length} ${t}`).join(', ')}. ${all.filter(e => e.best).length} marked best. Ids unique: ${ids.size}.`);
