// Writes assets.json: every picture the game can show, with what the game says about the thing, for whoever writes its prompt.
// Run: node art/studio/data/make-assets.js   (after node play/game/data/build.js)
// An asset's id is "<kind>/<the game's id>", and the finished picture is the file art/final/<id>.jpg: card/strike -> art/final/card/strike.jpg.
// Everything the game shows has an entry: the characters, every enemy, the people one meets, the places, the sites of the map, the events, all
// gear and followers, every card the player can hold, every card an enemy plays, and the full screens. Two cards of one name (an enemy's
// signature and the trophy it leaves) share one picture: the data says so (`pic`). The check at the end finds a card that has none.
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
// ---- every card an enemy plays, and the trophies that have a name of their own ----
const FO = DATA.foes, users = id => Object.keys(FO).filter(f => FO[f].deck.some(d => d[0] === id) || (FO[f].hand || []).includes(id) || (FO[f].adds || []).some(d => d[1] === id)), before = {};
for (const k of Object.values(C)) if (k.wind && k.wind !== k.id) (before[k.wind] = before[k.wind] || []).push(k.id);
const playedBy = (k, seen) => { if (k.of) return [].concat(k.of); const u = users(k.id); if (u.length || (seen || []).includes(k.id)) return u; return [...new Set((before[k.id] || []).flatMap(b => playedBy(C[b], (seen || []).concat(k.id))))]; };
const ROLE = { ordinary: ['cards-foe-ordinary', 'Enemies, signatures of the ordinary'], gatekeeper: ['cards-foe-gatekeeper', 'Enemies, signatures of the gatekeepers'], boss: ['cards-foe-boss', 'Enemies, signatures of the bosses'] };
const twin = {}; for (const k of Object.values(C)) if (k.pic) (twin[k.pic] = twin[k.pic] || []).push(k);
for (const k of Object.values(C)) { if (!k.kind || k.pic) continue; const by = playedBy(k), f = by.length === 1 ? FO[by[0]] : null, [group, school] = k.kind === 'trophy' ? ['cards-trophies', 'Trophies with a name of their own'] : f ? ROLE[f.role] || ROLE.ordinary : ['cards-foe-common', 'Enemies, the common stock'];
  add('card', k.id, 'card', group, k.name, { type: k.type, rarity: k.tier, school, does: plain(k.text), flavour: k.flavour || undefined, playedBy: by.slice(0, 5).map(b => 'enemy/' + b), of: k.kind === 'trophy' && by[0] ? 'What ' + FO[by[0]].name + ' leaves when beaten' : undefined,
    comesAfter: before[k.id] ? before[k.id].map(b => C[b].name + ' (the round before)').join(', ') : undefined, prepares: k.wind && C[k.wind] ? C[k.wind].name : undefined, alsoATrophy: (twin[k.id] || []).some(t => t.kind === 'trophy') ? true : undefined, placeholderMotif: k.art }); }
// ---- the people one meets: at an event, or keeping a service in a town ----
const people = {}; const meet = (who, where) => { if (who) (people[who] = people[who] || []).push(where); };
for (const s of Object.values(DATA.services)) meet(s.who, 'keeps ' + s.name); for (const e of Object.values(DATA.events)) meet(e.who, 'in the event "' + e.name + '"');
for (const [id, at] of Object.entries(people)) add('figure', id, 'person', 'people', id.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()), { met: at });
// ---- the events ----
for (const e of Object.values(DATA.events)) add('event', e.id, 'scene', 'events', e.name, { line: e.line, text: e.text, who: e.who ? 'figure/' + e.who : undefined, fits: e.fits, choices: (e.options || []).map(o => o.label) });
// ---- the kinds of sites on the map (the signs of ui/map-view.js), and the full screens ----
const SITES = { village: ['A village', 'A few roofs and a well.'], town: ['A town', 'A market, an inn, and people who talk.'], city: ['A city', 'Walls, guilds, and everything for sale.'], healer: ['A healer', 'Health is restored here, at a price.'], rest: ['A place to rest', 'A roof and a fire.'],
  smith: ['A smith', 'Gear is made and mended here.'], trader: ['A trader', 'Wares are bought and sold here.'], trainer: ['A trainer', 'Cards are taught and bettered here.'], shrine: ['A shrine', 'A holy place by the way.'], cache: ['A cache', 'Something was left here.'], bridge: ['A bridge', 'The river is crossed here by a bridge.'],
  ford: ['A ford', 'The river is waded here.'], ferry: ['A ferry', 'A boat crosses the water here.'], pass: ['A pass', 'The way over the mountains.'], lord: ['A lord’s seat', 'The stronghold of the lord of a land.'], fight: ['A site held by enemies', 'You fight when you arrive.'], camp: ['Your camp', 'You sleep outside, a night or several, and something may find you.'] };
for (const [id, [name, line]] of Object.entries(SITES)) add('site', id, 'scene', 'sites', name, { line });
const SCREENS = { title: ['The title', 'The first thing one sees: the whole continent and one person before it. The name of the game stands in the upper middle.'], heroes: ['Choosing a character', 'Three people who set out. Large portraits stand in front of it.'], death: ['The end of a run', 'You are dead. What you did stands written in the middle.'], victory: ['A lord is beaten', 'The seat of a lord, empty.'] };
for (const [id, [name, line]] of Object.entries(SCREENS)) add('screen', id, 'screen', 'screens', name, { line });
// ---- nothing is left out ----
for (const k of Object.values(C)) if (!out.some(a => a.id === 'card/' + (k.pic || k.id))) throw new Error('No entry for the picture of the card ' + k.id + ' (' + k.name + ')');
const ids = new Set(); for (const a of out) { if (ids.has(a.id)) throw new Error('Two assets share the id ' + a.id); if (!/^[a-z]+\/[A-Za-z0-9_-]+$/.test(a.id)) throw new Error('An id that cannot be a file name: ' + a.id); ids.add(a.id); }
fs.writeFileSync(path.join(__dirname, 'assets.json'), JSON.stringify({ note: 'Written by make-assets.js from the game data. One entry for each picture the game can show. An id is "<kind>/<the game\'s id>" and names the finished file: art/final/<id>.jpg. `class` says how it is framed and sized (see style.json). `facts` is what the game says about the thing: read it before writing its prompt. `rarity` is 0 common, 1 uncommon, 2 rare, 3 legendary, 4 mythic. `belongsTo` names the gear or follower a bound card comes with.', assets: out }, null, 1) + '\n');
const n = {}; for (const a of out) n[a.group] = (n[a.group] || 0) + 1; console.log(out.length + ' assets: ' + Object.entries(n).map(([g, x]) => g + ' ' + x).join(', '));
