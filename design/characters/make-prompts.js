// Writes art/studio/data/prompts/characters.json: how every character of this folder is painted, and the wolves they turn into.
// Run: node design/characters/make-prompts.js        then: node art/studio/data/make-assets.js, node art/studio/data/check-prompts.js --strict
// The texts stand in list-*.js (look, setting, mood), in characters.js (WOLVES, shared by many) and in wolves-own.js. Change them there and run this again.
// How a figure is described: what the character is, what it does in the game (its two schools), and something out of its own deck or of what it may begin with: the weapon of its cards, an animal, a companion, a tool.
'use strict';
const fs = require('fs'), path = require('path'), P = require('./characters.js'), OWN = require('./wolves-own.js'), IN = require('../../play/game/data/index.js').data.pairs, LIST = P.LIST.filter(c => IN[c.id]);   // only those whose two schools are in the game
const out = { _thread: { school: 'The characters of the Gauntlet, one for every pair of schools, and the wolves they become. Written by design/characters/make-prompts.js; do not edit here.' } };
const stands = (look, where) => /\b(?:stand|standing|stands|running|at a run|sitting|perched|leaning|leaned|stepping|knee-deep)\b/.test(look + ' ' + where) ? where : 'standing ' + where;   // a figure stands: whole, from head to foot
for (const c of LIST) out['hero/' + c.id] = { subject: c.look, setting: stands(c.look, c.setting), mood: c.mood };
for (const c of LIST) if (c.wolf === 'own') { const w = OWN[c.id]; if (!w) throw new Error('no wolf for ' + c.id); out[`hero/${c.id}-wolf`] = { subject: w[0], setting: w[1], mood: w[2] }; }
for (const [k, w] of Object.entries(P.WOLVES)) out['hero/wolf-' + k] = { subject: w[1], setting: w[2], mood: w[3] };
for (const [k, w] of Object.entries(P.SKINS)) out['hero/skin-' + k] = { subject: w[1], setting: w[2], mood: w[3] };
const to = path.join(__dirname, '../../art/studio/data/prompts/characters.json'); fs.writeFileSync(to, JSON.stringify(out, null, 1) + '\n'); console.log(Object.keys(out).length - 1, 'prompts written');
