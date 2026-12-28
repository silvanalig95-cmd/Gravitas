// Checks rewards.js and quests.js, then writes rewards.md and quests.md from them.
// Run: node design/world/make-rewards.js        (add --check to validate without writing)
// The data files are the source of truth. Do not edit the markdown by hand.
'use strict';
const fs = require('fs');
const path = require('path');
const R = require('./rewards.js');
const Q = require('./quests.js');
const C = require('../combat/catalogue.js');
const F = require('../../play/road/fight.js');
const ART = JSON.parse(fs.readFileSync(path.join(__dirname, '../../art/manifest.json'), 'utf8'));

const errors = [], warnings = [];
const err = m => errors.push(m), warn = m => warnings.push(m);
const words = s => s.trim().split(/\s+/).length;
const count = (arr, f) => { const o = {}; arr.forEach(e => [].concat(f(e)).forEach(k => { o[k] = (o[k] || 0) + 1; })); return o; };
const TIER = R.TIERS.map(t => t.name);
const tierName = t => TIER[t] + ' (' + R.TIERS[t].colour + ')';
const byId = {}; R.REWARDS.forEach(e => { byId[e.id] = e; });
const questById = {}; Q.QUESTS.forEach(q => { questById[q.id] = q; });

// ---------------------------------------------------------------------------------------------------------------------
// checks
// ---------------------------------------------------------------------------------------------------------------------
const fams = new Set(R.FAMILIES.concat('any'));
const artItems = new Set(ART.pictures.filter(p => p.rank).map(p => p.id));
const artFigures = new Set(ART.pictures.filter(p => !p.rank).map(p => p.id));
const knownCardIds = new Set(Object.keys(C.CARDS).concat(Object.keys(F.CARDS)));
const knownCardNames = new Set(Object.values(C.CARDS).map(c => c.name).concat(Object.values(F.CARDS).map(c => c.name)));
const PRICE = { 0: [6, 9], 1: [14, 22], 2: [38, 44], 3: [70, 90] };
const seen = new Set(), seenCard = new Set(), seenName = new Set();

