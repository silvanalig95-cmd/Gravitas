// Checks the prompts in prompts/*.json against assets.json and WRITING.md, and can print the prompts as they are sent.
//   node art/studio/data/check-prompts.js [group ...] [--show] [--strict]
// A fault breaks a rule for certain. A warning is a place to look at. --strict also counts an asset without a prompt as a fault.
'use strict';
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, 'prompts');
const A = require('./assets.json').assets, ST = require('./style.json'), args = process.argv.slice(2), groups = args.filter(a => !a.startsWith('--')), SHOW = args.includes('--show'), STRICT = args.includes('--strict');
const P = {}, from = {}; let bad = 0; const fault = m => { bad++; console.log('  FAULT ' + m); }, warn = m => console.log('  look  ' + m);
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort() : []) { let o; try { o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { fault(`${f} is not valid JSON: ${e.message}`); continue; }
  for (const [id, p] of Object.entries(o)) { if (id.startsWith('_')) continue; if (P[id]) fault(`${id} is in ${from[id]} and in ${f}`); P[id] = p; from[id] = f; } }
const known = new Set(A.map(a => a.id)); for (const id of Object.keys(P)) if (!known.has(id)) fault(`${from[id]}: "${id}" is no asset of assets.json`);
const BANNED = /\b(pictures?|images?|prints?|posters?|borders?|frames?|framed|cards?|illustrations?|drawings?|paintings?|woodcuts?|engravings?|etchings?|ink|dark fantasy|photo\w*|alone|isolated|inscriptions?|lettering|letters|written|writing|runes?|text|blank|plain background|white background)\b/i;
const SKY = /\b(sky|skies|daylight|day)\b/i, SKYWORD = /\b(grey|gray|storm\w*|leaden|red|dusk|dawn|night|black|dark\w*|pale|yellow|ochre|violet|heavy|low|overcast|cloud\w*|rain\w*|snow\w*|fog\w*|mist\w*|moon\w*|star\w*|sunset|sunrise|evening|morning|winter|noon|afternoon|ash\w*|smok\w*|bruise\w*|iron|slate|amber|gold\w*|orange|green|blue|white-hot|sullen|dull|cold|warm|thin|bright|soft|late|early|mild|hard|clear)\b/i;
const words = t => t.trim().split(/\s+/).length, model = (a, p) => { const c = ST.classes[a.class]; return [ST.lora.trigger, c.frame.replace('{subject}', p.subject).replace('{setting}', p.setting || ''), p.mood, ST.world, ST.edge].join(' '); };
const seen = {}; let missing = 0, done = 0;
for (const g of [...new Set(A.map(a => a.group))]) { if (groups.length && !groups.includes(g)) continue; const list = A.filter(a => a.group === g), have = list.filter(a => P[a.id]); done += have.length; missing += list.length - have.length;
  console.log(`\n${g}: ${have.length} of ${list.length} written`); if (have.length < list.length) { const m = list.filter(a => !P[a.id]).map(a => a.id); (STRICT ? fault : warn)('no prompt yet: ' + m.slice(0, 8).join(', ') + (m.length > 8 ? ` … and ${m.length - 8} more` : '')); }
  for (const a of have) { const p = P[a.id], c = ST.classes[a.class], needs = c.frame.includes('{setting}'), at = a.id + ' (' + a.name + ')';
    for (const k of ['subject', 'mood'].concat(needs ? ['setting'] : [])) if (typeof p[k] !== 'string' || !p[k].trim()) fault(`${at}: no ${k}`);
    if (typeof p.subject !== 'string' || typeof p.mood !== 'string' || (needs && typeof p.setting !== 'string')) continue;
    if (!needs && p.setting) fault(`${at}: a ${a.class} has no setting (its subject is the whole place)`);
    if (!/^[a-z]/.test(p.subject) || /[.!?]$/.test(p.subject.trim())) fault(`${at}: the subject begins with a small letter and has no full stop`);
    if (needs && (!/^[a-z]/.test(p.setting) || /[.!?]$/.test(p.setting.trim()))) fault(`${at}: the setting begins with a small letter and has no full stop`);
    if (!/^[A-Z]/.test(p.mood) || !/[.]$/.test(p.mood.trim())) fault(`${at}: the mood is a sentence with a capital and a full stop`);
    for (const k of ['subject', 'setting', 'mood']) { const t = p[k] || '', b = t.match(BANNED); if (b) fault(`${at}: the ${k} uses "${b[0]}"`); if (/["“”]/.test(t)) fault(`${at}: quotation marks in the ${k}`); }
    const all = [p.subject, p.setting || '', p.mood].join(' . ');
    if (a.class === 'follower' && /\b(feet|foot|boots?|shoes?|legs?|knees?|road|path|ground|floor|planted)\b/i.test(all)) warn(`${at}: a follower is seen from the waist up: nothing below the waist, nothing that reaches the ground`); for (const part of all.split(/[.,;:]/)) if (/\b(sky|skies)\b/i.test(part) && !SKYWORD.test(part.replace(/\b(sky|skies)\b/ig, ''))) fault(`${at}: a sky without its colour or weather ("${part.trim()}")`);
    const ws = words(p.subject), wt = needs ? words(p.setting) : 0; if (ws < (needs ? 10 : 18) || ws > (needs ? 48 : 75)) warn(`${at}: the subject has ${ws} words`); if (needs && (wt < 5 || wt > 40)) warn(`${at}: the setting has ${wt} words`); if (words(p.mood) > 26) warn(`${at}: the mood has ${words(p.mood)} words`);
    if (a.class === 'item' && /\b(room|hall|chapel|church|stable|field|forest|street|sky|distance|far)\b/i.test(p.setting)) warn(`${at}: gear is set on a near surface, not in a space ("${p.setting}")`);
    if (a.class === 'card' && /\b(his|her) face\b|\bportrait\b/i.test(all)) warn(`${at}: a card shows no recognisable hero`);
    const key = p.subject.toLowerCase().replace(/[^a-z ]/g, '').split(' ').slice(0, 7).join(' '); if (seen[key]) warn(`${at}: begins like ${seen[key]}`); else seen[key] = a.id;
    if (SHOW) console.log(`  ${a.id}  [${c.paint.join('x')}]\n    ${model(a, p)}`); } }
console.log(`\n${done} prompts written, ${missing} missing, ${bad} faults.`); process.exit(bad ? 1 : 0);
