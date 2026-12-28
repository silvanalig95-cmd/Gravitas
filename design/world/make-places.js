// Checks places.js, then writes places.md from it. Run: node design/world/make-places.js
const fs = require('fs'), path = require('path');
const P = require('./places.js');
const C = require('../combat/catalogue.js');
const F = require('../../play/road/fight.js');

const cell = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const kinds = Object.values(P.KINDS), states = Object.values(P.STATES), newFoes = Object.values(P.NEW_FOES);
const famIds = Object.keys(P.FAMILIES);
const foeName = id => (P.NEW_FOES[id] && P.NEW_FOES[id].name + '\\*') || (C.FOES[id] && C.FOES[id].name) || (F.FOES[id] && F.FOES[id].name) || id;
const foeList = ids => ids.map(foeName).join(', ');
const placeName = id => P.KINDS[id] ? P.KINDS[id].name : (P.FAMILIES[id] ? 'any ' + P.FAMILIES[id].name.toLowerCase() + ' place' : id);
const tierMark = t => ['', ' (U)', ' (R)', ' (L)', ' (M)'][t];
const count = (arr, f) => arr.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {});
const colWord = { gate: 'gate', go: 'places', fight: 'fight', wayout: 'way out' };
const reached = id => kinds.filter(k => k.id !== id && (k.leadsTo.includes(id) || k.leadsTo.includes(P.KINDS[id].family))).map(k => k.name);