for (const e of R.REWARDS) {
  const at = e.kind + ' ' + e.id;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) err(at + ': id is not kebab-case');
  if (seen.has(e.id)) err(at + ': duplicate id'); seen.add(e.id);
  if (seenName.has(e.name)) err(at + ': duplicate name ' + e.name); seenName.add(e.name);
  if (!e.line || words(e.line) > 14) err(at + ': flavour line missing or over 14 words (' + (e.line ? words(e.line) : 0) + ')');
  if (!e.text) err(at + ': no rules text');
  if (!e.hint || /\d/.test(e.hint)) err(at + ': hint missing or has a number in it');
  if (!(e.tier >= 0 && e.tier <= 4)) err(at + ': bad tier');
  if (!R.DEPTHS.includes(e.depth)) err(at + ': bad depth');
  e.fits.forEach(f => { if (!fams.has(f)) err(at + ': bad family ' + f); });
  if (!e.source.length) err(at + ': no source'); e.source.forEach(s => { if (!R.SOURCES[s]) err(at + ': bad source ' + s); });
  e.reads.forEach(r => { if (!R.READS[r]) err(at + ': bad reads ' + r); });
  if (!e.mech.length) err(at + ': no mech'); e.mech.forEach(m => { if (!R.MECH[m]) err(at + ': bad mech ' + m); });
  e.keys.forEach(k => { if (!R.KEYS[k]) err(at + ': bad key ' + k); });
  if (e.tier >= 1 && e.reads.includes('none')) err(at + ': uncommon or better and reads nothing');
  if (e.tier >= 2 && e.kind !== 'service' && !e.mech.some(m => ['cost', 'hunted', 'charge', 'burden'].includes(m)) && !(e.kind === 'relic') && !(e.kind === 'follower'))
    warn(at + ': rare or better with no cost, hunter, charge or burden tagged');
  if (e.tier >= 3 && e.source.includes('shop')) err(at + ': legendary or mythic sold on a stall');
  if (e.quest && !questById[e.quest]) err(at + ': names a quest that does not exist: ' + e.quest);
  if (e.kind === 'gear') {
    if (!R.SLOTS[e.slot]) err(at + ': bad slot');
    if (e.altSlot && !R.ALT_SLOTS[e.altSlot]) err(at + ': bad altSlot');
    if (e.art && !artItems.has(e.art)) err(at + ': art is not an item in the manifest: ' + e.art);
    if (e.tier === 4 ? e.price !== null : false) err(at + ': a mythic has a price');
    if (e.price !== null && PRICE[e.tier] && (e.price < PRICE[e.tier][0] || e.price > PRICE[e.tier][1])) err(at + ': price ' + e.price + ' outside the budget for its tier');
  }
  if (e.kind === 'relic') { if (!R.TWISTS[e.twist]) err(at + ': bad twist'); if (!e.cost) err(at + ': relic with no cost'); if (e.art && !artItems.has(e.art)) err(at + ': art not in manifest: ' + e.art); }
  if (e.kind === 'follower') {
    if (e.cards.length < 1 || e.cards.length > 2) err(at + ': a follower adds one or two cards');
    if (!e.demand || !e.breaks) err(at + ': follower without a demand or a breaking point');
    if (e.art && !artFigures.has(e.art)) err(at + ': art is not a figure in the manifest: ' + e.art);
  }
  if (e.kind === 'boon' && !R.BOON_SUBS[e.sub]) err(at + ': bad sub');
  if (e.kind === 'service') { if (!R.WHO[e.who]) err(at + ': bad who'); if (!e.price) err(at + ': no price'); if (!['price', 'deal', 'wager', 'check', 'choice', 'clock', 'venture'].includes(e.how)) err(at + ': bad how'); }
  for (const c of e.cards) {
    const cat = 'card ' + c.id + ' (' + e.id + ')';
    if (seenCard.has(c.id)) err(cat + ': duplicate card id'); seenCard.add(c.id);
    if (c.existing) { if (!knownCardIds.has(c.existing)) err(cat + ': says it exists, and does not'); }
    else { if (knownCardIds.has(c.id)) err(cat + ': id clashes with an existing card'); if (knownCardNames.has(c.name)) err(cat + ': name clashes with an existing card: ' + c.name); }
    if (!c.up && c.type !== 'burden') err(cat + ': no upgraded form');
    if (c.up && c.up === c.text) err(cat + ': the upgrade changes nothing');
    if (c.cost !== null && (c.cost < 0 || c.cost > 2)) err(cat + ': cost outside 0 to 2');
    if (!['attack', 'guard', 'trick', 'curse', 'companion', 'burden'].includes(c.type)) err(cat + ': bad type');
  }
}
const NR = R.REWARDS.length;
const kinds = count(R.REWARDS, e => e.kind), tiers = count(R.REWARDS, e => e.tier);
const need = { gear: 120, relic: 60, follower: 45, boon: 50, service: 25 };
Object.keys(need).forEach(k => { if ((kinds[k] || 0) < need[k]) err('too few ' + k + ': ' + (kinds[k] || 0) + ' of ' + need[k]); });
if (NR < 300) err('fewer than 300 rewards');
if (R.PROCESS.unused.length < 40) err('fewer than 40 unused ideas');
if (NR / tiers[4] < 40 || NR / tiers[4] > 60) warn('mythic share is 1 in ' + (NR / tiers[4]).toFixed(1) + ', wanted about 1 in 50');
if (NR / tiers[3] < 12 || NR / tiers[3] > 18) warn('legendary share is 1 in ' + (NR / tiers[3]).toFixed(1) + ', wanted about 1 in 15');
R.PROCESS.upgrades.roads.forEach(r => { if (!byId[r[0]]) err('upgrade road names no reward: ' + r[0]); });

