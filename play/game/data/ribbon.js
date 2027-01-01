// data/ribbon.js: what stands in the ribbon across the top of a fight, in as few signs as it takes. Read by ui/fight-view.js.
//   RULES  '<the name of a rule, as the game gives it>': [sign, short]. Conditions, laws, years, hardships, grounds, rules of a stretch
//   TERMS  '<a term of the fight (fight.js)>': value => [sign, short]. For whatever no rule with a name explains
// short: {body}, {guard}, {fight} (an attack), {card}, {effort}, {coin}, {hex}, {fear}, {nerve}, {burden} are signs; [+3] is a number that is good for you, [+3!] one that is bad, [3] neither.
//   $1, $2 … is the first, the second number in the text of the rule, without its sign: the ribbon never says another number than the rule.
// The whole rule stands under the pointer. ribbon.test.js says what has no short form.
(function (root) {
const RULES = {
  // ---- conditions ----
  'In the Dark': ['hidden', 'Enemy cards not shown'],
  'Chained Together': ['holding', 'No yielding, no breaking · enemy {fight} [+$1!]'],
  'The Breach': ['guard', '{guard} [+$1] a round · enemy {body} [+$2!]'],
  'Hold the Line': ['hourglass', 'Until round [$1] · enemy {fight} [+$3!]'],
  'Beside Someone': ['ally', 'Ally deals [$1] a round · enemy {body} [+$2!]'],
  'Quietly': ['card', 'You play [$1] {card} a round'],
  'Blood Price': ['holding', 'Never breaks · enemy {body} [+$1!]'],
  'On Hallowed Ground': ['g-holy', 'Your curses: enemy {body} [+$1!]'],
  'Trial by Combat': ['law', 'No yielding · enemy {body} [+$1!] {fight} [+$2!]'],
  'The Chosen Ground': ['guard', 'Enemy {guard} [+$1!] {body} [+$2!]'],
  'Knee-Deep': ['card', 'You draw [$1] {card} a round'],
  'After a Bad Night': ['burden', '{burden} in your first hand · enemy {fight} [+$5!]'],
  // ---- the years of a run ----
  'The Hungry Year': ['body', 'For each slain: {body} [+$1]'],
  'The Year of Castent’s War': ['effort', 'Round 1: {effort} [+$2] {card} [+$3] · from [$4]: enemy {card} [+$5!]'],
  'The Still Year': ['held', 'You keep your hand · draw [$2] {card}'],
  'The Year of Kervan’s Penny': ['coin', 'Prices a quarter lower'],
  'The Truce of Fulm': ['broken', 'Let go: {body} [+$1] {nerve} [+$2] · slay a broken one: {burden} [+1!]'],
  'The Year of Long Nights': ['hourglass', 'Two things at each camp'],
  'The Year of the Great Ebb': ['effort', 'Odd rounds {effort} [+$4] · even [-$8!]'],
  'The Year Without Summer': ['guard', '{guard} stays, up to [$1], on both sides'],
  // ---- late hardships ----
  'Rust': ['fight', 'Your first {fight} a round [-$1!]'],
  'The Bad Foot': ['card', 'Round 1: {card} [-$1!]'],
  'They Are Warned': ['guard', 'Enemy {guard} [+$1!]'],
  'A Price on Your Head': ['card', 'Rounds 1 and 2: enemy {card} [+$1!]'],
  'Bad Water': ['body', 'After the fight: {body} [-$1!]'],
  'What They Say About You': ['coin', 'Fights pay half'],
  'No Sleep': ['rest', 'Camps heal nothing'],
  'The Voice from Ulsk': ['hex', 'You start with {hex} [+$1!]'],
  // ---- the rules of a stretch ----
  'The First to Bleed': ['fight', 'First to take {body}: {fight} [$1] more'],
  'Ashes': ['spent', 'First card set aside · {card} [+$1]'],
  'Slow to Wake': ['hourglass', 'Rounds 1 and 2: enemy {card} [-$3] · from 5: [+$5!]'],
  'Ebb and Flood': ['effort', 'Odd rounds {effort} [+$4] · even [-$5!]'],
  'One Price for All': ['effort', 'Cards cost [$1] to [$2] {effort}'],
  'Nothing Falls at Once': ['guard', 'Half of all {guard} stays'],
  'Held Breath': ['hourglass', 'No attack in a round: next {fight} [$1] more'],
  'Turn and Turn About': ['change', 'Both sides: odd rounds {fight} [+$4] · even {guard} [+$5]'],
  'You Feel It Tomorrow': ['hourglass', 'Lost {body} is taken a round later'],
  'The Wounded Lord': ['body', 'The lord starts with [-$1%] {body}'],
  'The Fog': ['hidden', 'Round 1: {card} [+$2]'],
  'Three at the Gate': ['fight', 'Three enemies, {body} [-$1%] each'],
  'The Worst First': ['fight', 'The others are [$1] level lower'],
  'War': ['fight', 'Slain: your {fight} [+$1] · let go: lord’s {guard} [+$3!]'],
  'Fever': ['body', 'Enemy {body} [-$1%] · after round [$3]: {body} [-$2!]'],
  'Hunger': ['broken', 'Breaks at [$1%] · broken: no {coin}'],
  'The Fair': ['coin', 'Prices [-$1%]'],
  'Siege': ['guard', 'The lord is under siege'],
  'The Empty Seat': ['g-crown', 'An heir waits at the end'],
  // ---- the ground you chose ----
  'The Bridge': ['bridge', 'Both sides play [$1] {card} at most'],
  'The Slope': ['pass', 'Each side’s first {fight} [$1] more'],
  'The Reeds': ['ford', 'Round 1: no {fight} does damage'],
  'The Doorway': ['door', 'After the first, each {fight} [$1] less'],
  'The Stair': ['start', 'Enemy {card} [-$1] · you draw [-$2!]'],
  'The Low Wall': ['guard', 'Every {guard} card [$1] more'],
  // ---- what you are called ----
  'The Patient': ['held', 'Keep [1] card, {effort} [-$1]'],
  'The Butcher': ['skull', 'Slain: {body} [+$1] · gone: no {coin}'],
  'The Open Hand': ['favour', 'Let go: {body} [+$1] · else {coin} [-$2!]'],
  'The Early': ['card', 'Round 1: {card} [+$1] · round 2: [-$3!]'],
  'The Dreaded': ['fear', 'Enemy {fear} [+$1] {guard} [+$2!]'],
  'The Close Fist': ['coin', 'Prices a quarter lower · {coin} [-$1!]'],
  'Twice Buried': ['body', 'Once: [$1] {body} left, not death'],
  // ---- how you came ----
  'Call the enemy out': ['fight', '{coin} [+$1] · enemy {guard} [+$2!]'],
  'Come from behind': ['foul', 'Rounds 1 and 2: enemy {card} [-$1]']
};
const TERMS = {
  hand: n => ['card', `You draw [${n}] {card} a round`], startHand: l => ['card', `[${l.length}] chosen {card} first`], keepHand: () => ['held', 'You keep your hand'], maxPlays: n => ['card', `You play [${n}] {card} a round`], foeMax: n => ['card', `Enemy plays [${n}] {card} at most`],
  roundGuard: n => ['guard', `{guard} [+${n}] a round`], guard: n => ['guard', `{guard} [+${n}]`], allyHits: n => ['ally', `Ally deals [${n}] a round`], piles: () => ['card', 'Your piles carry over'],
  extraBody: n => ['body', `Enemy {body} [+${n}!]`], extraHit: n => ['fight', n < 0 ? `Enemy {fight} [${n}]` : `Enemy {fight} [+${n}!]`], breakMore: n => ['broken', `Breaks [${n}] {body} sooner`], noBreak: () => ['holding', 'Never breaks'], noYield: () => ['flag', 'No yielding'],
  foeGuard: n => ['guard', `Enemy {guard} [+${n}!]`], foeHeal: n => ['body', `Enemy {body} [+${n}!] a round`], curseHeals: n => ['hex', `Your curses: enemy {body} [+${n}!]`], deck: l => ['card', `Enemy deck {card} [+${l.length}!]`],
  idle: n => ['hourglass', `Enemy idle until round [${n + 1}]`], leaveAfter: n => ['hourglass', `Leaves after round [${n}]`], wounds: n => ['body', `Enemy {body} [-${n}]`], hidden: () => ['hidden', 'Enemy cards not shown'], foresee: n => ['eye', `You see [${n}] rounds ahead`],
  drawMore: n => ['card', n < 0 ? `{card} [${n}!] a round` : `{card} [+${n}] a round`], firstDraw: n => ['card', `Round 1: {card} [${n}!]`], firstLess: n => ['fight', `Your first {fight} a round [-${n}!]`], myHex: n => ['hex', `You start with {hex} [+${n}!]`], woundPart: n => ['body', `Enemy {body} [-${Math.round(n * 100)}%]`], ring: () => ['change', 'Attributes move each round'], drift: n => ['guard', 'Both sides’ {guard} changes'], wfTorch: () => ['change', 'No change of form'],
  less: n => ['body', `Enemy {body} [-${n}%]`], hex: n => ['hex', `Enemy {hex} [+${n}]`], fear: n => ['fear', `Enemy {fear} [+${n}]`], edge: n => ['fight', `Your {fight} [+${n}]`], trained: l => ['upgrade', `[${l.length}] {card} upgraded`],
  penance: n => ['body', `Each {fight}: {body} [-${n}!]`], foePenance: n => ['body', `Each enemy {fight}: its {body} [-${n}]`], pace: n => ['card', `Enemy {card} [+${n}!] a round`], lessAt: () => ['hourglass', 'Enemy {card} change by round'], quits: () => ['hourglass', 'Over at a quarter of {body}'],
  wfHide: () => ['claim', 'The Claim takes nothing, once'], wfCap: n => ['claim', `Claim [${n}] at most`], wfSpear: n => ['fight', `Your {fight} [+${n}] on beasts`], wfCoat: n => ['change', `Odd {fight} [+${n}] · even {guard} [+${n}]`], wfEvening: n => ['hourglass', `{fight} [-1!] · from round 4 [+${n}]`],
  wfSave: n => ['s-wolf', `Once: {body} [${n}] and a wolf`], wfThird: () => ['s-wolf', 'A wolf every third round'], wfRage: n => ['fight', `At half {body}: {fight} [+${n}]`], wfTides: n => ['change', `Both sides: odd rounds {fight} [+${n}] · even {guard} [+${n}]`], wfLate: () => ['hourglass', 'Lost {body} is taken a round later']
};
// the numbers of a text in their order, without signs: **2**, [+2!], 25%, and plain ones
const numbers = t => (String(t).replace(/<[^>]*>/g, ' ').match(/\d+/g) || []);
// [sign, short] of a rule by its name and text, or of a single term; null: none is written
const of = (name, rule) => { const r = RULES[name]; if (!r) return null; const n = numbers(rule); let whole = true; const s = r[1].replace(/\$(\d)/g, (_, i) => { if (n[i - 1] == null) whole = false; return n[i - 1]; }); return whole ? [r[0], s] : null; };
const ofTerms = t => { const l = Object.keys(t || {}).map(k => TERMS[k] && t[k] != null && t[k] !== false ? TERMS[k](t[k]) : null).filter(Boolean); return l.length ? [l[0][0], l.slice(0, 2).map(x => x[1]).join(' · ')] : null; };
const api = { RULES, TERMS, numbers, of, ofTerms };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RibbonData = api;
})(typeof self !== 'undefined' ? self : this);
