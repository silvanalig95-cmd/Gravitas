// Plays whole runs at random with a small stand-in world, to find anything that breaks or gets stuck, and checks the things every screen
// between fights rests on: a door holds one fixed result, what any option gives and costs can be read before it is taken (Run.gives), and
// every sheet can be laid by name with no place under it and says what was chosen (Run.open, Run.fight, S.last).
// Run: node play/game/run.test.js [runs]            the stand-in world, and then the game's own data for the reading of every option
//      node play/game/run.test.js [runs] --world real   whole runs with the game's own data
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path'), X = require('./fight.js'), R = require('./run.js');
const REAL = process.argv.includes('--world') && process.argv[process.argv.indexOf('--world') + 1] === 'real', ONLY_READ = process.argv.includes('--read-only');
const WORLD = require(REAL ? './data/index.js' : './test-world.js');

// ---- what gives() may return ----
const KINDS = ['need', 'coin', 'body', 'max', 'nerve', 'nerveMax', 'attr', 'card', 'cards', 'remove', 'upgrade', 'hold', 'burden', 'mend', 'gear', 'gears', 'follower', 'dismiss', 'unfollow', 'trait', 'untrait', 'schools', 'school', 'fight', 'chance', 'test', 'pick', 'carry', 'law'];
let read = 0;
function checkItems(list, where, veil) { assert(Array.isArray(list), `${where}: gives() did not return a list`);
  for (const it of list) { read++; assert(it && it.k !== 'unknown', `${where}: an effect gives() does not know: ${it && it.id}`); assert(KINDS.includes(it.k), `${where}: unknown kind of thing: ${it.k}`);
    assert(typeof it.text === 'string' && (it.text || it.k === 'law'), `${where}: ${it.k} has no sentence`); assert(!/\bBody\b/.test(it.text), `${where}: "${it.text}" says Body`);
    if (it.k === 'need') assert(typeof it.met === 'boolean' && it.what, `${where}: a need without what or met`);
    if (['coin', 'body', 'max', 'nerve', 'nerveMax', 'attr'].includes(it.k)) assert(typeof it.n === 'number' && it.n !== 0, `${where}: ${it.k} without a number`);
    if (it.k === 'card' && !veil) assert(X.CARDS[it.id], `${where}: no card ${it.id}`); if (it.k === 'gear' && !veil) assert(R.D.gear[it.id], `${where}: no gear ${it.id}`); if (it.k === 'follower' && !veil) assert(R.D.followers[it.id], `${where}: no follower ${it.id}`);
    if (veil) { assert(!(['card', 'gear', 'follower', 'trait', 'burden'].includes(it.k) && it.id), `${where}: a closed door names its ${it.k}`); assert(!(it.k === 'fight' && it.foe), `${where}: a closed door names its enemy`); assert(!((it.k === 'cards' || it.k === 'gears') && it.ids), `${where}: a closed door names what it offers`); }
    if (it.k === 'cards' && it.ids) assert(it.ids.every(id => X.CARDS[id]) && it.n === it.ids.length, `${where}: cards on offer that are not there`); if (it.k === 'gears' && it.ids) assert(it.ids.every(id => R.D.gear[id]), `${where}: gear on offer that is not there`);
    if (it.k === 'fight') { assert(Array.isArray(it.rules) && Array.isArray(it.win), `${where}: a fight without rules or win`); assert(!it.foe || X.FOES[it.foe], `${where}: no enemy ${it.foe}`); checkItems(it.win, where + ' > win', veil); }
    if (it.k === 'chance') { assert(it.p > 0 && it.p < 1, `${where}: a chance of ${it.p}`); checkItems(it.yes, where + ' > yes', veil); checkItems(it.no, where + ' > no', veil); }
    if (it.k === 'test') { assert(typeof it.pass === 'boolean', `${where}: a test without pass`); checkItems(it.yes, where + ' > pass', veil); checkItems(it.no, where + ' > fail', veil); }
    if (it.k === 'pick') for (const o of it.options) { assert(o.label, `${where}: a further choice without a label`); checkItems(o.items, `${where} > ${o.label}`, veil); } } }
