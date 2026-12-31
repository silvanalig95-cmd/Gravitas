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
for (const [id, f] of Object.entries(DATA.foes)) add('enemy', id, 'figure', f.rival ? 'rivals' : /^h-/.test(id) ? 'pursuers' : 'enemies', f.name, { line: f.line, role: f.role, several: !!f.plural, band: f.band || undefined, natures: f.natures, habit: f.habit, plays: f.plays, where: where[id] || [], cards: f.deck.map(d => C[d[0]] ? C[d[0]].name : d[0]) });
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
for (const k of Object.values(C)) { if (!k.kind || (k.pic && !k.ownPic)) continue; const by = playedBy(k), f = by.length === 1 ? FO[by[0]] : null, [group, school] = k.kind === 'trophy' ? ['cards-trophies', 'Trophies with a painting of their own (not shown in the game: a trophy carries the enemy’s picture)'] : f ? (f.rival ? ['cards-rivals', 'Rivals, their signatures'] : /^h-/.test(by[0]) ? ['cards-pursuers', 'Pursuers, their signatures'] : ROLE[f.role] || ROLE.ordinary) : ['cards-foe-common', 'Enemies, the common stock'];
  add('card', k.id, 'card', group, k.name, { type: k.type, rarity: k.tier, school, does: plain(k.text), flavour: k.flavour || undefined, playedBy: by.slice(0, 5).map(b => 'enemy/' + b), of: k.kind === 'trophy' && by[0] ? 'What ' + FO[by[0]].name + ' leaves when beaten' : undefined,
    comesAfter: before[k.id] ? before[k.id].map(b => C[b].name + ' (the round before)').join(', ') : undefined, prepares: k.wind && C[k.wind] ? C[k.wind].name : undefined, alsoATrophy: (twin[k.id] || []).some(t => t.kind === 'trophy') ? true : undefined, placeholderMotif: k.art }); }
// ---- the people one meets: at an event, or keeping a service in a town ----
const people = {}; const meet = (who, where) => { if (who) (people[who] = people[who] || []).push(where); };
for (const s of Object.values(DATA.services)) meet(s.who, 'keeps ' + s.name); for (const e of Object.values(DATA.events)) meet(e.who, 'in the event "' + e.name + '"');
for (const [id, at] of Object.entries(people)) add('figure', id, 'person', 'people', id.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()), { met: at });
// ---- KEEPERS (added block): the keepers of the services and the strangers of a town, each a person of their own (play/game/data/keepers.js, strangers.js).
// Painted as the people one meets are: from the waist up. `standIn` is the picture the game shows in their place until theirs is painted.
for (const k of (DATA.keepers || {}).KEEPERS || []) add('figure', k.pic, 'person', 'keepers', 'The ' + k.title, { line: k.line, trade: ((DATA.keepers.TRADES[k.sort] || {}).name) || k.sort, is: k.sex === 'w' ? 'a woman' : 'a man', twist: plain(k.twist), wants: plain(k.wants), standIn: k.stand ? 'figure/' + k.stand : undefined });
// the people who hand out jobs in the Gauntlet (play/game/data/road.js)
for (const a of (DATA.road || {}).ASKERS || []) add('figure', a.pic, 'person', 'keepers', 'The ' + a.title, { line: a.line, trade: 'Hands out a job by the road, in the Gauntlet', is: a.sex === 'w' ? 'a woman' : 'a man', standIn: a.stand ? 'figure/' + a.stand : undefined });
for (const s of (DATA.strangers || {}).STRANGERS || []) if (!s.back || s.kin) /* EXPANSION 4D: a second meeting has the picture of the first */ add('figure', s.pic, 'person', 'strangers', 'The ' + s.title, { line: s.line, met: ['a stranger in a town, met by luck'], is: s.sex === 'w' ? 'a woman' : 'a man', offers: s.offer.label + ': ' + plain(s.offer.text).replace(/\n/g, ' / '), standIn: s.stand ? 'figure/' + s.stand : undefined });
// ---- THE LEDGER (added line): the rulers of the realms, shown in the ledger (play/game/data/ledger.js). The Barrow King is an enemy and has his picture there.
for (const r of require('../../../play/game/data/ledger.js').REALMS) if (r.ruler.pic) add('figure', r.ruler.pic, 'person', 'rulers', r.ruler.name, { line: r.ruler.line, realm: r.name, is: r.ruler.what, known: r.ruler.know.map(k => (k[0] ? k[0] + ' years ago: ' : '') + k[1]), standIn: r.ruler.stand ? 'figure/' + r.ruler.stand : undefined });
// ---- THE ROAD (added block): the people on the road (play/game/data/wanderers.js). The rivals are enemies and have their pictures there, in the groups "rivals" and "cards-rivals".
for (const p of (DATA.wanderers || {}).PEOPLE || []) add('figure', 'road-' + p.id, 'person', 'road', p.name + ', ' + p.what, { line: p.line, goes: p.way, says: p.voice, offers: Object.values(p.asks).map(a => a.name + ': ' + a.line), standIn: p.look || 'figure/' + p.stand });
// ---- THE WAYS (added block): the leads (play/game/data/leads.js): whoever knows more, and the place itself, which is on no chart. The pursuers are enemies and have their pictures there, in the group "pursuers".
for (const l of (DATA.leads || {}).LEADS || []) { const s = l.steps[0]; add('figure', 'lead-' + l.id, 'person', 'leads', s.who.replace(/^./, c => c.toUpperCase()), { line: s.line, knows: l.name, says: s.says, standIn: 'figure/' + s.stand });
  add('place', 'lead-' + l.id, 'scene', 'leads', l.name, { line: l.line, choices: l.opts.map(o => o.name + ': ' + o.line), standIn: l.art }); }
