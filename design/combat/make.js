// Writes cards.md and opponents.md from catalogue.js, so the lists and the data cannot drift apart.
// Run: node design/combat/make.js
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./catalogue.js');
let F = null; try { F = require('../../play/road/fight.js'); } catch (e) { /* the catalogue stands without the game */ }

const TIER = ['Common', 'Uncommon', 'Rare', 'Burden'], TYPE = { attack: 'Attack', guard: 'Guard', trick: 'Trick', curse: 'Curse', companion: 'Companion', burden: 'Burden' };
const SCALE = { atk: 'Might', grd: 'Finesse', hex: 'Wits', comp: 'Presence', fear: 'Presence' };
const cards = Object.values(C.CARDS), foes = Object.values(C.FOES);
const cell = s => String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
const cost = c => c.cost == null ? '—' : String(c.cost);
const needs = c => c.needs ? Object.values(c.needs)[0] : '';

// ---- cards.md
let out = [];
const count = f => cards.filter(f).length;
out.push('# Cards', '');
out.push(`${cards.length} new cards, on top of the ${F ? Object.keys(F.CARDS).length : 36} already in \`play/road/fight.js\`. Written from \`catalogue.js\` by \`make.js\`: change the data, not this file.`, '');
out.push('## How to read this', '');
out.push('- **Cost** is Effort. You have 3 a round. A dash means the card cannot be played.');
out.push('- **Numbers are base numbers.** The game adds what the character adds, as it does today: the *Grows with* column says which attribute. Gear adds to the same numbers.');
out.push('- **★** marks the ' + count(c => c.best) + ' designs I would build first. They are picked for the decision they create, not for strength.');
out.push('- Words in the rules text such as Held, Unplayed, Foul, Oath, Litany, Thrown, Bleed and Fear are defined in [mechanics.md](mechanics.md). A card that uses a word from the second wave only works once that rule exists.');
out.push('- Nothing here has been played. Numbers are set by comparison with the cards in the game (Strike 7 for 1 Effort, Hew 18 for 2, Guard 7 for 1, Hex 4 for 1), and the notes say where I think a card is too strong.', '');
out.push('## Counts', '');
out.push('| | Common | Uncommon | Rare | Burden | All |', '|---|---|---|---|---|---|');
for (const t of Object.keys(TYPE)) { const row = [0, 1, 2, 3].map(i => count(c => c.type === t && c.tier === i)); out.push(`| ${TYPE[t]} | ${row.map(n => n || '').join(' | ')} | ${row.reduce((a, b) => a + b, 0)} |`); }
out.push(`| All | ${[0, 1, 2, 3].map(i => count(c => c.tier === i)).join(' | ')} | ${cards.length} |`, '');
out.push('Commons are thin, on purpose: a catalogue of ideas leans toward cards with a clause. A real set needs roughly as many plain Commons as everything else together, and most of those would be numbers variants of Strike and Guard.', '');

out.push('## The designs to build first', '');
out.push('| Card | Build | Cost | Text |', '|---|---|---|---|');
for (const c of cards.filter(c => c.best)) out.push(`| **${cell(c.name)}** | ${C.GROUPS[c.group].title} | ${cost(c)} | ${cell(c.text)} |`);
out.push('');

for (const g of Object.keys(C.GROUPS)) { const G = C.GROUPS[g], list = cards.filter(c => c.group === g); if (!list.length) continue;
  out.push(`## ${G.title}`, '', G.intro, '');
  const old = Object.keys(C.EXISTING).filter(id => C.EXISTING[id] === g);
  if (old.length && F) out.push(`Already in the game and filed here: ${old.map(id => F.CARDS[id] ? F.CARDS[id].name + (C.RETAG[id] ? ` (takes the word ${C.RETAG[id].map(k => C.KEYWORDS[k].name).join(', ')})` : '') : id).join(', ')}.`, '');
  const hasNeeds = list.some(c => c.needs);
  out.push(`| | Card | Kind | Cost | Text | Grows with |${hasNeeds ? ' Needs |' : ''} Note |`, `|---|---|---|---|---|---|${hasNeeds ? '---|' : ''}---|`);
  for (const c of list) out.push(`| ${c.best ? '★' : ''} | **${cell(c.name)}** | ${TYPE[c.type]}${c.tier < 3 ? ', ' + TIER[c.tier] : ''} | ${cost(c)} | ${cell(c.text)}${c.flavour ? ` *${cell(c.flavour)}*` : ''} | ${c.scales ? SCALE[c.scales] : ''} |${hasNeeds ? ` ${cell(needs(c))} |` : ''} ${c.note ? cell(c.note) : ''} |`);
  out.push(''); }