function checkOption(S, o, where) { checkItems(R.gives(S, o), where); checkItems(R.gives(S, o, { veil: true }), where + ' (veiled)', true); }
const has = (fx, k) => (fx || []).some(e => e[0] === k || (e[0] === 'chance' && (has(e[2], k) || has(e[3], k))) || (e[0] === 'test' && (has(e[3], k) || has(e[4], k))) || (e[0] === 'pick' && e[1].some(o => has(o.fx, k))) || (e[0] === 'fight' && e[2] && has(e[2].win, k)));
function checkDoor(S, d, where) { const e = R.D.events.find(e => e.id === d.id); assert(e, `${where}: a door without an event (${d.id})`); assert(e.options[d.opt], `${where}: a door without an option`); assert(Array.isArray(d.fx), `${where}: a door without its settled effects`);
  assert(!has(d.fx, 'pick') && !has(d.fx, 'school'), `${where}: a door still holds a further choice`); assert(!has(d.fx, 'cards') || JSON.stringify(d.fx).includes('"ids"'), `${where}: a door's cards are not dealt`);
  const o = R.doorOption(S, d); assert(o && o.event === e && o.fx === d.fx, `${where}: doorOption does not give the door's option`); checkOption(S, o, where); }
// whatever is on the screen can be read
function checkScreen(S, where) { const M = S.modal; if (!M) return;
  if (M.kind === 'doors') { const ds = R.doorsOf(S); assert(ds.length && ds.length === M.ids.length, `${where}: doors and ids differ`); ds.forEach((d, j) => checkDoor(S, d, `${where} door ${j + 1} (${d.id})`)); }
  if (M.kind === 'event') M.options.forEach((o, j) => checkItems(R.gives(S, o), `${where} "${M.title}" option ${j + 1}`));   // only a door is veiled
  if (M.kind === 'shop') R.offersOf(S).forEach((o, j) => checkItems(R.gives(S, o), `${where} "${M.title}" offer ${j + 1}`)); }   // what is for sale is never veiled