const qseen = new Set();
const qneed = { ambition: 15, oath: 10, debt: 8, hunt: 8, pilgrimage: 10, vendetta: 5, mythic: 4 };
for (const q of Q.QUESTS) {
  const at = 'quest ' + q.id;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(q.id)) err(at + ': id is not kebab-case');
  if (qseen.has(q.id)) err(at + ': duplicate id'); qseen.add(q.id);
  if (!Q.KINDS[q.kind]) err(at + ': bad kind');
  if (!q.line || words(q.line) > 14) err(at + ': flavour line missing or over 14 words');
  if (!q.hint || /\d/.test(q.hint)) err(at + ': hint missing or has a number in it');
  if (!q.steps || !q.steps.length) err(at + ': no steps');
  q.steps.forEach(st => { if (!Q.CONDITIONS[st.cond.type]) err(at + ': unknown condition ' + st.cond.type); });
  if (!q.carry || !q.carry.text) err(at + ': nothing said about what it costs to carry');
  if (!q.fail || !q.abandon) err(at + ': failure or abandonment missing');
  if (!q.roads) err(at + ': does not say how it bends the roads');
  if (!q.reward.length) err(at + ': no reward');
  q.reward.forEach(r => { if (r.ref && !byId[r.ref]) err(at + ': reward id not in rewards.js: ' + r.ref); });
  if (q.measure) q.measure.marks.forEach(m => { if (m.ref && !byId[m.ref]) err(at + ': mark id not in rewards.js: ' + m.ref); });
  if (q.kind === 'ambition' && !q.measure) err(at + ': an ambition needs a measure');
  if ((q.kind === 'vendetta' || q.kind === 'hunt') && !q.trail) err(at + ': needs a trail');
  if (q.kind === 'mythic' && !q.reward.some(r => r.ref && byId[r.ref] && byId[r.ref].tier === 4)) err(at + ': a mythic quest must pay a mythic reward');
  q.fits.concat(q.needs).forEach(f => { if (!fams.has(f)) err(at + ': bad family ' + f); });
  [q.carry.thing].concat(q.steps.map(st => st.cond.thing)).forEach(t => { if (t && /^[a-z0-9-]+$/.test(t) && !byId[t]) err(at + ': carries a thing that is not in rewards.js: ' + t); });
}
const qkinds = count(Q.QUESTS, q => q.kind);
Object.keys(qneed).forEach(k => { if ((qkinds[k] || 0) < qneed[k]) err('too few quests of kind ' + k); });
// every mythic reward that says it comes from a quest must be paid by one
R.REWARDS.filter(e => e.quest).forEach(e => { const q = questById[e.quest]; if (q && e.source.includes('quest') && !q.reward.some(r => r.ref === e.id) && !(q.measure && q.measure.marks.some(m => m.ref === e.id))) warn('reward ' + e.id + ' names quest ' + e.quest + ', which does not pay it'); });

// ---------------------------------------------------------------------------------------------------------------------
// writing
// ---------------------------------------------------------------------------------------------------------------------
const cell = s => String(s === null || s === undefined ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '|' + head.map(() => '---').join('|') + '|'].concat(rows.map(r => '| ' + r.map(cell).join(' | ') + ' |'));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const famList = a => (a.length === 1 && a[0] === 'any' ? 'any' : a.join(', '));
const rewardName = id => (byId[id] ? byId[id].name : id);
function cardLine(c) {
  const cost = c.cost === null ? 'cannot be played' : c.cost + ' Effort';
  return 'Card: **' + c.name + '** (' + c.type + ', ' + cost + (c.existing ? ', already in the card catalogue' : '') + '). ' + c.text + (c.up ? ' *Upgraded:* ' + c.up : '');
}