fs.writeFileSync(path.join(__dirname, 'cards.md'), out.join('\n'));

// ---- opponents.md
const STAGE = { 1: 'Early road trouble', 2: 'Mid threats', 3: 'Elite and pursuer class', 4: 'Late horrors' };
const STAGE_NOTE = { 1: 'The first ten turns. Each teaches one rule by being it.', 2: 'The middle of a life. Each punishes one habit.', 3: 'Things that come looking for you, or that sit at the end of an ambition.', 4: 'What is left when the turn count is high. Each one takes away something the deck relies on.' };
const body0 = f => Array.isArray(f.body) ? f.body[0] : f.bodyN[0];
const avg = f => { let a = 0, w = 0; for (const mv of f.moves) { a += mv.a0 * mv.w; w += mv.w; } return a / w; };
const big = f => Math.max(...f.moves.map(mv => mv.a0));
const nature = f => f.natures.map(n => C.KEYWORDS[n].name).concat(f.armour ? [`Armour ${f.armour}`] : [], f.band ? [`Band of ${f.band.men}, ${f.band.each} Body each`] : []);
out = [];
out.push('# Opponents', '');
out.push(`${foes.length} new opponents, beside the ${F ? Object.keys(F.FOES).length : 8} in \`play/road/fight.js\`. Written from \`catalogue.js\` by \`make.js\`.`, '');
out.push('## How to read this', '');
out.push('- **L** in a move is the enemy’s level, as in the game today: it rises with turns lived and roads travelled.');
out.push('- **The problem** is the one thing that makes this fight a different question from the others. If an opponent has no line there worth reading, it should be cut.');
out.push('- **Goaded** marks the move a Goad forces: the enemy’s plainest attack.');
out.push('- Words such as Spoil, Band, Armour, Counter, the Dead, Bodiless and Terms are defined in [mechanics.md](mechanics.md). Most opponents here need at least one rule that is not in the game yet; the table at the end says which.');
out.push('- Nothing here has been fought. The numbers are placed by comparison with the eight enemies in the game, using the table below.', '');
out.push('## Scale', '');
out.push('The average blow is what the enemy deals in a round at level 0 with no Guard against it. For the eight enemies in the game it is measured: their own move code, run for rounds 1 to 6 over 4000 fights each. For the new ones it is reckoned by hand from the move table, about three rounds in, weighing each move by how often it should come. It ignores everything interesting about the enemy and is only good for seeing that nobody is far out of line. A starting character has 20 to 26 Body, and a Wound comes at 7 lost in a round.', '', 'The new opponents sit a little under the old ones on raw blow, on purpose: each carries a rider (a burden, a theft, a clock) that the old ones mostly do not. Whether that trade is right is a question for play, not for this table.', '');
out.push('| Opponent | Stage | Body at level 0 | Body a level | Average blow | Biggest blow | Rounds of its Body in Strikes (7) |', '|---|---|---|---|---|---|---|');
for (const k of C.KNOWN) out.push(`| *${k.name}* (in the game) | ${k.stage} | ${k.body} | | ${k.avg.toFixed(1)} | ${k.big} | ${(k.body / 21).toFixed(1)} |`);
for (const f of foes) out.push(`| ${f.name} | ${f.stage} | ${Array.isArray(f.body) ? f.body[0] : cell(f.body)} | ${Array.isArray(f.body) ? f.body[1] : ''} | ${avg(f).toFixed(1)} | ${big(f)} | ${(body0(f) / 21).toFixed(1)} |`);
out.push('', 'The last column is how many rounds it takes to bring the enemy down with nothing but three Strikes a round and no Might: a floor for how long the fight lasts, to hold against the average blow.', '');
for (const s of [1, 2, 3, 4]) { out.push(`## ${STAGE[s]}`, '', STAGE_NOTE[s], '');
  for (const f of foes.filter(f => f.stage === s)) {
    out.push(`### ${f.name}`, '', `*${f.line}*`, '');
    out.push(`- **Body:** ${Array.isArray(f.body) ? `${f.body[0]}, and ${f.body[1]} more a level` : f.body}.`);
    const fearless = f.natures.includes('fearless') || f.natures.includes('dead');
    out.push(`- **Ends:** ${f.breakAt ? `breaks at ${f.breakAt} Body or less` : fearless ? 'never breaks' : 'does not break unless frightened'}; ${f.yields ? `takes a yield: ${f.yields}` : 'takes no yield.'}`);
    if (nature(f).length) out.push(`- **Nature:** ${nature(f).join('; ')}.`);
    if (f.terms) out.push(`- **Terms:** ${f.terms}`);
    out.push(`- **Habit:** ${f.habit}`);
    out.push(`- **The problem:** ${f.twist}`);
    out.push('', '| Move | Attack | Guard | What it does |', '|---|---|---|---|');
    for (const mv of f.moves) out.push(`| ${cell(mv.name)}${mv.plain ? ' *(goaded)*' : ''} | ${mv.atk ? cell(mv.atk) : '—'} | ${mv.guard == null ? '' : cell(mv.guard)} | ${cell(mv.text)} |`);
    out.push('', `- **Spoils:** ${f.ransom ? f.ransom + ' ' : ''}${f.spoils}`);
    if (f.note) out.push(`- **Note:** ${f.note}`);
    out.push(''); } }