// ---- every option of every event, every door that can be dealt, every offer of every service ----
function readAll() { const hero = WORLD.heroes[0], kinds = Object.keys(R.D.places); let doors = 0, opts = 0, offers = 0, shut = 0;
  const stand = (seed, kind, poor) => { const S = R.newRun(seed, WORLD.heroes[seed % WORLD.heroes.length]); S.roads = [{ kind, name: 'Somewhere', gate: R.D.places[kind].gate[0], lvl: 0 }]; R.takeRoad(S, 0); S.modal = null; S.queue = []; S.me.coin = poor ? 0 : 60; if (poor) S.me.nerve = 0; return S; };
  for (const e of R.D.events) { const fit = kinds.filter(k => e.fits.includes('any') || e.fits.includes(R.D.places[k].family)), kind = fit[0] || kinds[0];
    const S = stand(11, kind); e.options.forEach((o, j) => { opts++; checkOption(S, o, `${e.id} option ${j + 1}`); checkOption(S, Object.assign({}, o, { fx: R.settle(S, o.fx) }), `${e.id} option ${j + 1}, settled`); });
    if (e.group === 'door') for (let i = 0; i < 12; i++) { const T = stand(20 + i, fit[i % Math.max(1, fit.length)] || kinds[0], i % 3 === 2), d = R.dealDoor(T, e); assert(d, `${e.id}: no door dealt`); doors++; checkDoor(T, d, `${e.id} as a door`);
      const o = R.doorOption(T, d); assert((o.fx || []).some(x => x[0] !== 'say') || !e.options.some(q => (q.fx || []).some(x => x[0] !== 'say')), `${e.id}: a door that does nothing was dealt though the event has an option that does something`);
      if (R.doorLack(T, d)) shut++; else assert(!R.lack(T, o), `${e.id}: doorLack and lack disagree`);
      const again = JSON.parse(JSON.stringify(d)); assert.deepStrictEqual(again, d, `${e.id}: a door does not survive being saved`); } }
  const S = stand(5, kinds[0]); for (const [id, V] of Object.entries(R.D.services)) for (const [j, o] of V.offers.entries()) { if (o.ware) continue; offers++; checkOption(S, o, `service ${id} offer ${j + 1}`); }
  // every effect that apply() runs has words in gives(): the names are read from apply itself
  const src = fs.readFileSync(path.join(__dirname, 'run.js'), 'utf8'), body = src.slice(src.indexOf('function apply('), src.indexOf('const upgradable')), names = [...new Set([...body.matchAll(/case '(\w+)'/g)].map(m => m[1]))];
  assert(names.length > 25, 'the effects of apply() could not be read from run.js');
  const card = Object.keys(X.CARDS).find(id => X.CARDS[id].type !== 'burden' && !X.CARDS[id].enemy), gear = Object.keys(R.D.gear)[0], fol = Object.keys(R.D.followers)[0], trait = Object.keys(R.D.traits)[0], school = Object.keys(R.D.schools)[0];
  const ARGS = { coin: [5], body: [-3], heal: [3], max: [2], nerve: [1], nerveMax: [1], attr: ['might', 1], card: [card], cards: [{ n: 3 }], remove: [{ n: 1 }], upgrade: [{ n: 1 }], hold: [], burden: ['wound', 1], mend: ['wound', 1], gear: [gear], gears: [{ n: 2 }], follower: [fol], dismiss: [], unfollow: [fol], trait: [trait], untrait: [trait],
    school: [], open: [school], fight: ['local', { lvl: 1, terms: { extraHit: 2 }, win: [['coin', 3]] }], chance: [.5, [['coin', 1]], [['coin', 2]]], test: ['wits', 2, [['coin', 1]], [['coin', 2]]], pick: [[{ label: 'A', fx: [['coin', 1]] }, { label: 'B', fx: [] }]], say: ['x'], var: ['x', 1], carry: ['noGate', true], law: ['x'] };
  const T = stand(7, kinds[0]); T.me.followers = [fol]; for (const k of names) { assert(ARGS[k], `apply() runs an effect this test has no example of: ${k}. Give it one, and give it words in gives().`); const l = R.gives(T, { fx: [[k].concat(ARGS[k])] }); checkItems(l, `effect ${k}`); assert(l.length || ['say', 'var'].includes(k), `effect ${k}: gives() says nothing`); }
  assert.strictEqual(R.gives(T, { fx: [['no-such-effect', 1]] })[0].k, 'unknown', 'an effect nobody knows must be reported as unknown');
  return { doors, opts, offers, shut, effects: names.length }; }

