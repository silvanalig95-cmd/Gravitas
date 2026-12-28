#!/usr/bin/env node
// Writes previews-data.js: a snapshot of the real content the six preview sheets show (?s=p-school … p-pipeline).
//   node drafts/table/make-previews-data.js
// It only reads the data files and writes previews-data.js beside itself. Run it again when the data has moved on.
// A file that is missing or does not load is noted in the output, and the sheet that needs it falls back as said below.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const notes = [];
function load(file, quiet) { const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) { if (!quiet) notes.push(file + ': not there'); return null; }
  try { delete require.cache[require.resolve(full)]; return require(full); } catch (e) { notes.push(file + ': does not load (' + String(e.message).split('\n')[0] + ')'); return null; } }
const pics = dir => { try { return new Set(fs.readdirSync(path.join(ROOT, dir)).map(f => f.replace(/\.png$/, ''))); } catch (e) { return new Set(); } };
const EMBLEMS = pics('art/cards'), FIGURES = pics('art/figures'), ITEMS = pics('art/items/common'), BANNERS = pics('play/road/img');

// ---- the card language of design/cards and play/game/EFFECTS.md, turned into the markup of drafts/table/cards.js
// {a7} {g7} {h4} {c5} {f6}: numbers that grow with the character. [4]: a fixed number. Both are drawn as plain numbers here.
const num = t => String(t).replace(/\{[a-z](\d+)\}/g, '[$1]');
const TRAIT = [['Held', /(^|\s)\*\*Held\*\*\.(?=\s|$)/], ['Once in a fight', /(^|\s)\*\*Once in a fight\*\*\.(?=\s|$)/]];
// A word about the card itself gets the traits line of the frame, as in the approved drafts, and leaves the rules text.
function words(text) { let t = num(text); const traits = [];
  for (const [name, re] of TRAIT) if (re.test(t)) { traits.push(name); t = t.replace(re, '$1'); }
  return { text: t.replace(/\s+/g, ' ').trim(), traits }; }
// What an upgrade changed, in green: a changed number becomes {n}, changed or added words are wrapped.
function green(before, after) { const cut = t => t.match(/\[\d+\]|\*\*.+?\*\*|[^\s.,:;]+|[.,:;]/g) || [], join = l => l.join(' ').replace(/ ([.,:;])/g, '$1');
  const a = cut(before), b = cut(after), n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0, run = [];
  const flush = () => { if (!run.length) return; const only = run.length === 1 && /^\[(\d+)\]$/.exec(run[0]);
    out.push(only ? '{' + only[1] + '}' : '<span class="n up">' + join(run).replace(/[\[\]*]/g, '') + '</span>'); run = []; };
  while (j < m) { if (i < n && a[i] === b[j]) { flush(); out.push(b[j]); i++; j++; } else if (i < n && L[i + 1][j] >= L[i][j + 1]) i++; else run.push(b[j++]); }
  flush(); return join(out); }

// ---- pictures: the placeholder emblem a card names, or one that fits its subject, otherwise a plain one of the same type
const PLAIN = { attack: 'strike', guard: 'guard', trick: 'feint', curse: 'hex', companion: 'hound', burden: 'wound' };
const FITS = { // the Red Ledger
  bitedown: 'quick', grit: 'wind', bleedfor: 'bleed', tithe: 'hex', clench: 'hold', redhand: 'vein', headbutt: 'maul', usepain: 'poison', oldscars: 'last-stand',
  scab: 'strike', cauterise: 'torch', scartissue: 'brace', redmist: 'smoke', backwall: 'rally', nothingleft: 'lunge', sharewound: 'twin', pastcaring: 'feint', redledger: 'grudge',
  // the common pool
  cutcover: 'riposte', shove: 'sunder',
  // the Bailiff's Men
  e_allatonce: 'twin', e_cudgel: 'maul', e_bristle: 'shield-wall', e_clapirons: 'snare', e_fine: 'grudge', s_warrant: 'held', s_warrant2: 'judgement', t_warrant: 'held' };