// ---- THE REALMS (added block): the seat of a beaten lord, and the wardens of each realm at their rope (play/game/data/realms.js). Until they are painted the game shows the seat itself, and one of the soldiers.
if (DATA.realms) { const R6 = DATA.realms, RL = require('../../../play/game/data/ledger.js').REALMS; add('place', 'empty-seat', 'scene', 'realms', R6.SEAT.title, { line: R6.SEAT.line, choices: ['crown', 'rival', 'folk', 'none'].map(k => R6.SEAT[k].name.replace('{realm}', 'a realm') + ': ' + R6.SEAT[k].line[0]), standIn: 'site/lord' });
  R6.WARDEN_PICS.forEach((p, i) => add('figure', p, 'person', 'realms', 'Wardens of ' + RL.find(r => r.id === i).name, { line: R6.POST.line[i % R6.POST.line.length], realm: RL.find(r => r.id === i).name, choices: ['pay', 'known', 'ride', 'fight'].map(k => R6.POST[k].name + ': ' + R6.POST[k].line) })); }
// ---- THE DEATHS (added block): whoever follows a dead ruler (play/game/data/deaths.js). Until they are painted the ledger shows a figure of the game that is near to them.
for (const [r, x] of Object.entries((DATA.deaths || {}).RULERS || {})) { const RL = require('../../../play/game/data/ledger.js').REALMS.find(q => q.id === +r); for (const N of [x.next, x.other].filter(Boolean)) add('figure', N.pic, 'person', 'deaths', N.name, { line: N.line, realm: RL.name, is: N.what, follows: x.who, rule: x.rule.name, standIn: 'figure/' + N.stand }); }
// ---- the events ----
for (const e of Object.values(DATA.events)) add('event', e.id, 'scene', 'events', e.name, { line: e.line, text: e.text, who: e.who ? 'figure/' + e.who : undefined, fits: e.fits, choices: (e.options || []).map(o => o.label) });
// ==== EXPANSION 3O begin: a picture for each Ordeal (play/game/data/stories/). The panel shows it small, or does without ====
for (const X of Object.values(DATA.stories || {})) if (X.art) add('event', X.art.split('|')[0], 'scene', 'ordeals', X.title, { asks: X.asks, first: X.steps[X.first].goal });
// ==== EXPANSION 3O end ====
// ==== EXPANSION 4E begin: what happens on the way in the Gauntlet (play/game/data/x4e.js). Without a picture the sheet is drawn without one ====
for (const [id, name, text, choices] of require('../../../play/game/data/x4e.js').PICTURES) add('event', id, 'scene', 'gauntlet', name, { text, choices });
// ==== EXPANSION 4E end ====
// ---- the kinds of sites on the map (the signs of ui/map-view.js), and the full screens ----
const SITES = { village: ['A village', 'A few roofs and a well.'], town: ['A town', 'A market, an inn, and people who talk.'], city: ['A city', 'Walls, guilds, and everything for sale.'], healer: ['A healer', 'Health is restored here, at a price.'], rest: ['A place to rest', 'A roof and a fire.'],
  smith: ['A smith', 'Gear is made and mended here.'], trader: ['A trader', 'Wares are bought and sold here.'], trainer: ['A trainer', 'Cards are taught and bettered here.'], shrine: ['A shrine', 'A holy place by the way.'], cache: ['A cache', 'Something was left here.'], bridge: ['A bridge', 'The river is crossed here by a bridge.'],
  ford: ['A ford', 'The river is waded here.'], ferry: ['A ferry', 'A boat crosses the water here.'], pass: ['A pass', 'The way over the mountains.'], lord: ['A lord’s seat', 'The stronghold of the lord of a land.'], fight: ['A site held by enemies', 'You fight when you arrive.'], camp: ['Your camp', 'You sleep outside, a night or several, and something may find you.'] };
