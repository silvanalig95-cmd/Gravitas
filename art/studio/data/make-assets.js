// Writes assets.json: every picture the first production batch needs, with what the game says about the thing, for whoever writes its prompt.
// Run: node art/studio/data/make-assets.js   (after node play/game/data/build.js)
// An asset's id is "<kind>/<the game's id>", and the finished picture is the file art/final/<id>.jpg: card/strike -> art/final/card/strike.jpg.
// The first batch is what a run shows first and most: the characters and every enemy, the places, all gear and followers, and every card the
// player can hold. The enemies' own cards and the event scenes are the second batch.
'use strict';
const fs = require('fs'), path = require('path'), { DATA } = require('../../../play/game/data/game.js');
const plain = t => (t || '').replace(/\{[a-z](\d+)\}/g, '$1').replace(/\[(\d+)[+-]?\]/g, '$1').replace(/\*\*/g, '');
const out = [], add = (kind, id, cls, group, name, facts) => out.push({ id: kind + '/' + id, class: cls, group, name, facts });
const where = {}; for (const p of Object.values(DATA.places)) for (const [list, as] of [[p.gate, 'at the gate of'], [p.foes, 'inside'], [p.wayout, 'holds the way out of']]) for (const f of list || []) (where[f] = where[f] || []).push(as + ' ' + p.name);
const C = DATA.cards;
// ---- the three characters, then every enemy: whole figures ----
for (const [id, h] of Object.entries(DATA.heroes)) add('hero', id, 'figure', 'characters', h.name, { line: h.line, schools: h.schools.map(s => DATA.schools[s] ? DATA.schools[s].name : s), startsWith: h.deck.map(c => C[c] ? C[c].name : c).filter((n, i, a) => a.indexOf(n) === i) });
for (const [id, f] of Object.entries(DATA.foes)) add('enemy', id, 'figure', 'enemies', f.name, { line: f.line, role: f.role, several: !!f.plural, band: f.band || undefined, natures: f.natures, habit: f.habit, plays: f.plays, where: where[id] || [], cards: f.deck.map(d => C[d[0]] ? C[d[0]].name : d[0]) });
// ---- followers and gear: small squares ----
for (const [id, f] of Object.entries(DATA.followers)) add('follower', id, 'follower', 'followers', f.name, { line: f.line, does: plain(f.text), card: C[f.card] ? C[f.card].name + ': ' + plain(C[f.card].text) : undefined });
const boundTo = {}; for (const [id, g] of Object.entries(DATA.gear)) { if (g.card) boundTo[g.card] = 'gear/' + id; add('gear', id, 'item', 'gear', g.name, { slot: g.slot, rarity: g.tier, line: g.line, does: plain(g.text) }); }
for (const [id, f] of Object.entries(DATA.followers)) if (f.card) boundTo[f.card] = 'follower/' + id; for (const t of Object.values(DATA.traits)) if (t.card) boundTo[t.card] = 'the trait "' + t.name + '"';
// ---- places: a wide banner, and the ground a fight there is fought on ----
for (const [id, p] of Object.entries(DATA.places)) { const facts = { family: p.family, line: p.line, hint: p.hint, calledForExample: (p.names || []).slice(0, 4), locations: (p.locations || []).map(l => l.name).slice(0, 8) };
  add('place', id, 'place', 'places', p.name, facts); add('ground', id, 'background', 'grounds', p.name + ' (the ground of a fight there)', facts); }
// ---- every card the player can hold ----
const GROUP = { common: 'cards-common', burden: 'cards-common', bound: 'cards-bound' };
for (const k of Object.values(C)) { if (k.kind) continue; const school = DATA.schools[k.school];
  add('card', k.id, 'card', GROUP[k.school] || 'cards-' + k.school, k.name, { type: k.type, cost: k.cost == null ? undefined : k.cost, rarity: k.tier, school: school ? school.name : k.school, does: plain(k.text), flavour: k.flavour || undefined, belongsTo: boundTo[k.id], placeholderMotif: k.art }); }
const ids = new Set(); for (const a of out) { if (ids.has(a.id)) throw new Error('Two assets share the id ' + a.id); if (!/^[a-z]+\/[A-Za-z0-9_-]+$/.test(a.id)) throw new Error('An id that cannot be a file name: ' + a.id); ids.add(a.id); }
fs.writeFileSync(path.join(__dirname, 'assets.json'), JSON.stringify({ note: 'Written by make-assets.js from the game data. One entry for each picture of the first production batch. An id is "<kind>/<the game\'s id>" and names the finished file: art/final/<id>.jpg. `class` says how it is framed and sized (see style.json). `facts` is what the game says about the thing: read it before writing its prompt. `rarity` is 0 common, 1 uncommon, 2 rare, 3 legendary, 4 mythic. `belongsTo` names the gear or follower a bound card comes with.', assets: out }, null, 1) + '\n');
const n = {}; for (const a of out) n[a.group] = (n[a.group] || 0) + 1; console.log(out.length + ' assets: ' + Object.entries(n).map(([g, x]) => g + ' ' + x).join(', '));