// ---- checks: the page is not written if the data breaks a rule of the catalogue
(function check() {
  const src = fs.readFileSync(path.join(__dirname, 'places.js'), 'utf8');
  const errs = [], E = m => errs.push(m), words = s => s.trim().split(/\s+/).length;
  const known = id => P.NEW_FOES[id] || C.FOES[id] || F.FOES[id];
  const declared = re => (src.match(re) || []).length;
  if (declared(/^k\('/gm) !== kinds.length) E('a kind id is used twice');
  if (declared(/^st\('/gm) !== states.length) E('a state id is used twice');
  if (declared(/^foe\('/gm) !== newFoes.length) E('a new opponent id is used twice');
  newFoes.forEach(o => { if (C.FOES[o.id] || F.FOES[o.id]) E(o.id + ': id already belongs to an existing opponent'); });
  const laws = {}, partings = {}, names = {};
  for (const k of kinds) {
    const at = k.id + ': ';
    if (!P.FAMILIES[k.family] || !P.DEPTHS[k.depth] || !P.TIERS[k.tier]) E(at + 'family, depth or tier');
    if (words(k.line) > 14) E(at + 'flavour line over 14 words');
    if (!k.hint || /\d/.test(k.hint)) E(at + 'hint missing, or has a number in it');
    if (!k.law || !/\d/.test(k.law)) E(at + 'law missing, or has no number in it');
    if (!P.LAW_HOLDS[k.lawHolds] || !P.TILT[k.lawTilt]) E(at + 'lawHolds or lawTilt');
    (laws[k.lawKind] = laws[k.lawKind] || []).push(k.id);
    const c = k.steps.columns;
    if (k.steps.n < 3 || k.steps.n > 7 || c[0] !== 'gate' || c[c.length - 1] !== 'wayout' || c.some(x => !P.COLUMNS[x])) E(at + 'steps');
    if (k.locations.length < 5 || k.locations.length > 8) E(at + 'needs 5 to 8 locations');
    k.locations.forEach(l => { if (!P.STEP_KINDS[l.step] || (l.how && !P.HOW[l.how])) E(at + 'location ' + l.name); });
    [].concat(k.gate.foes, k.wayout.foes, k.foes).forEach(f => { if (!known(f)) E(at + 'unknown opponent ' + f); });
    k.holds.forEach(h => { if (!P.HOLDS[h]) E(at + 'unknown hold ' + h); });
    if (k.tier === 4 ? (k.names.length !== 1 || !k.alsoCalled || !k.condition) : k.names.length < 8) E(at + 'names');
    if (k.tier === 3 && !k.condition) E(at + 'a legendary kind needs its condition');
    k.names.forEach(n => { (names[n] = names[n] || []).push(k.id); });
    k.leadsTo.forEach(x => { if (!P.FAMILIES[x] && !P.KINDS[x]) E(at + 'leads to nowhere: ' + x); });
    if (!k.bossTwist || !k.parting || !k.parting.rule || !k.parting.hint || /\d/.test(k.parting.hint)) E(at + 'guardian twist or parting');
    else (partings[k.parting.kind] = partings[k.parting.kind] || []).push(k.id);
    if (k.depth === 'any' && !k.deepens) E(at + 'a kind of any depth needs a deepens line');
    const m = P.MECHANISMS.find(x => x.id === k.lawKind);
    if (!m || m.usedBy !== k.id) E(at + 'law mechanism ' + k.lawKind + ' is not ticked for it in the taxonomy');
  }
  Object.keys(laws).forEach(m => { if (laws[m].length > 1) E('law mechanism ' + m + ' is used by ' + laws[m].join(' and ')); });
  Object.keys(partings).forEach(m => { if (partings[m].length > 1) E('parting mechanism ' + m + ' is used by ' + partings[m].join(' and ')); });
  Object.keys(names).forEach(n => { if (names[n].length > 1) E('the name ' + n + ' is used by ' + names[n].join(' and ')); });
  for (const s of states) {
    if (words(s.line) > 14 || !s.hint || /\d/.test(s.hint) || !s.rule || !s.shows) E(s.id + ': line, hint, rule or shows');
    if (s.families.some(f => !P.FAMILIES[f]) || s.notIn.some(x => !P.KINDS[x])) E(s.id + ': families or notIn');
    if (s.tier >= 3 && !s.condition) E(s.id + ': needs a condition');
  }
  const ids = P.MECHANISMS.map(m => m.id);
  if (new Set(ids).size !== ids.length) E('a law mechanism is listed twice');
  P.MECHANISMS.forEach(m => { if (!P.LAW_GROUPS[m.group]) E('mechanism ' + m.id + ': group'); if (!m.usedBy && laws[m.id]) E('mechanism ' + m.id + ' is in use but not ticked'); });
  P.PARTING_IDEAS.forEach(p => { if (partings[p.id]) E('parting idea ' + p.id + ' is already in use'); });
  if (errs.length) { errs.forEach(e => console.error('  ' + e)); console.error(errs.length + ' problems. places.md was not written.'); process.exit(1); }
})();

const out = [];
const w = s => out.push(s);

w('# Places');
w('');
w('The kinds of place a road can lead to, the conditions that can lie over them, and the way to make more. Written from `places.js` by `make-places.js`: change the data, not this page.');
w('');
w('A place is where a road leads. It decides which enemies, wares and events can appear, and it has **one law** that holds for the whole stay. A stay is three to seven steps: the fight at the gate, then columns that alternate between places to go and fights, then the guardian at the way out, and after the guardian a parting that closes the stay. A place to go is a set of doors (take one, the others close), a single service, or an unknown.');
w('');
w('**Reading an entry.** The line under the name is what the road card says in italics. *On the road card* is what the player is shown before choosing the road: kinds of gain and risk, never numbers. *The law* is rules text. *The guardian* is the harder fight at the way out, and its twist is what makes that fight belong to this place. *The parting* is the event after it. Enemies marked \\* are new and are listed under [New opponents](#new-opponents); the rest are in `design/combat/opponents.md` or in the playable road.');
w('');
w('**Tiers.** How often a kind lies on the roads: Common (grey), Uncommon (blue, marked U), Rare (gold, R), Legendary (ember, L: a rare, named kind that a long run will usually meet once), Mythic (black opal and royal purple, M: one named place, with a condition on finding it).');
w('');
w('## Contents');
w('');
w('- [All kinds by family and depth](#all-kinds-by-family-and-depth)');
w('- [The kinds](#the-kinds): ' + famIds.map(f => '[' + P.FAMILIES[f].name + '](#' + P.FAMILIES[f].name.toLowerCase() + ')').join(', '));
w('- [New opponents](#new-opponents)');
w('- [States](#states)');
w('- [Making a new place](#making-a-new-place): [the recipe](#the-recipe), [law mechanisms](#law-mechanisms), [a good law](#a-good-law), [depth](#how-depth-changes-a-place), [partings](#partings)');
w('');

// ---- the table
w('## All kinds by family and depth');
w('');
w('Empty cells are gaps. A kind of any depth is built at the depth of the road it lies on.');
w('');
w('| Family | Early | Mid | Late | Any depth | Kinds |');
w('|---|---|---|---|---|---|');
for (const f of famIds) {
  const row = d => kinds.filter(k => k.family === f && k.depth === d).map(k => k.name + tierMark(k.tier)).join(', ') || '(none)';
  w('| **' + P.FAMILIES[f].name + '** | ' + ['early', 'mid', 'late', 'any'].map(row).map(cell).join(' | ') + ' | ' + kinds.filter(k => k.family === f).length + ' |');
}
const dc = count(kinds, k => k.depth);
w('| **All** | ' + ['early', 'mid', 'late', 'any'].map(d => dc[d] || 0).join(' | ') + ' | ' + kinds.length + ' |');
w('');
const tc = count(kinds, k => k.tier), sc = count(states, s => s.tier), lc = count(kinds, k => k.lawTilt), nc = count(kinds, k => k.steps.n);
w('| | ' + P.TIERS.join(' | ') + ' | All |');
w('|---|' + P.TIERS.map(() => '---').join('|') + '|---|');
w('| Kinds of place | ' + P.TIERS.map((t, i) => tc[i] || 0).join(' | ') + ' | ' + kinds.length + ' |');
w('| States | ' + P.TIERS.map((t, i) => sc[i] || 0).join(' | ') + ' | ' + states.length + ' |');
w('');
w('Laws that cut both ways: ' + (lc.both || 0) + '. Laws that only help: ' + (lc.helps || 0) + '. Laws that only hurt: ' + (lc.hurts || 0) + '. Length of stay: ' + Object.keys(nc).sort().map(n => nc[n] + ' of ' + n + ' steps').join(', ') + '.');
w('');
w('Marked as the best of the catalogue: ' + kinds.filter(k => k.best).map(k => '[' + k.name + '](#' + k.id + ')').concat(states.filter(s => s.best).map(s => s.name + ' (a state)')).join(', ') + '.');
w('');

// ---- the kinds
w('## The kinds');
w('');
for (const f of famIds) {
  w('### ' + P.FAMILIES[f].name);
  w('');
  w('*' + P.FAMILIES[f].line + '*');
  w('');
  for (const k of kinds.filter(x => x.family === f)) {
    w('<a id="' + k.id + '"></a>');
    w('#### ' + k.name + (k.best ? ' ★' : ''));
    w('');
    w('*' + k.line + '*');
    w('');
    w('`' + k.id + '` · ' + P.FAMILIES[k.family].name + ' · ' + P.DEPTHS[k.depth] + ' · ' + P.TIERS[k.tier] + ' · ' + (k.id === 'mine' ? '4 to 7' : k.steps.n) + ' steps · danger ' + k.danger);
    w('');
    w('**On the road card.** ' + k.hint + ' It may hold: ' + k.holds.map(h => P.HOLDS[h]).join(', ') + '.');
    w('');
    w('**The law: ' + k.lawName + '.** ' + k.law);
    w('');
    w('- Holds: ' + P.LAW_HOLDS[k.lawHolds].toLowerCase() + '. ' + P.TILT[k.lawTilt] + '. Mechanism: `' + k.lawKind + '`.');
    if (k.lawNote) w('- On the sheet: ' + k.lawNote);
    if (k.deepens) w('- By depth: ' + k.deepens);
    if (k.condition) w('- Condition: ' + k.condition);
    if (k.after) w('- After: ' + k.after);
    w('');
    w('**The stay.** ' + k.steps.columns.map(c => colWord[c]).join(' → ') + '.' + (k.steps.note ? ' ' + k.steps.note : '') + (k.fightsAt.length ? ' Fights at: ' + k.fightsAt.join(', ') + '.' : ''));
    w('');
    w('| Location | Step | Tends to hold | Settled by |');
    w('|---|---|---|---|');
    for (const l of k.locations) w('| ' + cell(l.name) + ' | ' + l.step + ' | ' + cell(l.holds) + ' | ' + (l.how ? P.HOW[l.how] : '') + ' |');
    w('');
    w('**The gate: ' + k.gate.at + '.** ' + k.gate.line + (k.gateHidden ? ' *(Not shown on the road card.)*' : '') + ' Bars it: ' + foeList(k.gate.foes) + '.');
    w('');
    w('**The guardian: ' + k.wayout.at + '.** ' + k.wayout.line + ' Bars it: ' + foeList(k.wayout.foes) + '.');
    w('');
    w('- Twist: ' + k.bossTwist);
    w('');
    w('**The parting: ' + k.parting.name + '.** ' + k.parting.rule);
    w('');
    w('- On the card: ' + k.parting.hint + ' Mechanism: `' + k.parting.kind + '`.');
    w('');
    w('**Enemies inside.** ' + foeList(k.foes) + '.');
    w('');
    if (k.tier === 4) w('**Name.** ' + k.names[0] + '. Also called: ' + k.alsoCalled.join(', ') + '.');
    else w('**Names.** ' + k.names.join(', ') + '.');
    w('');
    w('**Leads to.** ' + k.leadsTo.map(placeName).join(', ') + '. **Reached from.** ' + (reached(k.id).join(', ') || 'nowhere yet') + '.');
    if (k.doubt) { w(''); w('**Doubt.** ' + k.doubt); }
    w('');
  }
}

// ---- new opponents
w('## New opponents');
w('');
w('Opponents the places need that the combat catalogue does not have. One line on how each fights, to be worked up there. The picture is the placeholder in `art/manifest.json` that would stand for it.');
w('');
w('| Opponent | Stage | How it fights | Found at | Picture |');
w('|---|---|---|---|---|');
for (const o of newFoes) {
  const at = kinds.filter(k => k.newFoes.includes(o.id)).map(k => k.name).concat(o.id === 'flagellants' ? ['the Black Pilgrimage (state)'] : []);
  w('| **' + cell(o.name) + '** `' + o.id + '`<br>*' + cell(o.line) + '* | ' + o.stage + ' | ' + cell(o.fights) + ' | ' + cell(at.join(', ')) + ' | ' + (o.art || 'none') + ' |');
}
w('');

// ---- states
w('## States');
w('');
w('A state is a condition that lies over a place and changes it: the same market town is a different stay under plague, on a feast day, or with its lord three days dead. The road card shows the state before the road is chosen. One state at a time, except in late depth. Each state names the families it can occur in and the kinds it must not lie over.');
w('');
for (const s of states) {
  w('#### ' + s.name + (s.best ? ' ★' : ''));
  w('');
  w('*' + s.line + '*');
  w('');
  w('`' + s.id + '` · ' + P.TIERS[s.tier]);
  w('');
  w('**What changes.** ' + s.rule);
  w('');
  w('- The road card shows: ' + s.shows);
  w('- The road card says: ' + s.hint);
  w('- Occurs in: ' + (s.families.length === famIds.length ? 'every family' : s.families.map(f => P.FAMILIES[f].name).join(', ')) + '.' + (s.notIn.length ? ' Never over: ' + s.notIn.map(placeName).join(', ') + '.' : ''));
  if (s.condition) w('- Condition: ' + s.condition);
  if (s.note) w('- Note: ' + s.note);
  w('');
}

// ---- the process
w('## Making a new place');
w('');
w('A place is made law first. The name, the locations and the enemies are chosen to give the law something to bite on.');
w('');
w('### The recipe');
w('');
w('Answer in order.');
w('');
P.RECIPE.forEach((r, i) => w((i + 1) + '. **' + r.q + '** ' + r.why));
w('');
w('### Law mechanisms');
w('');
w('Every law mechanism used or proposed, sorted by what it touches. A ticked one is taken: a new law may not repeat it, with these numbers or any others. An unticked one is an idea nobody has used: the rule as it might be written, and where it might fit.');
w('');
const usedN = P.MECHANISMS.filter(m => m.usedBy).length, freeN = P.MECHANISMS.length - usedN;
w(usedN + ' in use, ' + freeN + ' open.');
w('');
for (const g of Object.keys(P.LAW_GROUPS)) {
  const ms = P.MECHANISMS.filter(m => m.group === g);
  w('**' + P.LAW_GROUPS[g] + '**');
  w('');
  for (const m of ms.filter(x => x.usedBy)) w('- [x] `' + m.id + '` ' + m.idea + ' *(' + P.KINDS[m.usedBy].name + ')*');
  for (const m of ms.filter(x => !x.usedBy)) w('- [ ] `' + m.id + '` ' + m.idea + (m.fits ? ' *Might fit: ' + m.fits + '*' : ''));
  w('');
}
w('### A good law');
w('');
P.CHECKLIST.forEach(c => w('- [ ] **' + c.rule + '** ' + c.test));
w('');
w('### How depth changes a place');
w('');
for (const d of ['early', 'mid', 'late', 'any']) w('- **' + P.DEPTHS[d] + '.** ' + P.DEPTH.bands[d]);
w('');
w('What scales:');
w('');
w('| | Early | Mid | Late |');
w('|---|---|---|---|');
for (const r of P.DEPTH.scales) w('| ' + cell(r.what) + ' | ' + cell(r.early) + ' | ' + cell(r.mid) + ' | ' + cell(r.late) + ' |');
w('');
w('What is added in mid depth:');
w('');
P.DEPTH.added.mid.forEach(x => w('- ' + x));
w('');
w('What is added in late depth:');
w('');
P.DEPTH.added.late.forEach(x => w('- ' + x));
w('');
w('What never changes:');
w('');
P.DEPTH.never.forEach(x => w('- ' + x));
w('');
w('How often each tier lies on the roads, out of 100 road cards. A mythic place is never dealt by chance alone: its condition must be met first.');
w('');
w('| | ' + P.TIERS.join(' | ') + ' |');
w('|---|' + P.TIERS.map(() => '---').join('|') + '|');
for (const d of ['early', 'mid', 'late']) w('| ' + P.DEPTHS[d] + ' | ' + P.ROAD_ODDS[d].join(' | ') + ' |');
w('');
w('### Partings');
w('');
w('The parting closes the stay after the guardian. No two work the same way. In use:');
w('');
w('| Parting | Place | Mechanism |');
w('|---|---|---|');
for (const k of kinds) w('| ' + cell(k.parting.name) + ' | ' + cell(k.name) + ' | `' + k.parting.kind + '` |');
w('');
w('Not yet used:');
w('');
P.PARTING_IDEAS.forEach(p => w('- [ ] `' + p.id + '` ' + p.idea));
w('');

fs.writeFileSync(path.join(__dirname, 'places.md'), out.join('\n'));
console.log('places.md: ' + kinds.length + ' kinds, ' + states.length + ' states, ' + newFoes.length + ' new opponents, ' + usedN + ' law mechanisms in use and ' + freeN + ' open, ' + out.length + ' lines');