const artOf = c => c.art && EMBLEMS.has(c.art) ? c.art : FITS[c.id] && EMBLEMS.has(FITS[c.id]) ? FITS[c.id] : EMBLEMS.has(c.id) ? c.id : PLAIN[c.type] || 'strike';
const face = c => { const w = words(c.text || ''); return { id: c.id, name: c.name, type: c.type, tier: c.tier, cost: c.cost, text: w.text, traits: w.traits.length ? w.traits : undefined, art: artOf(c) }; };
const upped = c => { const f = face(c), u = c.up || {}, w = u.text ? words(u.text) : { text: f.text, traits: f.traits || [] };
  return Object.assign({}, f, { name: c.name + '+', cost: u.cost != null ? u.cost : c.cost, text: u.text ? green(f.text, w.text) : f.text, traits: w.traits.length ? w.traits : undefined, cheaper: u.cost != null && u.cost < c.cost }); };

const out = { made: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', notes };
const C = load('design/cards/cards.js'), F = load('design/cards/foes.js'), PL = load('play/game/data/places.js');

// ================================================================= 1 · a school of cards
// Falls back to nothing: without design/cards/cards.js the sheet says so. (The first catalogue is design/combat/catalogue.js.)
(function school() { const want = 'blood';
  if (!C || !C.SCHOOLS || !C.SCHOOLS[want]) { notes.push('p-school: no school "' + want + '" in design/cards/cards.js'); out.school = null; return; }
  const S = C.SCHOOLS[want], all = Object.values(C.CARDS), mine = all.filter(c => c.school === want);
  const kw = k => C.KEYWORDS[k] ? { name: C.KEYWORDS[k].name, rule: C.KEYWORDS[k].rule } : null, pick = id => C.CARDS[id];
  out.school = { source: 'design/cards/cards.js', id: want, name: S.name, line: S.line, plays: S.plays, beats: S.beats,
    keywords: [S.keyword].concat(S.also || []).map(kw).filter(Boolean), schools: Object.values(C.SCHOOLS).map(s => s.name), count: all.length,
    cards: mine.map(face),
    ups: ['redhand', 'cauterise', 'bloodprice'].map(pick).filter(Boolean).map(c => ({ base: face(c), up: upped(c) })),
    offer: ['clench', 'cutcover', 'pastcaring'].map(pick).filter(Boolean).map(c => Object.assign(face(c), { school: C.SCHOOLS[c.school] ? C.SCHOOLS[c.school].name : 'The common pool' })) };
})();

// ================================================================= 2 · an enemy and its deck
(function enemy() { const want = 'bailiffs';
  if (!F || !F.foes || !F.foes[want]) { notes.push('p-enemy: no finished enemy "' + want + '" in design/cards/foes.js'); out.enemy = null; return; }
  const f = F.foes[want], men = f.band || 1;
  const card = id => { const c = F.cards[id] || (C && C.CARDS[id]) || (F.STANDINS && F.STANDINS[id]); if (!c) return null; const k = face(Object.assign({ id }, c));
    const hit = /^Deal \[(\d+)\]( for each man standing)?/.exec(k.text);
    return Object.assign(k, { blow: c.type === 'attack' && hit ? +hit[1] * (hit[2] ? men : 1) : null, kind: c.kind || 'shared', tier: c.kind && c.kind !== 'trophy' ? null : c.tier, spoil: c.spoil || null,
      up: c.up && c.up.text ? green(k.text, words(c.up.text).text) : null }); };
  const NAT = { serves: 'Serves a lord', dead: 'The Dead', bodiless: 'Bodiless', fearless: 'Fearless', mindless: 'Mindless' };
  const sig = f.signatures && f.signatures[0], rule = k => F.TWO_SIDES && F.TWO_SIDES[k] ? F.TWO_SIDES[k].you : null;
  out.enemy = { source: 'design/cards/foes.js', id: want, name: f.name, fig: FIGURES.has(f.fig) ? f.fig : null, line: f.line, habit: f.habit, plays: f.plays, role: f.role, stage: f.stage,
    body: f.body[0], perLevel: f.body[1], breakAt: f.breakAt, pace: f.pace, band: f.band || null, natures: (f.natures || []).map(n => NAT[n] || n), yields: f.yields, teaches: f.teaches,
    size: f.deck.reduce((n, d) => n + d[1], 0), kinds: f.deck.map(([id, n]) => Object.assign(card(id) || { id, name: id }, { n })),
    signature: sig ? card(sig[0]) : null, trophy: sig ? card(sig[1]) : null, offer: f.offer || null,
    rules: { known: F.MODEL.known, trophy: F.MODEL.trophy, pace: F.MODEL.pace, band: rule('band'), spoil: rule('spoil'), held: C && C.KEYWORDS.held ? C.KEYWORDS.held.rule : null,
      irons: F.BURDENS && F.BURDENS.irons ? F.BURDENS.irons.how : null },
    foes: Object.keys(F.foes).length };
})();

// ================================================================= 3 · three doors, and one opened
// play/game/data/events.js (the playable events) is read first; without it, the doors of the design catalogue are shown.
// Who is looking: the Sworn as play/road/world.js starts him. `why` follows lack() in play/game/run.js, word for word.
(function doors() { const P = load('play/game/data/events.js'), R = load('play/road/world.js'), S = load('play/game/data/sheet.js', true);
  const ATTR = { might: 'Might', finesse: 'Finesse', wits: 'Wits', will: 'Will', presence: 'Presence' };
  const h = R && R.HEROES && R.HEROES.sworn, traitName = id => (S && S.TRAITS && S.TRAITS[id] && S.TRAITS[id].name) || (R && R.TRAITS && R.TRAITS[id] && R.TRAITS[id].name) || id;
  const hero = h ? { name: h.name, attr: h.attr, trait: h.trait, traitName: traitName(h.trait), coin: h.coin } : { name: 'The Sworn', attr: {}, trait: 'oathbound', traitName: 'Oathbound', coin: 8 };
  const pic = e => ({ fig: e.who && FIGURES.has(e.who) ? e.who : null, item: e.art && ITEMS.has(e.art) ? e.art : null });
  const spot = (kind, at, banner) => { const p = PL && PL.PLACES[kind], loc = p && p.locations.find(l => l.name === at);
    return p ? { kind: p.name, name: p.names[0], line: p.line, lawName: p.lawName, law: p.law, steps: p.columns.length, banner: BANNERS.has(banner) ? banner : null, at: loc ? { name: loc.name, holds: loc.holds } : null } : null; };
  if (P && P.EVENTS) { const rows = P.EVENTS, ids = ['smith-who-is-owed', 'the-bones', 'debtors-stone'], o = rows.find(e => e.id === ids[0]);
    const lack = x => { const n = x.need || {};
      if (x.foul && hero.trait === 'oathbound') return 'You are Oathbound. You will not.';
      if (n.coin != null && hero.coin < n.coin) return 'Needs ' + n.coin + ' coin.';
      if (n.attr && (hero.attr[n.attr[0]] || 0) < n.attr[1]) return 'Needs ' + ATTR[n.attr[0]] + ' ' + n.attr[1] + '.';
      if (n.trait && n.trait !== hero.trait) return 'Only for the ' + traitName(n.trait) + '.';
      return null; };
    out.doors = { source: 'play/game/data/events.js', playable: true, count: rows.filter(e => e.group === 'door').length, place: spot('market-town', 'The Counting-House', 'saltmere'), hero,
      doors: ids.map(id => rows.find(e => e.id === id)).filter(Boolean).map(e => Object.assign({ id: e.id, name: e.name, line: e.line, hint: e.hint }, pic(e))),
      open: o ? Object.assign({ id: o.id, name: o.name, line: o.line, text: o.text || null }, pic(o), { options: o.options.map(x => ({ label: x.label, hint: x.hint || null, foul: !!x.foul,
        own: x.need && x.need.trait === hero.trait ? traitName(x.need.trait) : null, why: lack(x) })) }) : null };
    return; }
  const W = load('design/world/events.js'), rows = W && W.ENTRIES; if (!rows) { out.doors = null; return; }
  const ids = ['the-milestone', 'the-unburied', 'terms-from-the-one-who-ran'], o = rows.find(e => e.id === ids[0]);
  const SAY = { sight: 'the Sight', crowbar: 'a crowbar' }, say = n => n.attr ? ATTR[n.attr[0]] + ' ' + n.attr[1] : SAY[n.trait || n.item] || n.trait || n.item || 'something you lack';
  const met = n => n.attr ? (hero.attr[n.attr[0]] || 0) >= n.attr[1] : n.trait ? n.trait === hero.trait : false;
  const lack = x => { const n = x.needs, any = n && (n.any || [n]); return !n || any.some(met) ? null : 'Needs ' + any.map(say).join(', or ') + '.'; };
  out.doors = { source: 'design/world/events.js', playable: false, count: rows.filter(e => e.group === 'door').length, place: spot('old-road', 'The Stone Bridge', 'road'), hero,
    doors: ids.map(id => rows.find(e => e.id === id)).filter(Boolean).map(e => Object.assign({ id: e.id, name: e.name, line: e.line, hint: e.hint }, pic(e))),
    open: o ? Object.assign({ id: o.id, name: o.name, line: o.line, text: null }, pic(o), { options: (o.options || []).map(x => ({ label: x.label, hint: x.out || null, foul: false, own: null, why: lack(x) })) }) : null };
})();

// ================================================================= 4 · gear and a service
// play/game/data/sheet.js (the first build's gear and services) is read first; without it, design/world/rewards.js.
(function gear() { const S = load('play/game/data/sheet.js'), place = 'market-town';
  if (S && S.GEAR && S.SERVICES) {
    const g = id => { const r = S.GEAR[id]; if (!r) return null; const c = r.card && S.CARDS[r.card];
      return { id, name: r.name, tier: r.tier, slot: r.slot, price: r.price, art: r.art && ITEMS.has(r.art) ? r.art : null, text: r.text, line: r.line, card: c ? face(c) : null }; };
    const KIND = { heal: 'heal', mend: 'mend', upgrade: 'upgrade', remove: 'remove', follower: 'follower', cards: 'learn', nerve: 'nerve', max: 'max', coin: 'coin', body: 'body' };
    const ORDER = ['mend', 'upgrade', 'remove', 'follower', 'learn', 'heal', 'nerve', 'max', 'coin', 'body'];   // the symbol an offer is shown with: what it is for, first
    const s = ([at, id]) => { const r = S.SERVICES[id]; if (!r) return null; return { id, at, name: r.name, who: r.who && FIGURES.has(r.who) ? r.who : null, line: r.line,
      wares: r.offers.filter(o => o.ware).map(o => ({ ware: o.ware, tier: o.tier, slot: o.slot || null })),
      offers: r.offers.filter(o => !o.ware).map(o => ({ label: o.label, text: o.text, price: o.price, once: !!o.once, need: o.need || null,
        kind: ORDER.find(k => (o.fx || []).some(e => KIND[e[0]] === k)) || 'other' })) }; };
    const P = PL && PL.PLACES[place], here = Object.entries(S.PLACE_SERVICES[place] || {});
    out.gear = { source: 'play/game/data/sheet.js', place: P ? { kind: P.name, name: P.names[0] } : null, count: { gear: Object.keys(S.GEAR).length, services: Object.keys(S.SERVICES).length },
      slots: ['hand', 'off', 'body', 'feet', 'charm', 'pack'], prices: S.PRICES,
      stall: ['riding-boots', 'round-shield', 'butchers-falchion', 'hag-stone', 'plate-of-proof'].map(g).filter(Boolean),
      worn: { hand: g('arming-sword'), body: g('gambeson'), pack: g('crowbar') },
      services: here.map(s).filter(Boolean) };
    return; }
  const R = load('design/world/rewards.js'); if (!R) { out.gear = null; return; }
  const by = id => R.REWARDS.find(r => r.id === id), g = id => { const r = by(id); return r && { id, name: r.name, tier: r.tier, slot: r.slot, price: r.price, art: r.art && ITEMS.has(r.art) ? r.art : null, text: r.text, line: r.line, card: null }; };
  out.gear = { source: 'design/world/rewards.js', place: null, count: { gear: R.REWARDS.filter(r => r.kind === 'gear').length, services: R.REWARDS.filter(r => r.kind === 'service').length },
    slots: Object.keys(R.SLOTS), prices: null, stall: ['woodsmans-axe', 'round-shield', 'brigandine', 'duellists-pumps', 'plate-of-proof'].map(g).filter(Boolean),
    worn: { hand: g('arming-sword'), body: g('gambeson'), pack: g('crowbar') },
    services: ['bleed-and-bind', 'temper', 'lay-it-down'].map(by).filter(Boolean).map(r => ({ id: r.id, at: null, name: r.name, who: null, line: r.line, wares: [], offers: [{ label: r.name, text: r.text, price: r.price, kind: 'other' }] })) };
})();

// ================================================================= 5 · twelve places
(function places() { if (!PL) { out.places = null; return; }
  const BAN = { 'old-road': 'road', garrison: 'greywatch', battlefield: 'harrow' }, GATE = { 'old-road': 'lostsoldier', garrison: 'levy', battlefield: 'deserter' };
  const foe = id => { const f = F && F.foes && F.foes[id]; return f ? { id, name: f.name, line: f.line, fig: FIGURES.has(f.fig) ? f.fig : null } : null; };
  out.places = { source: 'play/game/data/places.js', roads: Object.keys(BAN).filter(id => PL.PLACES[id]),
    list: Object.entries(PL.PLACES).map(([id, p]) => ({ id, kind: p.name, family: p.family, depth: p.depth, danger: p.danger, line: p.line, hint: p.hint, lawName: p.lawName, law: p.law, name: p.names[0], names: p.names.length,
      gateLine: p.gateLine, banner: BAN[id] && BANNERS.has(BAN[id]) ? BAN[id] : null, gate: GATE[id] && p.gate.includes(GATE[id]) ? foe(GATE[id]) : null })) };
})();

// ================================================================= 6 · the art pipeline (planned)
// Only words are taken from art/pipeline: the classes and their sizes, one subject line, the frame of its class. No counts.
(function pipeline() { const A = load('art/pipeline/assets/list/assets.json', true), T = load('art/pipeline/style-search/subjects.json', true), St = load('art/pipeline/style-search/styles.json', true);
  const ex = A && A.assets && A.assets.find(x => x.id === 'figure-bailiffs');
  out.pipeline = { source: A ? 'art/pipeline' : null, classes: A && A.classes ? Object.entries(A.classes).map(([id, c]) => ({ id, paint: c.paint, show: c.show })) : null,
    example: ex ? { id: ex.id, name: ex.name, cls: ex.class, subject: ex.subject, size: [ex.width, ex.height], state: ex.status && ex.status.state } : null,
    frame: T && T.classes && T.classes.figure ? T.classes.figure.frame : null, world: T ? T.world : null, styles: St && St.styles ? St.styles.map(s => s.label) : null };
})();

const file = path.join(__dirname, 'previews-data.js');
fs.writeFileSync(file, '// Written by make-previews-data.js on ' + out.made + ' from design/cards, design/world, play/game/data, play/road/world.js and art/pipeline.\n// A snapshot for the preview sheets. Do not edit by hand: run the script again.\nconst PV = ' + JSON.stringify(out, null, 1) + ';\n');
console.log('previews-data.js written (' + fs.statSync(file).size + ' bytes).' + (notes.length ? '\n' + notes.join('\n') : ''));