function rewardsMd() {
  const o = []; const P = R.PROCESS; const L = R.REWARDS;
  o.push('# Rewards', '', 'Generated from `rewards.js` by `make-rewards.js`. Change the data, not this page.', '',
    'Everything the character can gain that is not a card reward: ' + L.length + ' entries. ' + R.TIERS.map(t => (tiers[t.id] || 0) + ' ' + t.name.toLowerCase()).join(', ') + '. ' +
    L.filter(e => e.best).length + ' are marked **best**: the ones to build first.', '',
    table(['Kind', 'Entries', 'Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'], Object.keys(R.KINDS).map(k => [R.KINDS[k].title, kinds[k]].concat([0, 1, 2, 3, 4].map(t => L.filter(e => e.kind === k && e.tier === t).length)))).join('\n'), '',
    'Contents: [How to make more](#how-to-make-more) · ' + Object.keys(R.KINDS).map(k => '[' + R.KINDS[k].title + '](#' + R.KINDS[k].title.toLowerCase().replace(/[^a-z ]/g, '').replace(/ /g, '-') + ')').join(' · '), '');

  // ---- the process
  o.push('## How to make more', '', 'This section is the method. The entries below it are what the method produced; it should produce the next three hundred as well.', '');
  o.push('### What a point is worth', '', 'The prototypes’ numbers, so that a new entry can be priced.', ''); P.rates.forEach(r => o.push('- ' + r)); o.push('');
  o.push('### The power budget, tier by tier', '');
  o.push(table(['Tier', 'Colour', 'Allowed to be worth', 'Rule', 'Price', 'A follower’s wages', 'Examples'], P.budget.map(b => [b.name, R.TIERS[b.tier].colour, b.worth, b.rule, b.price, b.wages, b.example])).join('\n'), '');
  o.push('Share of the catalogue: mythic is 1 entry in ' + (L.length / tiers[4]).toFixed(0) + ', legendary 1 in ' + (L.length / tiers[3]).toFixed(0) + '.', '');
  o.push('### Costs already used to pay for rare and better', '', 'Pick one the entry’s neighbours have not used.', ''); P.costs.forEach(c => o.push('- ' + c)); o.push('');
  o.push('### The recipe', ''); P.recipe.forEach((r, i) => o.push((i + 1) + '. ' + r)); o.push('');
  o.push('### Tests every entry should pass', ''); P.tests.forEach(t => o.push('- ' + t)); o.push('');
  o.push('### By kind', ''); Object.keys(P.byKind).forEach(k => { o.push('**' + R.KINDS[k].title + '**', ''); P.byKind[k].forEach(t => o.push('- ' + t)); o.push(''); });

  o.push('### Taxonomy: what the entries do', '', 'Counted from the `mech` tags. An entry may do more than one thing.', '');
  const kk = Object.keys(R.KINDS);
  o.push(table(['Mechanism', 'What it is', 'All'].concat(kk.map(k => cap(k))), Object.keys(R.MECH).map(m => [m, R.MECH[m], L.filter(e => e.mech.includes(m)).length].concat(kk.map(k => L.filter(e => e.kind === k && e.mech.includes(m)).length)))
    .sort((a, b) => b[2] - a[2])).join('\n'), '');
  o.push('### Taxonomy: what the entries read', '', 'Counted from the `reads` tags. From uncommon up, every entry reads at least one thing. The short rows are where the next entries should come from.', '');
  o.push(table(['Reads', 'What it is', 'All'].concat(kk.map(k => cap(k))), Object.keys(R.READS).map(m => [m, R.READS[m], L.filter(e => e.reads.includes(m)).length].concat(kk.map(k => L.filter(e => e.kind === k && e.reads.includes(m)).length)))
    .sort((a, b) => b[2] - a[2])).join('\n'), '');
  const pairs = {}; L.forEach(e => e.reads.forEach(r => e.mech.forEach(m => { if (r !== 'none') pairs[r + ' → ' + m] = (pairs[r + ' → ' + m] || 0) + 1; })));
  const ps = Object.entries(pairs).sort((a, b) => b[1] - a[1]);
  o.push('Commonest pairings (reads → does), to be avoided in new entries: ' + ps.slice(0, 12).map(p => p[0] + ' (' + p[1] + ')').join(', ') + '.', '');
  const allPairs = Object.keys(R.READS).filter(r => r !== 'none').length * Object.keys(R.MECH).length;
  o.push('Of ' + allPairs + ' possible pairings, ' + ps.length + ' are used. ' + ps.filter(p => p[1] === 1).length + ' are used exactly once.', '');
  o.push('### Where rewards come from', '', table(['Source', 'Meaning', 'Entries'], Object.keys(R.SOURCES).map(s => [s, R.SOURCES[s], L.filter(e => e.source.includes(s)).length])).join('\n'), '');
  o.push('### Where rewards fit', '', table(['Family', 'Entries that name it', 'Of which rare or better'], R.FAMILIES.map(f => [f, L.filter(e => e.fits.includes(f)).length, L.filter(e => e.fits.includes(f) && e.tier >= 2).length]).concat([['any', L.filter(e => e.fits.includes('any')).length, L.filter(e => e.fits.includes('any') && e.tier >= 2).length]])).join('\n'), '');
  o.push('### Keys', '', 'Plain words a door, an event, or a law can ask for. Carrying an entry with the key opens what asks.', '',
    table(['Key', 'Meaning', 'Carried by'], Object.keys(R.KEYS).map(k => [k, R.KEYS[k], L.filter(e => e.keys.includes(k)).map(e => e.name).join(', ')])).join('\n'), '');
  o.push('### Upgrading cards', '', P.upgrades.rule, '', 'How to write the upgraded form:', ''); P.upgrades.writing.forEach((w, i) => o.push((i + 1) + '. ' + w)); o.push('');
  o.push('The roads to an upgrade in this catalogue:', '', table(['Entry', 'Kind', 'The road'], P.upgrades.roads.map(r => [byId[r[0]].name, byId[r[0]].kind, r[1]])).join('\n'), '');
  o.push('### Effect ideas not yet used', '', P.unused.length + ' ideas that no entry above uses.', '');
  Object.keys(R.KINDS).forEach(k => { const u = P.unused.filter(x => x[0] === k); if (!u.length) return; o.push('**' + R.KINDS[k].title + '**', ''); u.forEach(x => o.push('- ' + x[1])); o.push(''); });
  o.push('### The glossary the entries lean on', ''); Object.keys(R.RULES).forEach(k => o.push('- **' + k + '.** ' + R.RULES[k])); o.push('');
  o.push('### Open questions', ''); P.open.forEach(t => o.push('- ' + t)); o.push('');

  // ---- the catalogue
  const tags = e => 'Fits ' + famList(e.fits) + ' · ' + e.depth + ' · from ' + e.source.join(', ') + (e.from ? ' (' + e.from + ')' : '') + ' · reads ' + e.reads.join(', ') + ' · does ' + e.mech.join(', ') + (e.keys.length ? ' · keys ' + e.keys.join(', ') : '');
  const entry = (e, head) => {
    const b = ['- **' + e.name + '**' + (e.best ? ' (best)' : '') + ' · ' + TIER[e.tier] + head + ' · `' + e.id + '`', '*' + e.line + '*', e.text];
    if (e.kind === 'relic') b.push(cap(e.twist) + ': ' + e.cost);
    if (e.kind === 'follower') b.push('Asks: ' + e.demand, 'Leaves: ' + e.breaks);
    if (e.kind === 'service') { b.push('Price: ' + e.price); if (e.snag) b.push('The catch: ' + e.snag); }
    e.cards.forEach(c => b.push(cardLine(c)));
    b.push('Shown as: ' + e.hint, tags(e) + (e.quest ? ' · quest `' + e.quest + '`' : ''));
    if (e.note) b.push('Note: ' + e.note);
    o.push(b.join('  \n  '));   // two spaces before each newline: a hard line break inside the list item
  };
  const section = (title, list, head) => { if (!list.length) return; o.push('### ' + title + ' (' + list.length + ')', ''); list.slice().sort((a, b) => a.tier - b.tier).forEach(e => entry(e, head(e))); o.push(''); };

  o.push('## Gear', '', R.KINDS.gear.intro, '');
  Object.keys(R.SLOTS).forEach(sl => section(R.SLOTS[sl], L.filter(e => e.kind === 'gear' && e.slot === sl),
    e => (e.price !== null ? ' · ' + e.price + ' coin' : ' · not sold') + (e.twoHanded ? ' · two-handed' : '') + (e.heavy ? ' · heavy' : '') + (e.goods ? ' · goods ' + e.goods : '') + (e.altSlot ? ' · would move to ' + e.altSlot : '') + (e.art ? ' · picture `' + e.art + '`' : '')));
  o.push('## Relics', '', R.KINDS.relic.intro, '');
  Object.keys(R.TWISTS).forEach(tw => section(cap(tw), L.filter(e => e.kind === 'relic' && e.twist === tw), e => (e.art ? ' · picture `' + e.art + '`' : '')));
  o.push('## Followers', '', R.KINDS.follower.intro, '');
  [0, 1, 2, 3, 4].forEach(t => section(TIER[t] + ' followers', L.filter(e => e.kind === 'follower' && e.tier === t), e => (e.art ? ' · picture `' + e.art + '`' : '')));
  o.push('## Boons, scars and traits', '', R.KINDS.boon.intro, '');
  Object.keys(R.BOON_SUBS).forEach(sb => section(R.BOON_SUBS[sb], L.filter(e => e.kind === 'boon' && e.sub === sb), () => ''));
  o.push('## Services', '', R.KINDS.service.intro, '');
  Object.keys(R.WHO).forEach(w => section(R.WHO[w], L.filter(e => e.kind === 'service' && e.who === w), e => ' · ' + e.how));
  return o.join('\n') + '\n';
}

