// Gravitas — the wording checker. Reads the built game data and lists every rules text that breaks ../WORDING.md.
//   node play/game/data/build.js && node play/game/data/check-wording.js [group ...] [--warn] [--all]
// Groups: cards (your cards), foecards (enemy cards), foes, schools, heroes, places, services, gear, followers, traits, terms, events, keywords, ledger.
// A fault is a rule broken for certain. A warning (--warn) is a place to look at: a pronoun that may mean the enemy, a word the rules avoid.
// It prints at most 40 lines a group unless --all is given, and exits with 1 if there is any fault.
'use strict';
const { DATA } = require('./game.js'), G = DATA.glossary, args = process.argv.slice(2), only = args.filter(a => !a.startsWith('--')), WARN = args.includes('--warn'), ALL = args.includes('--all');
const C = DATA.cards, names = new Set([].concat(Object.values(C).map(k => k.name), Object.values(DATA.foes).map(f => f.name), Object.values(DATA.gear).map(g => g.name), Object.values(DATA.followers).map(f => f.name), Object.values(DATA.traits).map(t => t.name)).map(n => n.toLowerCase()));
const words = new Set(Object.keys(G).concat(Object.values(G).map(e => e.name.toLowerCase())));
const ALIAS = { oaths: 'oath', wounds: 'wound', burdens: 'burden', 'the dead': 'dead', broken: 'breaks', breaks: 'breaks', once: 'once in a fight', known: 'known', hexed: 'hex', bleeding: 'bleed', stall: 'stalled', goaded: 'goad', 'broken oath': 'oath', attacks: 'attack', 'guard cards': 'guard card', break: 'breaks', 'breaking point': 'breaks', 'gets away': 'get away', 'got away': 'get away', 'lets go': 'let go' };
Object.assign(ALIAS, { release: 'released', rites: 'rite', allies: 'ally', traps: 'trap', pledges: 'pledge', recruits: 'recruit', spoiled: 'spoil' });   // The Stone Rite, and the second expansion
const known = w => { w = w.toLowerCase().replace(/[:.,]+$/, '').trim(); return words.has(w) || words.has(ALIAS[w]) || names.has(w) || names.has(ALIAS[w]) || names.has(w.replace(/^the /, '')); };
const out = {}, add = (group, where, kind, msg) => { (out[group] = out[group] || []).push({ where, kind, msg }); };
// ---- rules every rules text keeps ----
function rules(group, where, t) { if (!t) return; const fault = m => add(group, where, 'fault', m + ' — “' + t + '”'), warn = m => add(group, where, 'warn', m + ' — “' + t + '”');
  if (/\bBody\b/.test(t)) fault('says Body (the word is Health)');
  for (const b of t.match(/\*\*[^*]+\*\*/g) || []) if (!known(b.slice(2, -2))) fault(`bold word ${b} is not in the glossary and is no name`);
  if (/;/.test(t)) fault('a semicolon (make it two sentences)');
  if (/ — | – |—/.test(t)) fault('a dash joining clauses (make it two sentences)');
  if (/\bto \[?\d+\]? more\b/.test(t) && !/up to \[?\d+\]? more/.test(t)) fault('a limit written “to N more” (write “(up to N more)”)');
  if (/\b(blows?|strikes at|smites?)\b/i.test(t)) warn('“blow”/“strikes” for an attack (the word is attack, or “deals damage”)');
  if (/\b(?:one|two|three|four|five|six|seven|eight|nine|ten) (?:Health|Guard|Effort|Nerve|coin|Hex|Fear|cards?|rounds?)\b/i.test(t)) warn('a number written as a word'); }