// ---- a door has one result; a door you cannot pay for stays shut; an older saved game still opens ----
function doorRules() { const S = R.newRun(3, WORLD.heroes[0]), kind = Object.keys(R.D.places).find(k => R.D.places[k].locations.some(l => l.step === 'door')); S.roads = [{ kind, name: 'Somewhere', gate: R.D.places[kind].gate[0], lvl: 0 }]; R.takeRoad(S, 0); S.modal = null; S.queue = [];
  const pl = S.place, at = pl.cols.findIndex(c => c.type === 'go'), evs = R.D.events.filter(e => e.group === 'door'), paid = evs.find(e => e.options.some(o => o.need && o.need.coin && !o.need.attr && !o.need.trait && !o.foul)); assert(at >= 0 && evs.length >= 2, 'the world has no doors to try');
  const sheet = doors => { pl.at = at; pl.pos = 0; pl.busy = true; S.queue = []; S.pending = null; S.modal = { kind: 'doors', title: 'Somewhere', ids: doors.map(d => d.id), doors, reveal: false }; };
  if (paid) { const j = paid.options.findIndex(o => o.need && o.need.coin && !o.need.attr && !o.need.trait && !o.foul), d = { id: paid.id, opt: j, fx: R.settle(S, paid.options[j].fx, true) }, free = evs.find(e => e !== paid && e.options.some(o => !o.need && !o.foul && (o.fx || []).length));
    S.me.coin = 0; assert(/coin/.test(R.doorLack(S, d)), 'a door whose price cannot be paid must say so'); assert(R.gives(S, R.doorOption(S, d), { veil: true }).some(it => it.k === 'need' && it.what === 'coin' && !it.met), 'a shut door must show its price');
    sheet([d]); const before = JSON.stringify(S); assert.strictEqual(R.door(S, null), true, 'with every door shut, you walk on'); assert(JSON.stringify(S) !== before && (!S.modal || S.modal.kind !== 'doors'), 'walking on past shut doors must leave them');
    if (free) { const k = free.options.findIndex(o => !o.need && !o.foul && (o.fx || []).length), open = { id: free.id, opt: k, fx: R.settle(S, free.options[k].fx, true) }; S.me.body = S.me.max = 300; sheet([d, open]); const was = JSON.stringify(S);
      assert.strictEqual(R.door(S, 0), false, 'a shut door must not open'); assert.strictEqual(JSON.stringify(S), was, 'a refused door must change nothing'); assert.strictEqual(R.door(S, null), false, 'while a door can be opened, you cannot walk past them all');
      assert.strictEqual(R.door(S, 1), true, 'an open door must open'); assert(S.over || (S.modal && S.modal.kind === 'result' && S.modal.title === free.name), 'opening a door shows its result at once, not a list of options'); } }
  // a game saved when a door was only the name of an event
  const T = R.newRun(9, WORLD.heroes[0]); T.roads = [{ kind, name: 'Somewhere', gate: R.D.places[kind].gate[0], lvl: 0 }]; R.takeRoad(T, 0); T.queue = []; const tp = T.place, n = tp.cols.find(c => c.type === 'go').nodes[0]; n.doors = evs.slice(0, 3).map(e => e.id);
  T.modal = { kind: 'doors', title: 'Old', ids: evs.slice(0, 3).map(e => e.id), reveal: false }; const U = R.tidy(JSON.parse(JSON.stringify(T)));
  assert(U.modal.doors.length === 3 && U.modal.doors.every(d => d.id && d.opt != null && Array.isArray(d.fx)), 'an older saved doors sheet is not dealt its options'); assert(tp && U.place.cols.find(c => c.type === 'go').nodes[0].doors.every(d => typeof d === 'object'), 'older doors on the map are not dealt their options');
  const V = JSON.parse(JSON.stringify(U)); assert.deepStrictEqual(R.tidy(V).modal.doors, U.modal.doors, 'doors change when the game is loaded again'); }

// ---- a player with no plan: every legal thing has a chance ----
function step(S, r) { const one = l => l[Math.floor(r() * l.length)];
  if (S.fight) { const F = S.fight; if (F.done) return R.fightOver(S); if (F.ask) return X.choose(S, F.hand.slice(0, F.ask.n).map(c => c.uid)); const can = F.hand.filter(c => !X.refusal(S, c)); if (can.length && r() < .85) return X.play(S, one(can).uid); if (r() < .05) X.nerve(S); return X.endRound(S); }
  const M = S.modal; if (M) { if (M.kind === 'doors') { const ds = R.doorsOf(S), open = ds.map((d, i) => i).filter(i => !R.doorLack(S, ds[i])); stat.doors++; if (!open.length) { stat.shut++; return R.door(S, null); } const j = one(open), name = R.doorOption(S, ds[j]).event.name, ok = R.door(S, j);
      assert(ok && (S.over || (S.modal && S.modal.kind === 'result' && S.modal.title === name)), 'a door did not show its one result'); return ok; }
    if (M.kind === 'event') { const ok = M.options.map((o, i) => i).filter(i => !M.options[i].off && !R.lack(S, M.options[i])); assert(ok.length, 'no option possible in ' + M.title); return R.choose(S, one(ok)); }
    if (M.kind === 'result') return R.next(S); if (M.kind === 'shop') { const ok = R.offersOf(S).map((o, i) => i).filter(i => !R.offersOf(S)[i].off); return ok.length && r() < .6 ? R.buy(S, one(ok)) : R.next(S); }
    if (M.kind === 'cards') return R.takeCard(S, r() < .8 ? Math.floor(r() * M.cards.length) : null); if (M.kind === 'gear') return R.takeGear(S, r() < .8 ? Math.floor(r() * M.ids.length) : null);
    if (M.kind === 'deck') { const ok = S.me.deck.map((c, i) => i).filter(i => R.eligible(S, S.me.deck[i])); return R.pickCard(S, ok.length && (M.must || r() < .85) ? one(ok) : null); } throw new Error('Unknown modal ' + M.kind); }
  if (S.phase === 'roads') return R.takeRoad(S, Math.floor(r() * S.roads.length));
  if (S.phase === 'place') { const pl = S.place, n = pl.cols[pl.at].nodes; if (R.law(S).buyOff && r() < .3 && R.buyOff(S, 0)) return true; return R.enter(S, Math.floor(r() * n.length)); }
  throw new Error('Nothing to do in phase ' + S.phase); }