function condText(c) { return '`' + c.type + '`' + Object.keys(c).filter(k => k !== 'type').map(k => ' ' + k + '=' + (Array.isArray(c[k]) ? c[k].join(' / ') : c[k])).join(';'); }
function questsMd() {
  const o = []; const P = Q.PROCESS; const L = Q.QUESTS;
  const used = count(L, q => q.steps.map(st => st.cond.type));
  o.push('# Quests', '', 'Generated from `quests.js` by `make-rewards.js`. Change the data, not this page.', '',
    L.length + ' long goals that span several places and change which roads the player wants. ' + L.filter(q => q.best).length + ' are marked **best**.', '',
    table(['Kind', 'Quests', 'What it is'], Object.keys(Q.KINDS).map(k => [Q.KINDS[k].title, qkinds[k], Q.KINDS[k].intro])).join('\n'), '');
  o.push('## How to make more', '', '### The recipe', ''); P.recipe.forEach((r, i) => o.push((i + 1) + '. ' + r)); o.push('');
  o.push('### Tests', ''); P.tests.forEach(t => o.push('- ' + t)); o.push('');
  o.push('### Step conditions', '', 'Every step of every quest is one of these. The game needs to track only what is in the Fields column.', '',
    table(['Condition', 'Name', 'What it asks', 'Fields', 'Used'], Object.keys(Q.CONDITIONS).map(k => [k, Q.CONDITIONS[k].name, Q.CONDITIONS[k].says, Q.CONDITIONS[k].fields, used[k] || 0]).sort((a, b) => b[4] - a[4])).join('\n'), '');
  o.push('### What a quest can cost to carry', ''); P.carrying.forEach(t => o.push('- ' + t)); o.push('');
  o.push('### Ways a hunt can find its quarry', '', table(['Way', 'Use'], P.trails).join('\n'), '');
  o.push('### A vendetta’s five parts', '', '- What begins it: a deed, a thing carried, a reputation.', '- What shortens the trail: gates, and something the player controls (rests, towns, a service used).', '- What stalls it: a family of place the hunter will not enter, or a price paid.', '- What happens at nothing: a fight added or a gate barred, and what losing it costs.', '- What ends it: always at least one way that is not a fight.', '');
  o.push('### Quest ideas not yet used', ''); P.unused.forEach(t => o.push('- ' + t)); o.push('');
  o.push('### Which families the quests pull toward', '', table(['Family', 'Quests given there', 'Quests that need it'], Q.FAMILIES.map(f => [f, L.filter(q => q.fits.includes(f)).length, L.filter(q => q.needs.includes(f)).length])).join('\n'), '');
  o.push('### Open questions', ''); P.open.forEach(t => o.push('- ' + t)); o.push('');

  Object.keys(Q.KINDS).forEach(k => {
    const list = L.filter(q => q.kind === k);
    o.push('## ' + Q.KINDS[k].title + ' (' + list.length + ')', '', Q.KINDS[k].intro, '');
    list.forEach(q => {
      o.push('### ' + q.name + (q.best ? ' (best)' : ''), '', '`' + q.id + '` · ' + TIER[q.tier] + ' · ' + q.depth + ' · given by ' + q.giver.who + ' (' + famList(q.giver.at) + ', at ' + q.giver.step + ')' + (q.needs.length ? ' · needs ' + q.needs.join(', ') : ''), '',
        '*' + q.line + '*', '', 'Shown as: ' + q.hint, '');
      if (q.trail) { o.push('The trail (' + q.trail.way + '): ' + (q.trail.text || ''));
        ['begins', 'falls', 'stalls', 'at0', 'ends'].forEach(f => { if (q.trail[f]) o.push('- ' + ({ begins: 'Begins', falls: 'Shortens', stalls: 'Stalls', at0: 'At nothing', ends: 'Ends' })[f] + ': ' + q.trail[f]); });
        if (q.trail.start) o.push('- Length: ' + q.trail.start); o.push(''); }
      o.push('Steps:', ''); q.steps.forEach((st, i) => o.push((i + 1) + '. ' + st.text + ' ' + condText(st.cond))); o.push('');
      if (q.measure) { o.push('Measure: ' + q.measure.of + ', to ' + q.measure.target + '. Marks:', ''); q.measure.marks.forEach(m => o.push('- At ' + m.at + ': ' + (m.ref ? '**' + rewardName(m.ref) + '** (`' + m.ref + '`)' : '') + (m.ref && m.text ? '. ' : '') + (m.text || ''))); o.push(''); }
      o.push('- To carry: ' + q.carry.text, '- If it fails: ' + q.fail, '- If abandoned: ' + q.abandon,
        '- Reward: ' + q.reward.map(r => (r.ref ? '**' + rewardName(r.ref) + '** (`' + r.ref + '`, ' + TIER[byId[r.ref].tier].toLowerCase() + ' ' + byId[r.ref].kind + ')' : r.coin ? r.coin + ' coin' : r.text)).join('; '),
        '- The roads: ' + q.roads);
      if (q.note) o.push('- Note: ' + q.note);
      o.push('');
    });
  });
  return o.join('\n') + '\n';
}

// ---------------------------------------------------------------------------------------------------------------------
warnings.forEach(w => console.log('warning: ' + w));
if (errors.length) { errors.forEach(e => console.error('ERROR: ' + e)); console.error(errors.length + ' errors. Nothing written.'); process.exit(1); }
const cards = R.REWARDS.reduce((n, e) => n + e.cards.length, 0);
console.log('rewards: ' + NR + ' (' + Object.keys(kinds).map(k => k + ' ' + kinds[k]).join(', ') + '); tiers ' + [0, 1, 2, 3, 4].map(t => TIER[t] + ' ' + (tiers[t] || 0)).join(', ') + '; cards ' + cards + '; best ' + R.REWARDS.filter(e => e.best).length);
console.log('quests: ' + Q.QUESTS.length + ' (' + Object.keys(qkinds).map(k => k + ' ' + qkinds[k]).join(', ') + '); best ' + Q.QUESTS.filter(q => q.best).length);
if (!process.argv.includes('--check')) {
  fs.writeFileSync(path.join(__dirname, 'rewards.md'), rewardsMd());
  fs.writeFileSync(path.join(__dirname, 'quests.md'), questsMd());
  console.log('wrote rewards.md and quests.md');
}
