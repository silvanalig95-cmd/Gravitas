// Every card a player can be offered has been looked at for what it needs (data/kin.js): node play/game/data/check-kin.js [--list]
// Complains about ids that do not exist, about a thing that no card brings, and about a card whose words name a condition while it stands in no list of kin.js.
'use strict';
require('./index.js'); const C = require('../fight.js').CARDS, { THINGS, FINE } = require('./kin.js'), bad = [], list = process.argv.includes('--list');
const mine = Object.keys(C).filter(id => { const K = C[id]; return K.type !== 'burden' && !K.bound && !K.enemy && !K.token && K.tier != null && !['bound', 'burden', 'trophy', 'enemy'].includes(K.school); }), told = new Set(FINE);
for (const id of FINE) if (!C[id]) bad.push(`FINE: no card ${id}`);
for (const t in THINGS) { const T = THINGS[t], brings = mine.filter(id => T.brings(C[id])); for (const id of T.needs.concat(T.more)) { told.add(id); if (!C[id]) bad.push(`${t}: no card ${id}`); else if (!mine.includes(id)) bad.push(`${t}: ${id} is no card a player is offered`); }
  for (const id of T.needs) if (T.more.includes(id)) bad.push(`${t}: ${id} stands in both lists`); if (brings.length < T.fed && t !== 'burdens') bad.push(`${t}: only ${brings.length} cards bring it`);
  if (list) console.log(`${T.name}: ${brings.length} bring it (${brings.map(id => C[id].name).join(', ')}); ${T.needs.length} need it, ${T.more.length} gain from it`); }
const asks = /for each|if you have|if the enemy has|if a |can only be played|if you lost|if you have lost|Order:|Follow-up|Raw:|Read:|Open:|Unmarked|next attack|first attack|Stance effect/i;
for (const id of mine) if (!told.has(id) && asks.test((C[id].text || '').replace(/\*\*/g, ''))) bad.push(`not looked at: ${id} (${C[id].name}): ${C[id].text}`);
if (bad.length) { console.log(bad.join('\n')); console.log(`${bad.length} complaints`); process.exitCode = 1; } else console.log(`${mine.length} cards, ${Object.keys(THINGS).length} things a deck can rest on: every card has been looked at.`);
