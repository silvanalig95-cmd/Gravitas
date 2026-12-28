// Checks the prompts in prompts/*.json against assets.json, style.json and WRITING.md, and can print the prompts as they are sent.
//   node art/studio/data/check-prompts.js [group ...] [id ...] [--show] [--strict] [--shots] [--plan]
// A fault breaks a rule for certain. A warning ("look") is a place to look at.
//   a group   (cards-common) shows that group only. An id (card/strike) shows that picture only.
//   --strict  an asset without a prompt is a fault.
//   --shots   the card rules in full: a card without a shot, without its plan (who, light) or without its school's thread is a fault,
//             and so is a group of cards that breaks the rules of the spread (WRITING.md, "Card pictures").
//   --show    prints each prompt as it is sent: "--show card/strike" prints that one.
//   --plan    prints the plan of each group of cards as a table: id, shot, who, light, name.
// How a prompt is put together (Core/PromptText.cs of the Studio does the same, and a test of the Studio compares the two): the trigger
// word, the frame, the mood, the line about the world, the line about the edges. The frame of a prompt is that of its shot when the
// prompt has a shot and its class has that shot (style.json: classes.<class>.shots.<shot>.frame); otherwise it is the frame of the class.
'use strict';
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, 'prompts');
const A = require('./assets.json').assets, ST = require('./style.json');
const args = process.argv.slice(2), flag = f => args.includes('--' + f), named = args.filter(a => !a.startsWith('--'));
const ids = named.filter(a => a.includes('/')), groups = named.filter(a => !a.includes('/'));
const SHOW = flag('show'), STRICT = flag('strict'), SHOTS = flag('shots'), PLAN = flag('plan');
let bad = 0; const fault = m => { bad++; console.log('  FAULT ' + m); }, warn = m => console.log('  look  ' + m), say = m => console.log('  ' + m);
const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k), words = t => t.trim().split(/\s+/).length;
const uniq = l => [...new Set(l)], found = (t, re) => uniq((t.match(new RegExp(re.source, 'gi')) || []).map(w => w.toLowerCase()));