out.push('## Wind-ups, and what it costs to spoil them', '');
out.push('To spoil a wind-up you must get through the Guard the enemy holds that round and then take the Spoil number from its Body. The last column is how many plain Strikes (7 each, less Armour, no Might) that is at level 0. Three is a whole round of Effort for a starting character; more than three means the wind-up cannot be spoiled without better cards, saved Effort, or a build made for it.', '');
out.push('| Opponent | Wind-up | Spoil | Guard that round | Armour | Strikes needed |', '|---|---|---|---|---|---|');
const gnum = (f, g) => g == null ? 0 : typeof g === 'number' ? g : /a (man|guard|singer|boy)/.test(g) && f.band ? parseInt(g, 10) * f.band.men : 0;
for (const f of foes) for (const mv of f.moves) if (mv.spoil) { const g = gnum(f, mv.guard); const per = mv.name === 'Raise' ? 2 : 1; out.push(`| ${f.name} | ${cell(mv.name)} | ${mv.spoil}${per > 1 ? ' over two rounds' : ''} | ${g}${per > 1 ? ' each round' : ''} | ${f.armour || ''} | ${Math.ceil((mv.spoil + g * per) / (7 - (f.armour || 0)))}${per > 1 ? ' over two rounds' : ''} |`); }
out.push('', '## What each opponent needs that the game does not have yet', '');
out.push('| Opponent | Needs |', '|---|---|');
const NEED = f => { const n = nature(f).map(x => x.replace(/ \d+$| of .*$/, '')); if (f.terms) n.push('Terms'); if (f.ransom) n.push('Ransom'); if (f.moves.some(mv => mv.spoil)) n.push('Spoil'); if (f.moves.some(mv => mv.counter)) n.push('Counter'); if (/even chance/.test(f.habit)) n.push('Two-faced moves'); return [...new Set(n)]; };
for (const f of foes) out.push(`| ${f.name} | ${NEED(f).join(', ') || 'nothing but its own habit'} |`);
out.push('');
fs.writeFileSync(path.join(__dirname, 'opponents.md'), out.join('\n'));
console.log(`cards.md: ${cards.length} cards, ${count(c => c.best)} marked. opponents.md: ${foes.length} opponents.`);