for (const [id, [name, line]] of Object.entries(SITES)) add('site', id, 'scene', 'sites', name, { line });
// ---- the places of the map. A place shows the first of these that is painted (ui/run-view.js, placePic): its own picture, site/<its name>, if it is one
// of a kind (it has a name: a city, a town, a village, the seat of a lord, a pass, a ferry, a bridge); the picture of its kind in that family of land,
// site/<kind>-<family>; the picture of its kind, site/<kind>, above. The names, lands and realms of the map are fixed. The small sites are dealt anew
// for every run, so which kinds stand in which lands is counted over a fixed set of deals (DEALS). The name in an id is cut as placePic cuts it.
const World = require('../../../play/game/world.js'), MAP = World.load(require('../../../play/game/data/world-map.js')), DEALS = 24, W0 = World.deal(MAP, 1, {});
const slugOf = t => String(t || '').toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''), GRADE = ['', 'quiet', 'dangerous', 'deadly'];
const picKind = s => s.kind === 'town' ? s.sub || 'town' : s.kind === 'service' || s.kind === 'crossing' ? s.sub : s.kind === 'elite' ? 'fight' : s.kind === 'fight' || s.kind === 'lord' || s.kind === 'cache' ? s.kind : null;
const country = l => { const p = DATA.places[l.kind] || {}; return { land: l.name, kindOfLand: p.name, family: p.family, looks: p.line, ground: l.biome, danger: GRADE[l.grade] || undefined }; };
const realmOf = s => { const r = W0.realms[s.realm]; return r ? { realm: r.name, ruler: r.ruler, capital: r.capital === s.id ? true : undefined } : {}; };
const ONE = { city: ['sites-cities', 'A city: walls, guilds, and everything for sale.'], town: ['sites-towns', 'A town: a market, an inn, and people who talk.'], village: ['sites-villages', 'A village: a few roofs and a well.'], lord: ['sites-seats', 'The seat of a lord: the stronghold of the lord of this land.'],
  pass: ['sites-crossings', 'A pass: the way over the mountains.'], ferry: ['sites-crossings', 'A ferry: a boat crosses the water here.'], bridge: ['sites-crossings', 'A bridge: the river is crossed here.'], ford: ['sites-crossings', 'A ford: the river is waded here.'] };