// ---- sheets by name: an event, doors, a service, a reward, cards, gear and a fight, with no place under them. Each says what was chosen. ----
function byName() { let laid = 0, fights = 0; const rnd = seed => { let a = seed * 7919 + 1; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; };
  const bare = seed => { const S = R.newRun(seed, WORLD.heroes[seed % WORLD.heroes.length]); S.place = null; S.roads = []; S.phase = 'elsewhere'; S.me.body = S.me.max = S.me.max0 = 300; S.me.coin = 80; return S; };
  const still = (S, where) => { assert.strictEqual(S.place, null, `${where}: a place appeared`); assert.strictEqual(S.phase, 'elsewhere', `${where}: the phase was changed`); };
  // whatever is open is played to its end by the player with no plan; the game is saved and loaded on the way
  const close = (S, r, where) => { for (let n = 0; n < 5000; n++) { if (S.over || (!S.modal && !S.pending && !S.fight)) return S; assert(S.modal || S.fight, `${where}: a fight is owed and nothing is open`); if (S.fight) fights++; checkScreen(S, where);
      const before = JSON.stringify(S), ok = step(S, r); assert(!(ok === false && JSON.stringify(S) === before), `${where}: stuck on ${before.slice(0, 300)}`); if (n % 9 === 4) { const T = R.tidy(JSON.parse(JSON.stringify(S))); assert.deepStrictEqual(JSON.parse(JSON.stringify(T)), JSON.parse(JSON.stringify(S)), `${where}: the game changes when it is saved and loaded`); } }
    throw new Error(`${where}: the sheets never closed`); };
  // every event of the world, laid as a sheet of its own
  R.D.events.forEach((e, i) => { for (let k = 0; k < 3; k++) { const S = bare(100 + i * 3 + k), r = rnd(i * 3 + k), where = `${e.id} by name`; assert.strictEqual(R.open(S, { event: e.id, from: 'A site' }), true, `${where}: not laid`); laid++;
      assert(S.modal && S.modal.kind === 'event' && S.modal.id === e.id && S.modal.from === 'A site', `${where}: not the event that was named`); checkScreen(S, where);
      const ok = S.modal.options.map((o, j) => j).filter(j => !S.modal.options[j].off && !R.lack(S, S.modal.options[j])); if (!ok.length) continue; const j = ok[Math.floor(r() * ok.length)];
      assert.strictEqual(R.choose(S, j), true, `${where}: option ${j + 1} could not be chosen`); assert(S.last && S.last.sheet === 'event' && S.last.id === e.id && S.last.option === j, `${where}: the choice was not reported`); close(S, r, where); still(S, where); } });
  // doors: a door of a named option, and leave to open none
  const de = R.D.events.filter(e => e.group === 'door'); assert(de.length >= 2, 'the world has no doors');
  { const S = bare(7), r = rnd(7), d = R.dealDoor(S, de[0].id, 0); assert(d && d.id === de[0].id && d.opt === 0 && Array.isArray(d.fx), 'a door dealt with a named option is not that option');
    assert.strictEqual(R.open(S, { doors: [d, de[1].id], title: 'A site', reveal: true, leave: true }), true, 'doors were not laid'); laid++; assert(S.modal.kind === 'doors' && S.modal.doors.length === 2 && S.modal.leave && S.modal.reveal, 'not the doors that were named'); checkScreen(S, 'doors by name');
    assert.strictEqual(R.door(S, null), true, 'with leave, no door need be opened'); assert(!S.modal && S.last.sheet === 'door' && S.last.id === null, 'leaving the doors was not reported'); still(S, 'doors by name');
    assert.strictEqual(R.open(S, { doors: [d] }), true); laid++; if (R.doorLack(S, d)) assert.strictEqual(R.door(S, null), true); else { assert.strictEqual(R.door(S, null), false, 'without leave, a door that can be opened must be opened'); assert.strictEqual(R.door(S, 0), true);
      assert(S.over || (S.last.sheet === 'door' && S.last.id === d.id && S.last.option === 0), 'the door was not reported'); close(S, r, 'a door by name'); } still(S, 'a door by name'); }
  // a service: its offers are kept by whoever laid it; healing is sold once per visit
  const svc = Object.keys(R.D.services).find(id => R.D.services[id].offers.some(o => !o.ware && !o.once && R.heals(o.fx))); assert(svc, 'the world has no service that heals more than once');
  { let S = bare(9); S.me.body = 5; S.me.coin = 900; const offers = R.serviceOffers(S, svc); assert.strictEqual(R.open(S, { service: svc, offers }), true, 'the service was not laid'); laid++; checkScreen(S, 'a service by name');
    const j = R.offersOf(S).findIndex(o => o.perVisit); assert(j >= 0 && !R.offersOf(S)[j].off, 'healing is not on offer to a hurt character who can pay'); const was = S.me.body, coin = S.me.coin;
    assert.strictEqual(R.buy(S, j), true, 'healing could not be bought'); assert(S.me.body > was && S.me.coin < coin, 'healing did not heal, or was not paid for'); assert(S.last.sheet === 'service' && S.last.service === svc && S.last.offer === j, 'the purchase was not reported');
    assert.strictEqual(R.offersOf(S)[j].off, 'Taken: once per visit', 'healing taken once must say so'); const hurt = S.me.body; assert.strictEqual(R.buy(S, j), false, 'healing was sold twice in one visit'); assert.strictEqual(S.me.body, hurt);
    S = JSON.parse(JSON.stringify(S)); assert.strictEqual(R.buy(S, j), false, 'healing was sold twice in one visit after a load'); assert.strictEqual(R.next(S), true); assert(!S.modal && S.last.sheet === 'service' && S.last.left && S.last.offers[j].taken, 'leaving the service did not hand back its offers'); still(S, 'a service by name');
    assert.strictEqual(R.open(S, { service: svc, offers: S.last.offers }), true); laid++; assert(!R.offersOf(S)[j].off, 'on a new visit healing is sold again'); assert.strictEqual(R.buy(S, j), true); R.next(S); still(S, 'a service by name'); }
  // a reward, cards, gear
  { const S = bare(11), r = rnd(11), card = Object.keys(X.CARDS).find(id => X.CARDS[id].type !== 'burden' && !X.CARDS[id].enemy && !X.CARDS[id].bound), n = S.me.deck.length, coin = S.me.coin;
    assert.strictEqual(R.open(S, { reward: [['coin', 9], ['card', card], ['cards', { n: 3 }]], title: 'A cache', text: 'Under the stone.' }), true, 'the reward was not laid'); laid++;
    assert(S.modal.kind === 'result' && S.modal.title === 'A cache' && S.me.coin === coin + 9 && S.me.deck.length === n + 1 && S.modal.out.length >= 2, 'the reward was not given and shown'); assert(S.queue.some(q => q.kind === 'cards'), 'the cards of the reward do not follow it'); close(S, r, 'a reward by name'); still(S, 'a reward by name');
    assert.strictEqual(R.open(S, { cards: { n: 3 }, title: 'Spoils' }), true); laid++; const c = S.modal.cards[0].id; R.takeCard(S, 0); assert(S.last.sheet === 'cards' && S.last.id === c && !S.modal, 'the card taken was not reported');
    assert.strictEqual(R.open(S, { gear: { n: 2 }, take: 2 }), true); laid++; const g = S.modal.ids[0]; R.takeGear(S, 0); assert(S.last.sheet === 'gear' && S.last.id === g && Object.values(S.me.gear).includes(g), 'the gear taken was not reported'); close(S, r, 'gear by name'); still(S, 'gear by name'); }
  // a fight, and what it pays
  { const S = bare(13), r = rnd(13), foe = Object.keys(X.FOES)[0]; assert.strictEqual(R.fight(S, foe, { lvl: 0, win: [['coin', 3]] }), true, 'the fight did not begin'); assert(S.fight && S.fight.foe.id === foe, 'not the enemy that was named'); close(S, r, 'a fight by name'); assert(S.over || (!S.fight && !S.modal), 'the fight did not end'); if (!S.over) still(S, 'a fight by name'); }
  return { laid, fights }; }