// ---- an enemy's card, read by the player ----
function foeVoice(where, t, k) { if (!t) return; const fault = m => add('foecards', where, 'fault', m + ' — “' + t + '”'), warn = m => add('foecards', where, 'warn', m + ' — “' + t + '”');
  if (/\*\*Held\*\*/.test(t)) fault('**Held** on an enemy card (a wind-up is written “**Wind-up**: next round the enemy plays **Name**.”)');
  if (/\*\*Litany\*\*/.test(t)) fault('**Litany** on an enemy card (write the growth out: “… more each time the enemy has played …”)');
  if (/\b(he|she|him|his|hers?|they|them|their)\b/i.test(t.replace(/\*\*[^*]+\*\*/g, ''))) fault('a pronoun for a person (the enemy is “the enemy”, the player is “you”)');
  if (/\b(it|its)\b/i.test(t.replace(/\*\*[^*]+\*\*/g, ''))) warn('“it”: make sure it does not mean the enemy');
  if (/(?:^|[.:] )(?:\*\*[^*]+\*\*[.:]? )*(Gain|Deal|Draw|Lose|Take|Play|Add|Put|Apply|Heal|Discard|Spend) /.test(t)) fault('an instruction (“Gain”, “Deal”) on an enemy card (write “The enemy gains”, “Deals”)');
  if (/\bDeals? \[\d+\]/.test(t)) fault('a damage number written [n] (write {aN}, so the game shows what it is worth now)');
  if (k && k.wind && k.until) { if (!/^\*\*Stays\*\* until (?:you play \[\d+\] (attack|Guard) cards|the enemy loses \[\d+\] Health or more) in a single round\. /.test(t)) fault('a card that Stays until you do something does not begin “**Stays** until you play [N] attack cards in a single round. ” (or Guard cards, or “until the enemy loses [N] Health or more in a single round. ”)'); }
  else if (k && k.ally) { if (!/^\*\*Ally\*\* of the enemy\. /.test(t) || !/\*\*Stays\*\* until that Health is gone\. /.test(t)) fault('an Ally of the enemy is not in the fixed form “**Ally** of the enemy. … **Stays** until that Health is gone. ”'); }
  else if (k && k.wind && !/\*\*Wind-up\*\*: next round the enemy plays \*\*/.test(t)) fault('a wind-up card not in the fixed form “**Wind-up**: next round the enemy plays **Name**. **Spoil** [N].”');
  if (k && k.ranged && !/^\*\*Ranged\*\*\. /.test(t)) fault('a ranged card that does not begin “**Ranged**. ”');
  if (k && k.falter && !new RegExp('^\\*\\*Falters\\*\\* \\[' + k.falter + '\\]\\. ').test(t)) fault('a card that Falters does not begin “**Falters** [N]. ” with its number'); }
// ---- the groups ----
const inDecks = new Set(Object.values(DATA.foes).flatMap(f => { const P = f.script || {}, ids = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x : [x.then, x.else].filter(Boolean); return [].concat(P.open || [], P.turn || [], P.hurt || []).flat().concat(P.more || []).flatMap(ids).concat(f.plain || []); }));
for (const k of Object.values(C)) { const enemy = k.enemy || /^(e_|s_|o_)/.test(k.id), texts = [['', k.text], k.up && [' (upgraded)', k.up.text]].filter(Boolean);
  if (enemy) for (const [w, t] of texts) { rules('foecards', k.id + w, t); foeVoice(k.id + w, t, k); }
  else { for (const [w, t] of texts) rules('cards', k.id + w, t);
    if (inDecks.has(k.id) && k.type !== 'burden') { if (!k.foeText) add('foecards', k.id, 'fault', 'a card enemies also play has no foeText'); else { rules('foecards', k.id + ' (foeText)', k.foeText); foeVoice(k.id + ' (foeText)', k.foeText, k); } } } }
const each = (group, list, fields) => { for (const [id, o] of list) for (const f of fields) { const v = typeof f === 'function' ? f(o) : [[f, o[f]]]; for (const [name, t] of v) if (typeof t === 'string') rules(group, id + '.' + name, t); } };
each('foes', Object.entries(DATA.foes), ['habit', 'twist', 'plays', 'rule', 'yields']);
each('schools', Object.entries(DATA.schools), ['plays', 'beats', 'rule']);
each('heroes', Object.entries(DATA.heroes), ['hard', 'plays']);
each('places', Object.entries(DATA.places).filter(([, p]) => p.second).map(([k, p]) => [k + ' (second law)', p.second]), ['law', 'twist', 'hint', 'lawShort', 'lawFight', 'twistFight']);   // EXPANSION 3R (added line)
each('places', Object.entries(DATA.places), ['law', 'twist', 'hint', 'lawShort', 'lawFight', 'twistFight', 'twistFightElse', o => (o.locations || []).map((l, i) => ['locations[' + i + '].holds', l.holds])]);
each('services', Object.entries(DATA.services), [o => (o.offers || []).map((x, i) => ['offers[' + i + '].text', x.text])]);
each('gear', Object.entries(DATA.gear), ['text']); each('followers', Object.entries(DATA.followers), ['text', 'later']); each('traits', Object.entries(DATA.traits), ['text']);
each('terms', DATA.terms.map(t => [t.id, t]), ['rule']);
each('events', DATA.events.map(e => [e.id, e]), ['hint', 'behind', o => (o.options || []).map((x, i) => ['options[' + i + '].hint', x.hint])]);
each('keywords', Object.entries(G), ['text', 'foe']);
// ---- KEEPERS (added block): the offers of the keepers, of a town's day, and of the strangers (data/keepers.js, data/days.js, data/strangers.js) ----
if (DATA.keepers) { const K = DATA.keepers, texts = l => o => l(o).filter(Boolean).map((x, i) => [(x.label || 'offer ' + i) + '.text', x.text]);
  each('keepers', Object.entries(K.TRADES), [texts(t => Object.values(t.offers))]); each('keepers', K.KEEPERS.map(k => [k.id, k]), [texts(k => (k.menu || []).concat([k.own]))]); each('keepers', Object.entries(K.TEMPERS), ['text']);
  each('days', DATA.days.DAYS.map(d => [d.id, d]), ['does', texts(d => [d.offer])]); each('days', [['week', DATA.days.WEEK]], ['text']); each('strangers', DATA.strangers.STRANGERS.map(x => [x.id, x]), [texts(x => [x.offer])]); each('road', Object.entries(DATA.road.ROAD), ['wants', texts(w => (w.menu || []).concat(w.own || []))]); }