// ---- the prompt files: every entry is a prompt, except those whose name begins with "_", which are notes (_thread: what a school keeps in common) ----
const P = {}, from = {}, notes = {};
for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort() : []) {
  let o; try { o = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { fault(`${f} is not valid JSON: ${e.message}`); continue; }
  for (const [id, p] of Object.entries(o)) { if (id.startsWith('_')) { (notes[f] = notes[f] || {})[id] = p; continue; } if (P[id]) fault(`${id} is in ${from[id]} and in ${f}`); P[id] = p; from[id] = f; }
}
const known = new Set(A.map(a => a.id)), allGroups = [...new Set(A.map(a => a.group))];
for (const id of Object.keys(P)) if (!known.has(id)) fault(`${from[id]}: "${id}" is no asset of assets.json`);
for (const g of groups) if (!allGroups.includes(g)) fault(`"${g}" is no group of assets.json (the groups: ${allGroups.join(', ')})`);
for (const id of ids) if (!known.has(id)) fault(`"${id}" is no asset of assets.json`);

// ---- the style: a class may have shots, each with a label and a frame of its own ----
for (const [name, c] of Object.entries(ST.classes)) for (const [s, shot] of Object.entries(c.shots || {})) {
  if (!shot || typeof shot.label !== 'string' || !shot.label.trim()) fault(`style.json: the shot "${s}" of the class "${name}" has no label`);
  if (!shot || typeof shot.frame !== 'string' || !shot.frame.includes('{subject}')) fault(`style.json: the frame of the shot "${s}" of the class "${name}" has no {subject}`);
  else if (shot.frame.includes('{setting}') !== c.frame.includes('{setting}')) fault(`style.json: the frame of the shot "${s}" of the class "${name}" and the frame of the class must both take a {setting}, or neither`);
}
const shotOf = (c, p) => typeof p.shot === 'string' && p.shot && own(c.shots, p.shot) && c.shots[p.shot] && typeof c.shots[p.shot].frame === 'string' && c.shots[p.shot].frame ? c.shots[p.shot] : null;
const frameOf = (c, p) => (shotOf(c, p) || c).frame;
const model = (a, p) => [ST.lora.trigger, frameOf(ST.classes[a.class], p).replace('{subject}', p.subject).replace('{setting}', p.setting || ''), p.mood, ST.world, ST.edge].join(' ');

// ---- the rules of every class (WRITING.md, rules 3, 4, 5, 7 and 12) ----
const BANNED = /\b(pictures?|images?|prints?|posters?|borders?|frames?|framed|cards?|illustrations?|drawings?|paintings?|woodcuts?|engravings?|etchings?|ink|dark fantasy|photo\w*|alone|isolated|inscriptions?|lettering|letters|written|writing|runes?|text|blank|plain background|white background)\b/i;
const SKYWORD = /\b(grey|gray|storm\w*|leaden|red|dusk|dawn|night|black|dark\w*|pale|yellow|ochre|violet|heavy|low|overcast|cloud\w*|rain\w*|snow\w*|fog\w*|mist\w*|moon\w*|star\w*|sunset|sunrise|evening|morning|winter|noon|afternoon|ash\w*|smok\w*|bruise\w*|iron|slate|amber|gold\w*|orange|green|blue|white-hot|sullen|dull|cold|warm|thin|bright|soft|late|early|mild|hard|clear)\b/i;

// ---- the rules of card pictures (WRITING.md, "Card pictures") ----
// who a shot may show. A shot that is not named here may show anybody.
const WHO = ['nobody', 'a hand', 'one', 'two', 'many'];
const SHOT_WHO = { detail: ['nobody', 'a hand'], thing: ['nobody'], trace: ['nobody'], place: ['nobody'], sign: ['nobody'], person: ['one'], back: ['one'], pair: ['two'], crowd: ['many'], through: ['nobody', 'one', 'two', 'many'], above: ['nobody', 'one', 'two', 'many'], below: ['nobody', 'one', 'two', 'many'] };
// the light of a card, and the words one of which says so in its texts
const LIGHT = {
  night: /\b(night|moon\w*|midnight|stars?|starlight)\b/i, dusk: /\b(dusk|twilight|sunset|afterglow|evening)\b/i, dawn: /\b(dawn|first light|sunrise|daybreak)\b/i,
  overcast: /\b(overcast|grey|gray|leaden|dull|haz[ey]\w*|flat)\b/i, storm: /\b(storm\w*|rain\w*|gale|thunder|lightning|hail|sleet|squall)\b/i,
  'low sun': /\b(low sun|low \w+ sun|evening|afternoon|morning|amber|gold\w*|long shadows?)\b/i, clear: /\b(clear|bright|sun\w*|daylight)\b/i,
  snow: /\b(snow\w*|ice|icy|frost\w*|frozen|winter)\b/i, fog: /\b(fog\w*|mist\w*)\b/i,
  fire: /\b(candle\w*|lamp\w*|lanterns?|torch\w*|hearth|fire\w*|embers?|forge|flames?|brazier)\b/i, window: /\b(windows?|door\w*|daylight|shaft|hatch)\b/i
};
const DARK = ['night', 'dusk'];
// wording the card rules forbid, each with the reason in WRITING.md: [what is wrong, the words, the shots it does not hold for]
const T = '(?:the|a|an|another|his|her|its|their)';
const FORBID = [
  ['hands', /\bhands\b|\bfists\b|\b(?:fingers?|fingertips?|knuckles?|thumbs?)\b/],
  ['a hand outside a detail', /\bhand\b(?!['’]s)|\bfist\b/, ['detail']],
  ['a counted limb', /\b(?:one|two|three|four|five|six|both|\d+)\s+(?:\w+\s+)?(?:fingers?|thumbs?|hands?|fists?|arms?|legs?|feet|foot|limbs?|knees?|elbows?|wrists?)\b/],
  ['things that touch', new RegExp([
    '\\btwo[- ]handed\\b', `\\bstrik(?:es|ing) ${T}\\b`, `\\b(?:meets?|meeting|met) ${T} (?:\\w+ )?(?:blade|edge|sword|spear|axe|shield)\\b`,
    '\\bblade (?:on|meeting|against|to) blade\\b', '\\b(?:edges?|blades?|swords?) (?:meeting|crossed|crossing|clashing)\\b', '\\bcrossed (?:swords|blades|spears)\\b', '\\bclash\\w*\\b',
    '\\bcrash(?:es|ed|ing)? (?:straight )?(?:down )?(?:on|onto|into|against)\\b', `\\b(?:lands?|landing|landed) (?:on|across|against) ${T}\\b`,
    '\\blocked\\b(?! (?:in|by|under) (?:the )?(?:ice|frost|snow)\\b)(?! (?:doors?|gates?|chests?|box|caskets?|shutters?)\\b)'].join('|'))],
  ['a weapon or a limb against a body', new RegExp(`\\b(?:into|through|across|onto|against|under) ${T} (?:\\w+ )?(?:chest|throat|neck|belly|flesh|body|ribs|heart|skull|shoulder|collar|thigh|knees?|forearm|wrist|jaw|hip)\\b`), ['sign']],
  ['a blow being struck', /\b(?:stabbing|slashing|hacking|cleaving|smashing|hammering|punching|kicking|grappling|wrestling|clutching|grabbing|throttling|choking|thrusting|swinging)\b/, ['sign']],
  ['a second body', /\b(?:foes?|enem(?:y|ies)|opponents?|attackers?|assailants?|victims?|victors?)\b|\bshadowed (?:foe|soldier|swordsman|spearman|knight|man|men|figures?|thrower|victor|brigand|raider|attackers?)\b/, ['pair', 'crowd']],
  ['a word that is painted as the blue knight', /\b(?:soldiers?|warriors?|fighters?|swordsm[ae]n|m[ae]n-at-arms|champions?)\b/],
  ['steel asked to be bright', /\b(?:bright|white|shining|gleaming|glittering) (?:blade|edge|steel|sword|point|spearhead|streak)\b|\blight runs? (?:along|down)\b|\bglints? on\b/]
];
const KNIGHT = /\b(?:knights?|plate armou?r|great helms?|visors?|gauntlet\w*)\b/;
const WEAPONS = { sword: /\b(?:long|short)?swords?\b|\bfalchions?\b/, axe: /\b(?:pole)?axes?\b|\bhatchets?\b|\bhalberds?\b/, spear: /\bspear(?:s|heads?)?\b|\bpikes?\b|\blances?\b|\bjavelins?\b/, mace: /\bmaces?\b|\bflails?\b|\bmauls?\b|\bwar hammers?\b|\bcudgels?\b|\bclubs?\b/, knife: /\bdaggers?\b|\bkni(?:fe|ves)\b|\bmisericords?\b/, bow: /\b(?:long|cross)?bows?\b|\barbalests?\b|\barrows?\b|\bbolts?\b|\bquarrels?\b/, scythe: /\bscythes?\b|\bsickles?\b/ };
const PEOPLE = /\b(?:man|men|woman|women|boys?|girls?|child|children|lads?|person|people|figures?|levy|levies|monks?|friars?|priests?|nuns?|pilgrims?|watchm[ae]n|sentr(?:y|ies)|serjeants?|sergeants?|captains?|pikem[ae]n|spearm[ae]n|archers?|riders?|horsem[ae]n|crowd|villagers?|peasants?|beggars?|travell?ers?|walkers?|sleepers?|defenders?|soldiers?|knights?|hands?|fists?)\b(?!['’]s)/;
const DRESS = /\b(?:wool\w*|linen|hood\w*|cloak\w*|habits?|gowns?|aprons?|tunics?|jacks?|jerkins?|doublets?|coats?|kirtles?|mail|hats?|caps?|coifs?|kerchiefs?|shawls?|mantles?|robe\w*|furs?|leather|sheepskin|rags|sackcloth|surcoats?|blankets?|shirts?|hose|veils?|cowls?|smocks?)\b/i;
const COLOUR = /\b(?:undyed|grey|gray|brown|rust\w*|red|black|white|blue|green|ochre|yellow|russet|madder|woad|bleached|dun|tawny|crimson|scarlet|violet|purple|bone|ash\w*|mud\w*|moss\w*|slate)\b/i;
// a card is painted four wide to three high: a tall upright thing needs something named beside it
const TALL = /\b(?:tall|upright|towers?|spires?|steeples?|poles?|masts?|pillars?|columns?|stakes?|posts?|gateposts?|gallows|gibbets?|pillory|ladders?)\b/, TALL_SHOTS = ['thing', 'trace', 'place', 'below', 'sign'];
const SIDES = /\b(?:either side|each side|both sides|one side|every side|side to side|to the left|to the right|on the left|on the right|beside|among|between|amid|flank\w*|a?round (?:it|him|her|them)|running away|going away|runs away)\b/i;

// what the card rules find in the wording of one card: a list of 'what is wrong: "the words"'
function wording(p, shot, knights) {
  const text = [p.subject, p.setting || '', p.mood].join(' . '), out = [];
  for (const [what, re, not] of FORBID) { if (shot && not && not.includes(shot)) continue; const w = found(text, re); if (w.length) out.push(`${what} (${w.map(x => `"${x}"`).join(', ')})`); }
  if (!knights) { const w = found(text, KNIGHT); if (w.length) out.push(`plate armour in a school that is not about knights (${w.map(x => `"${x}"`).join(', ')})`); }
  const seen = [p.subject, p.setting || ''].join(' . '), kinds = Object.keys(WEAPONS).filter(k => new RegExp(WEAPONS[k].source, 'i').test(seen));
  if (kinds.length > 1) out.push(`more than one kind of weapon or tool (${kinds.join(', ')})`);
  return out;
}

let missing = 0, done = 0; const begins = {};
for (const g of allGroups) {
  const all = A.filter(a => a.group === g), list = all.filter(a => !named.length || groups.includes(g) || ids.includes(a.id));
  if (!list.length) continue;
  const whole = list.length === all.length, have = list.filter(a => P[a.id]), cards = all[0].class === 'card';
  done += have.length; missing += list.length - have.length;
  console.log(whole ? `\n${g}: ${have.length} of ${all.length} written` : `\n${g}: ${list.map(a => a.id).join(', ')}`);
  if (have.length < list.length) { const m = list.filter(a => !P[a.id]).map(a => a.id); (STRICT ? fault : warn)('no prompt yet: ' + m.slice(0, 8).join(', ') + (m.length > 8 ? ` … and ${m.length - 8} more` : '')); }
  // a group of cards none of which has a shot is still written to the old rules: in a run over everything it gets one line, not one for each card
  const anyShot = cards && all.some(a => P[a.id] && P[a.id].shot != null), quiet = cards && !anyShot && !SHOTS && !named.length;
  const note = cards && have.length ? (notes[from[have[0].id]] || {})._thread : null, knights = !!(note && typeof note.people === 'string' && /\bknights?\b/i.test(note.people));
  const noShot = [], noPlan = []; let oldWording = 0;
  for (const a of have) {
    const p = P[a.id], c = ST.classes[a.class], at = a.id + ' (' + a.name + ')', shot = shotOf(c, p) ? p.shot : null, needs = frameOf(c, p).includes('{setting}');
    if (p.shot != null && !shot) fault(`${at}: the shot ${JSON.stringify(p.shot)} is not one of the class "${a.class}"` + (c.shots ? ` (${Object.keys(c.shots).join(', ')})` : ', which has no shots'));
    for (const k of ['subject', 'mood'].concat(needs ? ['setting'] : [])) if (typeof p[k] !== 'string' || !p[k].trim()) fault(`${at}: no ${k}`);
    if (typeof p.subject !== 'string' || typeof p.mood !== 'string' || (needs && typeof p.setting !== 'string')) continue;
    if (!needs && p.setting) fault(`${at}: a ${a.class} has no setting (its subject is the whole place)`);
    if (!/^[a-z]/.test(p.subject) || /[.!?]$/.test(p.subject.trim())) fault(`${at}: the subject begins with a small letter and has no full stop`);
    if (needs && (!/^[a-z]/.test(p.setting) || /[.!?]$/.test(p.setting.trim()))) fault(`${at}: the setting begins with a small letter and has no full stop`);
    if (!/^[A-Z]/.test(p.mood) || !/[.]$/.test(p.mood.trim())) fault(`${at}: the mood is a sentence with a capital and a full stop`);
    for (const k of ['subject', 'setting', 'mood']) { const t = p[k] || '', b = t.match(BANNED); if (b) fault(`${at}: the ${k} uses "${b[0]}"`); if (/["“”]/.test(t)) fault(`${at}: quotation marks in the ${k}`); }
    const text = [p.subject, p.setting || '', p.mood].join(' . ');
    if (a.class === 'follower' && /\b(feet|foot|boots?|shoes?|legs?|knees?|road|path|ground|floor|planted)\b/i.test(text)) warn(`${at}: a follower is seen from the waist up: nothing below the waist, nothing that reaches the ground`);
    for (const part of text.split(/[.,;:]/)) if (/\b(sky|skies)\b/i.test(part) && !SKYWORD.test(part.replace(/\b(sky|skies)\b/ig, ''))) fault(`${at}: a sky without its colour or weather ("${part.trim()}")`);
    const ws = words(p.subject), wt = needs ? words(p.setting) : 0, least = shot ? 8 : needs ? 10 : 18, most = shot ? 40 : needs ? 48 : 75;
    if (ws < least || ws > most) warn(`${at}: the subject has ${ws} words`); if (needs && (wt < 5 || wt > 40)) warn(`${at}: the setting has ${wt} words`); if (words(p.mood) > 26) warn(`${at}: the mood has ${words(p.mood)} words`);
    if (a.class === 'item' && /\b(room|hall|chapel|church|stable|field|forest|street|sky|distance|far)\b/i.test(p.setting)) warn(`${at}: gear is set on a near surface, not in a space ("${p.setting}")`);
    if (a.class === 'card' && /\b(his|her) face\b|\bportrait\b/i.test(text)) warn(`${at}: a card shows no recognisable hero`);
    const key = p.subject.toLowerCase().replace(/[^a-z ]/g, '').split(' ').slice(0, 7).join(' '); if (begins[key]) warn(`${at}: begins like ${begins[key]}`); else begins[key] = a.id;
    if (a.class === 'card') {
      // the wording
      const w = wording(p, shot, knights); if (w.length) { if (quiet) oldWording++; else warn(`${at}: the card rules forbid: ${w.join('; ')}`); }
      // the plan of the card: its shot, who is seen, its light
      if (!shot) noShot.push(a.id);
      else {
        if (p.who == null || p.light == null) noPlan.push(a.id);
        if (p.who != null && !WHO.includes(p.who)) fault(`${at}: "who" is ${JSON.stringify(p.who)}; it is one of: ${WHO.join(', ')}`);
        else if (p.who != null && SHOT_WHO[shot] && !SHOT_WHO[shot].includes(p.who)) fault(`${at}: a ${shot} shows ${SHOT_WHO[shot].join(' or ')}, and "who" says "${p.who}"`);
        if (p.light != null && !own(LIGHT, p.light)) fault(`${at}: "light" is ${JSON.stringify(p.light)}; it is one of: ${Object.keys(LIGHT).join(', ')}`);
        else if (p.light != null) {
          if (!LIGHT[p.light].test(text)) warn(`${at}: the plan says the light is "${p.light}", and no word of the prompt says so`);
          if (p.light !== 'night' && /\b(night|moon\w*|midnight)\b/i.test(text)) warn(`${at}: the prompt speaks of night ("${text.match(/\b(night|moon\w*|midnight)\b/i)[0]}"), and the plan says the light is "${p.light}"`);
        }
        if (p.who === 'nobody') { const who = found(text, PEOPLE); if (who.length) warn(`${at}: "who" says nobody, and the prompt names ${who.map(x => `"${x}"`).join(', ')}`); }
        if (['one', 'two', 'many'].includes(p.who) && !(DRESS.test(text) && COLOUR.test(text))) warn(`${at}: a person without clothing and its colour: the model then paints the same blue knight`);
        if (TALL_SHOTS.includes(shot) && TALL.test(p.subject) && !SIDES.test(p.subject + ' . ' + p.setting)) warn(`${at}: a tall upright thing ("${p.subject.match(TALL)[0]}") in a field four wide to three high: say what is beside it, or choose another shot`);
      }
    }
    if (SHOW) console.log(`  ${a.id}  [${c.paint.join('x')}]\n    ${model(a, p)}`);
  }
  if (!cards) continue;
  const few = l => l.slice(0, 8).join(', ') + (l.length > 8 ? ` … and ${l.length - 8} more` : ''), must = SHOTS ? fault : warn;
  if (quiet) warn(`no card of the group has a shot yet: it is still written to the old rules` + (oldWording ? ` (${have.length === 1 ? 'its prompt asks' : `${oldWording} of its ${have.length} prompts ask`} for what the card rules forbid: name the group to list them)` : ''));
  if (noShot.length && anyShot) must(`no shot yet: ${few(noShot)}`);
  if (noPlan.length) must(`a shot, but not who is seen or the light: ${few(noPlan)}`);
  if (!whole) continue;
  // ---- the spread of the group: the cards in the order of assets.json, which is the order they are shown in ----
  const n = all.length, plan = all.map(a => { const p = P[a.id] || {}; return { a, shot: shotOf(ST.classes[a.class], p) ? p.shot : null, who: WHO.includes(p.who) ? p.who : null, light: own(LIGHT, p.light) ? p.light : null }; });
  if (PLAN) for (const r of plan) say(`${r.a.id.padEnd(22)}${(r.shot || '-').padEnd(9)}${(r.who || '-').padEnd(8)}${(r.light || '-').padEnd(10)}${r.a.name}`);
  const count = k => { const o = {}; for (const r of plan) if (r[k]) o[r[k]] = (o[r[k]] || 0) + 1; return Object.entries(o).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])); };
  const shots = count('shot'), who = count('who'), light = count('light'), of = (l, k) => (l.find(e => e[0] === k) || [k, 0])[1], line = l => l.map(e => `${e[0]} ${e[1]}`).join(', ');
  if (!shots.length) {
    // no plan to count: what the words of the old prompts say, as near as a machine reads it
    if (!quiet) must(n === 1 ? 'the card has no shot yet' : `none of the ${n} cards has a shot yet`);
    const read = { who: {}, light: {} }, order = ['night', 'dusk', 'dawn', 'snow', 'fog', 'storm', 'fire', 'window', 'low sun', 'overcast', 'clear'];
    for (const a of have) { const p = P[a.id], t = [p.subject, p.setting || '', p.mood].join(' . '), w = PEOPLE.test(t) ? 'a person or a hand' : 'nobody', l = order.find(k => (k === 'window' ? /\bwindows?\b|\bshaft of\b/i : LIGHT[k]).test(t)) || 'not said'; read.who[w] = (read.who[w] || 0) + 1; read.light[l] = (read.light[l] || 0) + 1; }
    const byCount = o => Object.entries(o).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
    say(`spread of shots:  none yet: the frame of the class on all ${have.length}`);
    say(`spread of who:    ${line(byCount(read.who))}  (read from the words)`);
    say(`spread of light:  ${line(byCount(read.light))}  (read from the words)`);
    continue;
  }
  const nobody = of(who, 'nobody'), dark = DARK.reduce((s, k) => s + of(light, k), 0), quarter = Math.floor(n / 4), third = Math.ceil(n / 3), darkMost = Math.floor(n / 3);
  say(`spread of shots:  ${line(shots)}`);
  say(`spread of who:    ${line(who)}  (nobody on ${nobody} of ${n})`);
  say(`spread of light:  ${line(light)}  (night and dusk on ${dark} of ${n})`);
  if (n < 8) { say('too few cards for the rules of the spread'); continue; }
  for (const [s, c] of shots) if (c > quarter) must(`the shot "${s}" is on ${c} of ${n} cards: no shot is on more than a quarter (${quarter})`);
  for (let i = 1; i < plan.length; i++) if (plan[i].shot && plan[i].shot === plan[i - 1].shot) must(`${plan[i - 1].a.id} and ${plan[i].a.id} are neighbours and both are "${plan[i].shot}"`);
  if (nobody < third) must(`nobody is seen on ${nobody} of ${n} cards: at least a third (${third}) show no person`);
  if (dark > darkMost) must(`night and dusk are on ${dark} of ${n} cards: at most a third (${darkMost})`);
  for (const [l, c] of light) if (c > quarter) must(`the light "${l}" is on ${c} of ${n} cards: no light is on more than a quarter (${quarter})`);
  if (n >= 12 && light.length < 5) must(`only ${light.length} kinds of light on ${n} cards: at least five`);
  for (let i = 1; i < plan.length; i++) if (plan[i].light && plan[i].light === plan[i - 1].light) warn(`${plan[i - 1].a.id} and ${plan[i].a.id} are neighbours in the same light ("${plan[i].light}")`);
  if (!note || ['things', 'people', 'places', 'light'].some(k => typeof note[k] !== 'string' || !note[k].trim())) must(`no thread: ${from[have[0].id]} begins with "_thread", which says what the school keeps in common (things, people, places, light)`);
}
// The exit code is set, and the program ends by itself: process.exit() would cut off whatever a slow reader of the output has not taken yet
// (the Studio's test reads all the prompts of --show through a pipe).
console.log(`\n${done} prompts written, ${missing} missing, ${bad} faults.`); process.exitCode = bad ? 1 : 0;