const stat = { doors: 0, shut: 0 }, all = readAll(); doorRules(); const named = byName();
if (ONLY_READ) { console.log(`The game's own data: ${all.opts} options of ${R.D.events.length} events, ${all.doors} doors dealt (${all.shut} shut by a price or a need), ${all.offers} offers of services and ${all.effects} effects read by gives(): ${read} things, none unknown. ${named.laid} sheets laid by name with no place under them and played to their end.`); process.exit(0); }
const runs = +process.argv.slice(2).find(a => /^\d+$/.test(a)) || 300; let steps = 0, deep = 0, rounds = 0; const seen = {}, kinds = {};
for (let i = 0; i < runs; i++) { let a = i * 7919 + 1; const r = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; const S0 = R.newRun(i + 1, WORLD.heroes[i % WORLD.heroes.length]); let S = S0; S.me.body = S.me.max = S.me.max0 = 400;   // a long life, to reach every place
  for (let n = 0; n < 6000 && !S.over; n++) { const before = JSON.stringify(S); let ok; try { checkScreen(S, `run ${i}, step ${n}`); ok = step(S, r); if (S.fight && !S.fight.done) rounds = Math.max(rounds, S.fight.round); } catch (e) { console.error(`run ${i}, step ${n}: ${e.stack}\nmodal: ${JSON.stringify(S.modal)}\nplace: ${S.place && S.place.kind}`); process.exit(1); }
    if (S.modal) kinds[S.modal.kind] = 1; if (S.place) seen[S.place.kind] = (seen[S.place.kind] || 0) + 1; steps++;
    if (ok === false && JSON.stringify(S) === before) { console.error(`run ${i}, step ${n}: stuck. phase ${S.phase}, modal ${JSON.stringify(S.modal)}, place ${JSON.stringify(S.place && { k: S.place.kind, at: S.place.at, busy: S.place.busy })}`); process.exit(1); }
    if (n % 50 === 0) S = R.tidy(JSON.parse(JSON.stringify(S))); }   // a saved game is the game
  deep = Math.max(deep, S.depth); assert(S.me.deck.every(c => X.CARDS[c.id]), 'unknown card in deck'); }
console.log(`${runs} runs, ${steps} steps, deepest ${deep} places. Places entered: ${Object.keys(seen).length} of 12. Screens seen: ${Object.keys(kinds).join(', ')}`);
console.log(`Sheets by name: ${named.laid} laid with no place under them and played to their end. Healing is sold once per visit.`);
console.log(`Doors: ${stat.doors} sheets of doors met, ${stat.shut} with every door shut. Read by gives(): ${all.opts} options, ${all.doors} doors dealt, ${all.offers} offers, ${all.effects} effects, ${read} things in all, none unknown.`);
// the game's own data is read as well, in a process of its own, because two worlds do not fit into one
if (!REAL) { const out = require('child_process').spawnSync(process.execPath, [__filename, '--world', 'real', '--read-only'], { encoding: 'utf8' }); process.stdout.write(out.stdout || ''); if (out.status !== 0) { process.stderr.write(out.stderr || 'The game’s own data could not be read.\n'); process.exit(1); } }