// ---- end of KEEPERS ----
// ---- THE HAND (added block): what a load does in a fight, and what a tie holds you to (data/deeds.js). The lines of the deeds are built by the rules: deeds.test.js reads them as they are shown ----
if (DATA.deeds) { each('deeds', Object.entries(DATA.deeds.LOADS), ['fight']); each('deeds', Object.entries(DATA.deeds.TIES), ['holds']); }
// ---- end of THE HAND ----
// ---- THE ROAD (added block): the people on the road and the rivals (data/wanderers.js). The lines of effects are built by the rules: wanderers.test.js reads them as they are shown ----
if (DATA.wanderers) { const W = DATA.wanderers, asks = l => o => Object.entries(l(o)).flatMap(([k, a]) => [[k + '.line', a.line], [k + '.did', a.did]]).filter(x => x[1]);
  each('road', W.PEOPLE.map(p => [p.id, p]), ['line', 'way', asks(p => p.asks)]); each('road', W.RIVALS.map(r => [r.id, r]), ['line']); each('road', [['deals', W.DEALS]], [asks(d => d)]); each('road', [['did', W.DID]], Object.keys(W.DID)); }
// ---- end of THE ROAD ----
// ---- THE WAYS (added block): how you travel, the pursuers and the leads (data/ways.js, data/leads.js). The lines of costs and gains are built by the rules: ways.test.js reads them as they are shown ----
if (DATA.ways) { const W = DATA.ways, L = DATA.leads.LEADS; each('ways', W.MANNERS.concat(W.GROUNDS).map(m => [m.id, m]), ['line']); each('ways', W.HUNTERS.map(h => [h.id, h]), ['what', 'word', 'hide', 'payNo', h => h.facts.map((f, i) => ['facts[' + i + ']', f[1]])]); each('ways', Object.entries(W.CAUSES), ['text']);
  each('leads', L.map(l => [l.id, l]), ['line', l => Object.entries(l.hear).map(([k, t]) => ['hear.' + k, t]), l => l.steps.flatMap((s, i) => [['steps[' + i + '].line', s.line], ['steps[' + i + '].says', s.says], ...s.ask.map((a, j) => ['ask[' + j + '].line', a.line])]), l => l.opts.flatMap(o => [[o.id + '.line', o.line], [o.id + '.did', o.did], [o.id + '.shows', o.shows]])]); }
// ---- end of THE WAYS ----
// ---- THE REALMS (added block): a land at peace, the empty seat, and what realms do (data/realms.js). The lines of costs and gains are built by the rules: realms.test.js reads them as they are shown ----
if (DATA.realms) { const Q = DATA.realms, all = (o, l) => Object.entries(o).filter(e => e[1] && typeof e[1] === 'object' && !Array.isArray(e[1])).map(([k, v]) => [k, v]).filter(e => l.some(f => typeof f === 'function' || e[1][f] != null));
  each('realms', [['seat', Q.SEAT]], ['title', 'line', 'ask', o => Object.entries(o.then).map(e => ['then.' + e[0], e[1]]), o => Object.entries(o.said).map(e => ['said.' + e[0], e[1]]), o => ['crown', 'rival', 'folk', 'none'].flatMap(k => o[k].line.map((t, i) => [k + '.line[' + i + ']', t]))]);
  each('realms', Object.entries(Q.RULES), [o => o.lines.map((t, i) => ['lines[' + i + ']', t]), o => (o.brief || []).map((t, i) => ['brief[' + i + ']', t])]); each('realms', [['quiet', Q.QUIET]], Object.keys(Q.QUIET)); each('realms', all(Q.ACTS, ['lead', 'name']), [o => ['lead', 'next'].flatMap(k => typeof o[k] === 'string' ? [[k, o[k]]] : Object.entries(o[k] || {}).map(e => [k + '.' + e[0], e[1]])), 'rule', 'done']);
  each('realms', [['post', Q.POST]], ['title', 'free', o => o.line.map((t, i) => ['line[' + i + ']', t]), o => Object.entries(o.said).map(e => ['said.' + e[0], e[1]]), o => ['pay', 'known', 'ride', 'fight'].map(k => [k + '.line', o[k].line])]); const deep = (o, p) => Object.entries(o).flatMap(([k, v]) => typeof v === 'string' ? [[p + k, v]] : deep(v, p + k + '.')); each('realms', [['ledger', Q.SAID]], [o => deep(o, '')]); each('realms', [['strength', Q.STRENGTH.does]], Object.keys(Q.STRENGTH.does)); }