for (const s of W0.sites) { const k = s.name && picKind(s), one = k && ONE[k]; if (!one) continue; const l = W0.lands[s.land], foe = W0.lords[s.id] && DATA.foes[W0.lords[s.id]], seat = l.seat >= 0 && l.seat !== s.id ? W0.sites[l.seat] : null;
  add('site', slugOf(s.name), 'scene', one[0], s.name.replace(/^./, c => c.toUpperCase()), Object.assign({ what: one[1] }, country(l), realmOf(s), k === 'lord' ? { lord: foe ? foe.name + (foe.line ? ': ' + foe.line : '') : 'Another lord in every run, one of: ' + ((DATA.places[l.kind] || {}).wayout || []).map(f => DATA.foes[f] ? DATA.foes[f].name : f).join(', ') } : { lordOfThisLand: seat && seat.name ? 'sits at ' + seat.name : undefined }, { general: 'site/' + k + '-' + (DATA.places[l.kind] || {}).family })); }
const pairs = {}; for (let seed = 1; seed <= DEALS; seed++) { const W = seed === 1 ? W0 : World.deal(MAP, seed, {}); for (const s of W.sites) { const k = picKind(s), l = W.lands[s.land], p = DATA.places[l.kind]; if (!k || !SITES[k] || !p) continue; const x = pairs[k + '-' + p.family] = pairs[k + '-' + p.family] || { k, family: p.family, lands: new Set(), kinds: new Set(), grounds: new Set() }; x.lands.add(l.name); x.kinds.add(l.kind); x.grounds.add(s.biome); } }
for (const id of Object.keys(pairs).sort()) { const x = pairs[id]; add('site', id, 'scene', 'sites-by-land', SITES[x.k][0] + ' in ' + x.family + ' country', { what: SITES[x.k][0] + ': ' + SITES[x.k][1], family: x.family, kindsOfLand: [...x.kinds].map(q => DATA.places[q].name + ': ' + DATA.places[q].line), grounds: [...x.grounds].sort(), landsForExample: [...x.lands].slice(0, 6), general: 'site/' + x.k }); }
const SCREENS = { title: ['The title', 'The first thing one sees: the whole continent and one person before it. The name of the game stands in the upper middle.'], heroes: ['Choosing a character', 'Three people who set out. Large portraits stand in front of it.'], death: ['The end of a run', 'You are dead. What you did stands written in the middle.'], victory: ['A lord is beaten', 'The seat of a lord, empty.'] };
for (const [id, [name, line]] of Object.entries(SCREENS)) add('screen', id, 'screen', 'screens', name, { line });
// ---- nothing is left out ----
for (const k of Object.values(C)) if (!out.some(a => a.id === 'card/' + (k.pic || k.id))) throw new Error('No entry for the picture of the card ' + k.id + ' (' + k.name + ')');
const ids = new Set(); for (const a of out) { if (ids.has(a.id)) throw new Error('Two assets share the id ' + a.id); if (!/^[a-z]+\/[A-Za-z0-9_-]+$/.test(a.id)) throw new Error('An id that cannot be a file name: ' + a.id); ids.add(a.id); }
fs.writeFileSync(path.join(__dirname, 'assets.json'), JSON.stringify({ note: 'Written by make-assets.js from the game data. One entry for each picture the game can show. An id is "<kind>/<the game\'s id>" and names the finished file: art/final/<id>.jpg. `class` says how it is framed and sized (see style.json). `facts` is what the game says about the thing: read it before writing its prompt. `rarity` is 0 common, 1 uncommon, 2 rare, 3 legendary, 4 mythic. `belongsTo` names the gear or follower a bound card comes with.', assets: out }, null, 1) + '\n');
const n = {}; for (const a of out) n[a.group] = (n[a.group] || 0) + 1; console.log(out.length + ' assets: ' + Object.entries(n).map(([g, x]) => g + ' ' + x).join(', '));