// ---- end of THE REALMS ----
// ---- THE DEATHS (added block): rulers and lords who die without you, and who follows (data/deaths.js). With their numbers filled in, deaths.test.js reads them as they are shown ----
if (DATA.deaths) { const Q = DATA.deaths, deep = (o, p) => Object.entries(o).flatMap(([k, v]) => typeof v === 'string' ? (/^(id|pic|stand|icon|hue|key)$/.test(k) ? [] : [[p + k, v]]) : v && typeof v === 'object' ? deep(v, p + k + '.') : []);
  each('deaths', Object.entries(Q.RULERS).map(([k, o]) => [o.who, o]), [o => deep(o, '')]); for (const k of ['BY', 'ROWS', 'RISK', 'SAID', 'SEAT', 'PARDON']) each('deaths', [[k, Q[k]]], [o => deep(o, '')]); }
// ---- end of THE DEATHS ----
// ---- THE WORK (added block): followers with work, and work in camp (data/work.js). The lines of gains are built by the rules: work.test.js reads them as they are shown ----
if (DATA.work) { const Q = DATA.work, deep = (o, p) => Object.entries(o).flatMap(([k, v]) => typeof v === 'string' ? (['icon', 'hue'].includes(k) ? [] : [[p + k, v]]) : v && typeof v === 'object' ? deep(v, p + k + '.') : []);
  each('work', Object.entries(Q.KINDS), ['name', 'short', 'line', 'did', 'out']); each('work', Object.entries(Q.CAMP), ['name', 'line']); each('work', Object.entries(Q.WHO), ['no']); each('work', [['said', Q.SAID], ['ask', Q.ASK], ['call', Q.CALL]], [o => deep(o, '')]); }
// ---- end of THE WORK ----
// ==== EXPANSION 3O begin: the Ordeals (data/stories/). Their form has a check of its own: check-stories.js ====
if (DATA.stories) { JSON.stringify(DATA.stories, (k, v) => { if (k === 'fight' && v && v.name) names.add(v.name.toLowerCase()); return v; });   // an enemy that a story calls by a name of its own
  const deep = (o, p) => Object.entries(o || {}).flatMap(([k, v]) => typeof v === 'string' ? (/(^|\.)(id|kind|hero|art|leaves|if|when|to|at|on|first|place|from|form|of|foe|fx|deck|zero)(\.|$)/.test(p + k) ? [] : [[p + k, v]]) : v && typeof v === 'object' && k !== 'fx' && k !== 'passage' && k !== 'out' && k !== 'win' && k !== 'yield' ? deep(v, p + k + '.') : []); each('ordeals', Object.entries(DATA.stories), [X => deep(X, '')]); }
// ==== EXPANSION 3O end ====
// ---- THE LEDGER (added block): what anybody knows, and the words the ledger is written in (data/ledger.js) ----
{ const L = require('./ledger.js'), know = o => (o.know || []).map((k, i) => ['know[' + i + ']', k[1]]);
  each('ledger', L.REALMS.map(r => [r.name, r]), ['say']); each('ledger', L.REALMS.flatMap(r => [r.ruler, ...r.folk]).map(p => [p.name, p]), ['what', 'line', know]); each('ledger', L.QUARRELS.map(q => [q.over, q]), ['line']);
  each('ledger', L.PAST.map(p => [p[0] + ' years ago', p]), [1]); each('ledger', [['DID', L.DID]], Object.keys(L.DID)); }
// ---- end of THE LEDGER ----
// ---- the report ----
let faults = 0; for (const group of Object.keys(out).sort()) { if (only.length && !only.includes(group)) continue; const L = out[group].filter(x => WARN || x.kind === 'fault'), f = out[group].filter(x => x.kind === 'fault').length, w = out[group].length - f; faults += f;
  console.log(`\n${group}: ${f} faults, ${w} warnings`); for (const x of ALL ? L : L.slice(0, 40)) console.log(`  ${x.kind === 'fault' ? 'FAULT' : 'look '} ${x.where}: ${x.msg}`); if (!ALL && L.length > 40) console.log(`  … and ${L.length - 40} more (--all shows them)`); }
if (!Object.keys(out).length) console.log('No faults.'); console.log(`\n${faults} faults in the groups shown.`); process.exit(faults ? 1 : 0);
