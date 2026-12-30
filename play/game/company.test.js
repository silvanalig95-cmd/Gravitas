// Checks the second company (design/world/more-company.md): the followers and the gear of data/sheet.js, "the second company", and the rules run.js
// keeps for them ("the company"). Three parts:
//   1. the data: every new thing is whole, its text names the numbers its data holds, and what it points at exists
//   2. the rules: each rule is met once in a run on the map, with the game's own data, and does what the text of the thing says
//   3. the sources: for every new follower and every new piece, where it can come from in a real run. Counted over the worlds of several seeds
//      (services that hire or sell, events that are dealt, lords that hold a seat, named wares and caches) and over draws of gear; then whole
//      runs are played by the bot of sim.js and what was really taken is added to the list. A thing with no source fails the check.
// Run: node play/game/company.test.js            SEEDS=6 worlds, RUNS=16 whole runs
//      SEEDS=3 RUNS=0 node play/game/company.test.js   quick: no whole runs
//      LIST=1 node play/game/company.test.js      also prints the list of sources, one line for each thing
'use strict';
const assert = require('assert');
require('./data/index.js');
const X = require('./fight.js'), R = require('./run.js'), Sim = require('./sim.js'), D = R.D;
Sim.onMap();
const SEEDS = +(process.env.SEEDS || 6), RUNS = process.env.RUNS != null ? +process.env.RUNS : 16, LIST = !!process.env.LIST;

// ---- the new things ----
const FOLLOWERS = ['pack-mule', 'gutter-boy', 'sexton', 'alewife', 'runaway-novice', 'raven', 'poachers-daughter', 'pedlar', 'journeyman-smith', 'straggler', 'plague-doctor', 'gleeman', 'moneylenders-bruiser', 'poor-knight', 'destrier', 'cunning-woman', 'catchpole', 'quiet-woman', 'hostage', 'abbess-of-saint-hilds', 'hungry-child', 'pale-horse'];
const GEAR = ['bailiffs-tipstaff', 'sword-of-the-order', 'the-headsmans-axe', 'even-hand', 'lepers-clapper', 'wisp-jar', 'regicides-dirk', 'fowlers-net', 'the-raven-banner', 'travellers-cloak', 'pilgrims-weeds', 'winding-sheet', 'drowned-mans-mail', 'aldhelms-shirt', 'fen-pattens', 'gilt-spurs', 'the-restless-boots', 'brass-signet', 'saints-finger', 'straw-crown', 'torc-of-the-ring-giver', 'the-lenders-coin', 'the-high-crown', 'travel-bread', 'decoy-purse', 'hemlock-vial', 'couriers-satchel', 'road-book', 'strongbox', 'the-red-ledger'];
let checks = 0; const ok = (v, msg) => { checks++; assert(v, msg); }, eq = (a, b, msg) => { checks++; assert.deepStrictEqual(a, b, msg); };

// ---- a run to try things in ----
const possible = S => S.modal.options.map((o, i) => i).filter(i => !S.modal.options[i].off && !R.lack(S, S.modal.options[i]));
// every sheet is answered the quiet way: nothing taken, the last option that can be taken. `stop(M)` leaves a sheet standing
function clear(S, stop) { for (let n = 0; S.modal && n < 60; n++) { const M = S.modal; if (stop && stop(M)) return M; if (M.kind === 'result' || M.kind === 'shop' || M.kind === 'town' || M.kind === 'board' || M.kind === 'road') R.next(S); else if (M.kind === 'cards') R.takeCard(S, null); else if (M.kind === 'gear') R.takeGear(S, null);
    else if (M.kind === 'deck') { const can = S.me.deck.map((c, i) => i).filter(i => R.eligible(S, S.me.deck[i])); R.pickCard(S, M.must && can.length ? can[0] : null); } else if (M.kind === 'doors') R.door(S, null); else if (M.kind === 'seat') R.seatDo(S, 'crown'); else if (M.kind === 'post') R.postDo(S, R.postAnswers(S)[0].off ? 'back' : 'pay');   /* an empty seat, and wardens on the road (realms.js) */ else { const can = possible(S); R.choose(S, can[can.length - 1]); } } return null; }
function fresh(seed, hero) { const S = R.newRun(seed || 1, hero || 'sergeant'); S.me.coin = 200; S.me.body = S.me.max; clear(S); S.me.followers = []; S.me.gear = {}; S.me.deck = S.me.deck.filter(c => !c.bound); R.refresh(S); S.me.attr.presence = 6; R.refresh(S); return S; }
const quiet = S => { S.fight = null; S.ctx = null; S.modal = null; S.queue = []; S.map.busy = null; S.pending = null; };
// effects happen, and every word said is returned
function give(S, fx) { const out = []; R.apply(S, fx, out); return out; }
const join = (S, ...ids) => ids.map(id => give(S, [['follower', id]])).reduce((a, b) => a.concat(b), []);
function carry(S, ...ids) { const out = []; for (const id of ids) { R.open(S, { gear: [id] }); const M = S.modal; assert(M && M.kind === 'gear', 'no sheet of gear for ' + id); R.takeGear(S, 0); out.push(...(S.note || [])); clear(S); } return out; }
const words = out => (out || []).filter(o => o.say).map(o => o.say).join(' | ');
const has = (S, id) => S.me.followers.includes(id) || Object.values(S.me.gear).includes(id);
const count = (S, id) => S.me.deck.filter(c => c.id === id).length;
// a fight is begun and ended by name. What its end said is returned, and the sheet of the result stays open
function duel(S, how, o) { o = o || {}; quiet(S); assert(R.fight(S, o.foe || 'footpad', Object.assign({ lvl: 0 }, o)), 'no fight begun'); const F = S.fight; assert(F, 'no fight'); if (o.during) o.during(S, F); if (o.body != null) S.me.body = o.body; F.done = how; assert(R.fightOver(S), 'the fight did not end'); return S.modal && S.modal.kind === 'result' ? S.modal.out : []; }
const win = (S, n, o) => { let out = []; for (let i = 0; i < (n || 1); i++) { out = duel(S, 'slain', o); if (i < (n || 1) - 1) clear(S); } return out; };
const sheet = (S, test) => { const all = [S.modal].concat(S.queue).filter(Boolean); return all.find(test) || null; };
const upTo = (S, test) => clear(S, test);
const FOE = 'footpad';   // an enemy that can break, and to whom you can yield
const duelOpts = o => Object.assign({ foe: FOE }, o);
const W1 = () => R.world(fresh(1));
const siteOf = (S, test) => R.world(S).sites.find(s => s && test(s, R.dealt(S, s.id)));

// =====================================================================================================================
// 1. the data
// =====================================================================================================================
{ for (const id of FOLLOWERS) { const G = D.followers[id]; ok(G && G.name && G.text && G.line && G.tier >= 0 && G.tier <= 4, `follower ${id} is not whole`); ok(!/[—–]/.test(G.text + G.line) && !/'/.test(G.text + G.line + G.name), `follower ${id}: a dash or a straight apostrophe`); ok(G.line.split(/[.?!] /).length <= 4 && !/\n/.test(G.line), `follower ${id}: the line of flavour is one line`); }
  for (const id of GEAR) { const G = D.gear[id]; ok(G && G.name && G.text && G.line && R.SLOTS[G.slot] && G.slot !== R.company.MULE && G.tier >= 0 && G.tier <= 4, `gear ${id} is not whole`); ok(!/[—–]/.test(G.text + G.line) && !/'/.test(G.text + G.line + G.name), `gear ${id}: a dash or a straight apostrophe`); }
  eq(FOLLOWERS.length, 22, '22 new followers'); eq(GEAR.length, 30, '30 new pieces'); ok(Object.keys(D.followers).length >= 32, '32 followers in the game, and those of the later expansions');   // EXPANSION 3A: was exactly 32
  const all = FOLLOWERS.map(id => D.followers[id]).concat(GEAR.map(id => D.gear[id]));
  for (const G of all) { const cards = [].concat(G.card || [], G.cards || []);
    for (const c of cards) { const K = X.CARDS[c]; ok(K && K.name && K.text, `${G.id}: its card ${c} is not in the game`); ok(G.text.includes(`**${K.name}**`), `${G.id}: the text does not name its card ${K.name}`); }
    for (const k of ['shuns', 'drives']) for (const f of G[k] || []) ok(D.followers[f], `${G.id}: ${k} ${f}, who is not a follower`);
    if (G.takesIn) ok(D.followers[G.takesIn.who] && G.text.includes(`[${G.takesIn.coin}]`), `${G.id}: takes in nobody, or the text does not say for how much`);
    if (G.of) ok(X.FOES[G.of] && !X.FOES[G.of].yields && G.unique, `${G.id}: its lord ${G.of} is no lord, or the thing is not unique`);
    for (const s of G.refuses || []) ok(['healer', 'rest', 'smith', 'trader', 'trainer', 'shrine'].includes(s), `${G.id}: refuses the sort ${s}, which no service has`);
    for (const s of Object.keys(G.sorts || {})) ok(['healer', 'rest', 'smith', 'trader', 'trainer', 'shrine'].includes(s) && G.text.includes(`[${G.sorts[s]}!]%`), `${G.id}: the price at a ${s}, and the text does not say it`);
    // the numbers of the data stand in the text
    if (G.wage) ok(G.text.includes(`[${G.wage.coin}]`) && G.text.includes(`every ${G.wage.every}rd fight`), `${G.id}: the wage in the text`);
    if (G.low) ok(G.text.includes(`at [${G.low.at}] or less`) && (!G.low.coin || G.text.includes(`takes [${G.low.coin}]`)), `${G.id}: the mark of Health in the text`);
    if (G.loan) ok(G.text.includes(`[+${G.loan.coin}]`) && G.text.includes(`[+${G.loan.debt}!]`), `${G.id}: the loan in the text`);
    if (G.payout) ok(G.text.includes(`[+${G.payout}]`), `${G.id}: the payout in the text`);
    if (G.takes) ok(G.text.includes(`takes [${G.takes}]`), `${G.id}: what is taken in the text`);
    if (G.bread) ok(G.text.includes(`[${G.bread.at}] or less`) && G.text.includes(`[+${G.bread.heal}]`), `${G.id}: the bread in the text`);
    if (G.decoy) ok(G.decoy.coin ? G.text.includes(`[${G.decoy.coin}]`) : /takes no \*\*coin\*\*/.test(G.text), `${G.id}: the purse in the text`);
    if (G.eats) ok(G.text.includes(`every ${G.eats.every}rd fight`) && G.text.includes(`[${G.eats.floor}] cards or fewer`) && G.text.includes(`[${G.eats.max}]`), `${G.id}: what is eaten in the text`);
    if (G.work) ok(G.text.includes(`[${G.work.coin}]`) && G.text.includes(`After ${G.work.times} such upgrades`) && G.text.includes(`1 of ${G.work.gears.n} pieces`), `${G.id}: the work in the text`);
    if (G.gifts) ok(G.text.includes(`[-${G.gifts.coin}]`), `${G.id}: the gifts in the text`);
    if (G.town && G.town.coin) ok(G.text.includes(`[+${G.town.coin}]`), `${G.id}: the coin of a town in the text`);
    if (G.grows) ok(/is upgraded/.test(G.text), `${G.id}: the text does not say that the card is upgraded`);
    const k = G.kit || {}; if (k.watch) ok(G.text.includes(`**Camp** risk each night [-${k.watch}!]%`), `${G.id}: the watch in the text`); else ok(!G.text.includes('**Camp**'), `${G.id}: names the Camp without a watch`);
    if (k.price) ok(G.text.includes(`Every price at a service [${k.price > 0 ? '+' : ''}${k.price}!]%`), `${G.id}: the price in the text`);
    if (k.room) ok(G.text.includes(`You can lead [${k.room}] more **follower**`), `${G.id}: the room in the text`);
    if (k.swift) ok(G.text.includes('Every way takes [1] day'), `${G.id}: every way in the text`);
    if (k.noToll) ok(G.text.includes('You pay no toll at a crossing'), `${G.id}: the toll in the text`);
    for (const T of [G.terms, G.lordTerms]) { if (!T) continue; if (T.hex) ok(G.text.includes(`[${T.hex}] **Hex**`), `${G.id}: the Hex in the text`); if (T.breakMore) ok(G.text.includes(`is [${T.breakMore}] **Health** higher`), `${G.id}: the breaking point in the text`); if (T.extraBody) ok(G.text.includes(`**Health** of the enemy [+${T.extraBody}!]`), `${G.id}: the enemy's Health in the text`); if (T.extraHit) ok(G.text.includes(`[+${T.extraHit}!]`), `${G.id}: the enemy's damage in the text`); if (T.noYield) ok(G.text.includes('You cannot **yield**'), `${G.id}: no yielding in the text`); }
    if (G.lordTerms) ok(G.text.includes('_In a fight against the lord of a land:_'), `${G.id}: the lord's terms are said to hold against a lord`); }
  // each legendary and mythic piece has a price of its own: a drawback or a condition
  for (const id of GEAR) { const G = D.gear[id]; if (G.tier < 3) continue; const k = G.kit || {}, cost = Object.values(k).some(n => n < 0) || k.noCamp || G.lost || G.lordTerms || G.gifts || G.interest || G.when || (G.card && /Debt|Guilt|Wound|Health/.test(X.CARDS[G.card].text)); ok(cost, `${id}: a legendary or mythic piece with no drawback and no condition`); }
  ok(GEAR.filter(id => D.gear[id].tier === 3).length >= 6 && GEAR.filter(id => D.gear[id].tier === 4).length >= 2, 'at least 6 legendary and 2 mythic pieces');
  // the thin cells are filled
  const cell = (slot, tier) => Object.values(D.gear).filter(G => G.slot === slot && G.tier === tier).length; ok(cell('feet', 3) >= 1 && cell('charm', 3) >= 1 && cell('off', 2) >= 3, 'legendary feet, legendary charms, rare off-hand'); }

// =====================================================================================================================
// 2. the rules
// =====================================================================================================================
// ---- room, and who does not travel with whom ----
{ const S = fresh(1); S.me.attr.presence = 0; R.refresh(S); eq(R.room(S), 1, 'room for 1 follower without Presence'); carry(S, 'straw-crown'); eq(R.room(S), 2, 'the Straw Crown: 1 more'); join(S, 'alewife', 'raven'); eq(S.me.followers.length, 2, 'two follow');
  // the crown is lost: one must go
  R.company.loseGear(S, 'straw-crown', []); upTo(S, M => M.kind === 'event'); ok(S.modal && S.modal.kind === 'event', 'with the crown gone, one follower must be sent away'); clear(S); eq(S.me.followers.length, 1, 'and one is'); }
{ const S = fresh(2); join(S, 'pilgrim'); const out = join(S, 'cunning-woman'); ok(!has(S, 'pilgrim') && has(S, 'cunning-woman') && /does not travel with/.test(words(out)), 'The Cunning Woman joins: The Pilgrim leaves'); eq(S.me.kit.nerve || 0, -1, 'her Maximum Nerve');
  const o2 = join(S, 'abbess-of-saint-hilds'); ok(!has(S, 'cunning-woman') && has(S, 'abbess-of-saint-hilds') && /does not travel with/.test(words(o2)), 'The Abbess joins: The Cunning Woman leaves'); }
{ const S = fresh(3); join(S, 'pack-mule', 'destrier'); ok(!has(S, 'pack-mule') && has(S, 'destrier'), 'The Destrier joins: The Pack Mule leaves'); }
{ const S = fresh(3); join(S, 'hound', 'raven'); const out = join(S, 'pale-horse'); ok(has(S, 'pale-horse') && !has(S, 'hound') && !has(S, 'raven'), 'The Pale Horse joins: no other animal stays'); const o2 = join(S, 'pack-mule'); ok(!has(S, 'pack-mule') && /does not stay near/.test(words(o2)), 'and none joins afterwards'); ok(/does not travel with/.test(words(out)), 'it is said'); }
{ const S = fresh(4); join(S, 'straggler'); const c = S.me.coin, out = join(S, 'catchpole'); ok(!has(S, 'straggler') && S.me.coin === c + D.followers.catchpole.takesIn.coin && /takes The Straggler in/.test(words(out)), 'The Catchpole takes The Straggler in, and is paid'); }

// ---- the Pack Mule: a second piece of the Pack slot ----
{ const S = fresh(5); ok(!R.slotsOf(S).includes(R.company.MULE), 'no Mule, no slot'); join(S, 'pack-mule'); ok(R.slotsOf(S).includes(R.company.MULE), 'the Mule has a slot');
  carry(S, 'couriers-satchel'); eq(S.me.gear.pack, 'couriers-satchel', 'the first piece goes to the Pack'); eq(R.swapOf(S, 'road-book'), { old: null, slot: 'pack', moved: 'couriers-satchel' }, 'what taking a second would do');
  carry(S, 'road-book'); eq([S.me.gear.pack, S.me.gear[R.company.MULE]], ['road-book', 'couriers-satchel'], 'the second: the first goes to the Mule'); eq(S.me.kit.named, 8, 'what the Mule carries still counts');
  const out = carry(S, 'strongbox'); eq([S.me.gear.pack, S.me.gear[R.company.MULE]], ['strongbox', 'road-book'], 'the third: the piece on the Mule is left behind'); ok(out.some(o => o.k === 'dropped' && o.id === 'couriers-satchel'), 'and it is said');
  const o2 = duel(S, 'slain', { body: 5 }); ok(!has(S, 'pack-mule') && !has(S, 'road-book') && has(S, 'strongbox') && /leaves you, because the fight ended with your Health at 5 or less/.test(words(o2)) && /Road-Book goes with The Pack Mule/.test(words(o2)), 'a fight ends at 5 Health: the Mule leaves with what it carries'); ok(!R.slotsOf(S).includes(R.company.MULE), 'and the slot is gone'); }
{ const S = fresh(5); join(S, 'pack-mule'); carry(S, 'travel-bread', 'decoy-purse'); duel(S, 'slain', { body: 6 }); ok(has(S, 'pack-mule'), 'at 6 Health the Mule stays'); }

// ---- prices and services ----
const shopOf = (S, id) => { quiet(S); assert(R.open(S, { service: id }), 'no service ' + id); return R.offersOf(S); };
// the prices of a service by the name of each offer (its wares are drawn anew at each opening, and a hire is not always there), taken from the service's own list so that every offer is in it
const usualOf = id => Object.fromEntries(D.services[id].offers.filter(o => o.label && o.price).map(o => [o.label, o.price]));
{ const S = fresh(6), base = usualOf('shrine'); quiet(S); carry(S, 'pilgrims-weeds', 'saints-finger'); const now = shopOf(S, 'shrine'); let seen = 0; now.forEach(o => { if (base[o.label]) { seen++; eq(o.price, Math.max(1, Math.ceil(base[o.label] * .5)), 'two pieces of 25 in 100 at a shrine'); ok(o.usual === base[o.label] && /Pilgrim’s Weeds: this price [−-]25%/.test(o.why) && /Saint’s Finger: this price [−-]25%/.test(o.why), 'the usual price and the reasons are told'); } }); ok(seen >= 3, 'a shrine has offers with a price');
  quiet(S); join(S, 'abbess-of-saint-hilds'); shopOf(S, 'shrine').forEach(o => { if (base[o.label]) eq(o.price, Math.max(1, Math.ceil(base[o.label] * .25)), 'no price falls by more than 75 in 100'); });
  const b2 = usualOf('smith'); shopOf(S, 'smith').forEach(o => { if (b2[o.label]) eq(o.price, b2[o.label], 'none of it counts at a smith'); }); }
{ const S = fresh(7), base = usualOf('leech'); quiet(S); carry(S, 'lepers-clapper', 'gilt-spurs', 'brass-signet'); shopOf(S, 'leech').forEach(o => { if (base[o.label]) eq(o.price, Math.ceil(base[o.label] * 1.25), 'the clapper, the spurs and the signet: 25 in 100 more'); }); }
{ const S = fresh(8); join(S, 'runaway-novice'); ok(shopOf(S, 'shrine').every(o => /Nothing is sold to you here/.test(o.off)), 'The Runaway Novice: a shrine sells nothing'); ok(shopOf(S, 'leech').some(o => !o.off || !/Nothing is sold/.test(o.off)), 'a healer does'); ok(!R.buy(S, 0) || true, 'nothing breaks'); quiet(S); shopOf(S, 'shrine'); ok(!R.buy(S, 0), 'and nothing can be bought there'); }
{ const S = fresh(8); carry(S, 'winding-sheet'); ok(shopOf(S, 'leech').every(o => /You carry Winding Sheet\. Nothing is sold to you here/.test(o.off)), 'the Winding Sheet: no healer'); const o = give(S, [['burden', 'dread', 1]]); eq(count(S, 'dread'), 0, 'and no Dread outside a fight'); }
{ const S = fresh(8); join(S, 'pale-horse'); ok(shopOf(S, 'leech').every(o => o.off) && shopOf(S, 'rest').every(o => o.off) && shopOf(S, 'smith').some(o => !/Nothing is sold/.test(o.off || '')), 'The Pale Horse: no healer and no rest'); }
{ // a hire that stands in one of so many places: laid out anew each time, about that often; a hire without the mark stands in every one
  const S = fresh(21), has = (sid, id) => R.serviceOffers(S, sid).some(o => JSON.stringify(o.fx || []).includes(`"${id}"`)); let ale = 0, mule = 0, six = 0; for (let i = 0; i < 600; i++) { if (has('rest', 'alewife')) ale++; if (has('farrier', 'pack-mule')) mule++; if (R.serviceOffers(S, 'muster-field').length > 5) six++; }
  ok(ale > 150 && ale < 250, `The Alewife stands in about one of 3 inns (${ale} of 600)`); eq(mule, 600, 'a farrier always has a mule'); ok(six > 90 && six < 220, `a muster field has six offers about one time in four (${six} of 600)`);
  for (const [sid, V] of Object.entries(D.services)) ok(V.offers.filter(o => !o.some).length <= 5, `${sid}: more than five offers that always stand`); }
{ // the Pedlar: gear is cheaper, and the old piece is paid for
  const S = fresh(9); quiet(S); R.open(S, { service: 'armourer' }); const raw = S.modal.offers, j = R.offersOf(S).findIndex(o => o.ware === 'gear'), k = R.offersOf(S).findIndex(o => !o.ware && o.price); ok(j >= 0 && k >= 0, 'an armourer sells gear and something else'); const p = R.offersOf(S)[j].price, q = R.offersOf(S)[k].price; quiet(S); join(S, 'pedlar'); R.open(S, { service: 'armourer', offers: raw }); eq(R.offersOf(S)[j].price, Math.ceil(p * .8), 'gear costs 20 in 100 less with The Pedlar'); eq(R.offersOf(S)[k].price, q, 'and nothing else does');
  quiet(S); join(S, 'pedlar'); carry(S, 'fen-pattens'); const c = S.me.coin, out = carry(S, 'gilt-spurs'); eq(S.me.coin, c + Math.floor(R.gearPrice('fen-pattens') / 2), 'he pays half the price of the old piece'); ok(/buys Fen Pattens from you/.test(words(out)), 'and it is said'); }

R.LAWS.second = 'none';   // EXPANSION 3R: what followers and gear add is counted here under the first laws. The second ones are played in x3r.test.js
// ---- the terms of a fight ----
const termsOf = (S, o) => { quiet(S); assert(R.fight(S, (o && o.foe) || FOE, Object.assign({ lvl: 0 }, o)), 'no fight'); const t = S.fight.terms || {}, f = S.fight.foe; return { t, f, F: S.fight }; };
{ const S = fresh(10), base = termsOf(S).f; quiet(S); join(S, 'cunning-woman'); const a = termsOf(S); eq(a.f.hex, (base.hex || 0) + 4, 'The Cunning Woman: every enemy starts with 4 Hex'); }
{ const S = fresh(10), b0 = termsOf(S).f.breakAt; ok(b0 > 0, 'an enemy that can break'); quiet(S); join(S, 'catchpole'); carry(S, 'bailiffs-tipstaff', 'gilt-spurs'); eq(termsOf(S).f.breakAt, b0 + 4 + 4, 'the Catchpole and the Tipstaff: the breaking point is 8 higher'); { const F = S.fight, f = F.foe; f.body = X.breaksAt(f); f.broke = F.round; F.round++; const Q = X.flight(S); ok(Q && Q.now, 'broken in the round before'); eq(Q.parts.find(p => p.from === 'hold').n, -25, 'the Catchpole and the Spurs: the chance to get away is 25% lower'); quiet(S); } eq(S.me.kit.atk, -1, 'the Tipstaff: attacks deal 1 less');
  const lord = termsOf(S, { foe: 'creditor', kind: 'boss' }); ok(!lord.f.breakAt && !X.breaksAt(lord.f), 'an enemy that never breaks still never does'); }
{ const S = fresh(11); join(S, 'quiet-woman', 'hostage'); carry(S, 'regicides-dirk', 'straw-crown'); const plain = termsOf(S), lord = termsOf(S, { foe: 'creditor', kind: 'boss' });
  ok(!plain.t.idle && !plain.f.hex && plain.t.noYield === true, 'against no lord: no Hex, no idle round; the Dirk forbids yielding'); eq([lord.t.idle, lord.t.hex, lord.t.extraHit, lord.t.extraBody], [1, 16, 1, 10], 'against a lord: The Quiet Woman and the Dirk give 16 Hex, 1 idle round holds, the Straw Crown is paid for'); }
{ const S = fresh(11); carry(S, 'the-high-crown'); const t = termsOf(S, { foe: 'creditor', kind: 'boss' }).t; eq([t.extraHit, t.extraBody], [2, 15], 'The High Crown against a lord'); eq([S.me.kit.room, S.me.kit.comp, S.me.kit.nerve], [1, 2, 1], 'and what it gives'); }
{ const S = fresh(12); carry(S, 'wisp-jar'); const a = termsOf(S); eq(a.t.foresee, 3, 'the Wisp-Jar: the first 3 rounds are seen'); ok(S.me.kit.light === 1 && S.me.kit.nerve === -1, 'a light, and 1 Maximum Nerve less'); }
{ const S = fresh(12); carry(S, 'aldhelms-shirt'); termsOf(S); eq(S.me.kit.atk || 0, 0, 'Thelan’s Shirt without a Wound: nothing'); quiet(S); give(S, [['burden', 'wound', 1]]); termsOf(S); eq(S.me.kit.atk, 3, 'with a Wound: attacks deal 3 more'); eq(S.me.kit.max, -5, 'and 5 Maximum Health less'); }
{ const S = fresh(12); carry(S, 'the-raven-banner'); join(S, 'alewife'); eq(S.me.kit.comp || 0, 0, 'The Raven Banner with 1 follower: nothing'); join(S, 'sexton'); eq([S.me.kit.comp, S.me.kit.ward], [3, 2], 'with 2 followers: Companion cards 3 more, 2 Guard each round');
  const out = duel(S, 'yield', duelOpts()); ok(!has(S, 'the-raven-banner') && /The Raven Banner is taken from you, because you yielded/.test(words(out)), 'a yield: the banner is taken'); }
{ const S = fresh(12); carry(S, 'even-hand', 'the-headsmans-axe'); eq(S.me.gear.hand, 'the-headsmans-axe', 'one Hand'); eq(S.me.kit.grd, -2, 'The Headsman’s Axe: 2 Guard less from each card'); quiet(S); carry(S, 'even-hand'); eq([S.me.kit.atk, S.me.kit.ward, S.me.kit.first], [3, 4, -2], 'Even-Hand'); carry(S, 'the-restless-boots'); eq(S.me.kit.first, -1, 'with The Restless Boots the first round is 1 Effort short'); }

// ---- what the end of a fight brings ----
{ const S = fresh(13); join(S, 'alewife'); const c = S.me.coin; const out = duel(S, 'slain'); ok(/The Alewife takes 2 coin/.test(words(out)), 'The Alewife takes 2 coin of every fight won'); }
{ const S = fresh(13); join(S, 'plague-doctor'); give(S, [['burden', 'wound', 2]]); duel(S, 'slain'); eq(count(S, 'wound'), 1, 'The Plague Doctor: a Wound less after a fight won'); clear(S); duel(S, 'slain'); clear(S); eq(count(S, 'wound'), 0, 'and another'); duel(S, 'slain');
  const M = upTo(S, M => M.kind === 'event' && M.from === 'The wage'); ok(M && /asks the wage: 4 coin/.test(M.text), 'after the 3rd fight won he asks the wage'); const c = S.me.coin; R.choose(S, 0); clear(S); ok(S.me.coin === c - 4 && has(S, 'plague-doctor'), 'paid: he stays');
  win(S, 3); const M2 = upTo(S, M => M.kind === 'event' && M.from === 'The wage'); ok(M2, 'and after the 6th'); R.choose(S, 1); clear(S); ok(!has(S, 'plague-doctor') && !S.me.deck.some(c => c.bound === 'follower:plague-doctor'), 'not paid: he leaves, with his card');
  const T = fresh(13); join(T, 'plague-doctor'); win(T, 3); const M3 = upTo(T, M => M.kind === 'event' && M.from === 'The wage'); T.me.coin = 2; eq(possible(T), [1], 'without the coin only leaving is possible'); }
{ const S = fresh(14); join(S, 'quiet-woman', 'catchpole', 'abbess-of-saint-hilds'); win(S, 3); ok(!sheet(S, M => M.kind === 'event' && M.from === 'The wage'), 'with The Abbess nobody asks a wage'); ok(/Asks nothing while The Abbess/.test(R.company.note(S, 'catchpole')), 'and the note of the follower says so'); }
{ const S = fresh(14); join(S, 'destrier'); win(S, 3); const M = upTo(S, M => M.kind === 'event' && M.from === 'Fodder'); ok(M && /needs fodder: 3 coin/.test(M.text), 'The Destrier needs fodder after the 3rd fight won'); const c = S.me.coin; R.choose(S, 1); clear(S); ok(!has(S, 'destrier') && S.me.coin === c + 10, 'not fed: it is sold for 10 coin'); }
{ const S = fresh(15); join(S, 'catchpole'); const a = duel(S, 'broke', duelOpts()); clear(S); const b = duel(S, 'slain', duelOpts()); ok(!/ransom/.test(words(a) + words(b)), 'The Catchpole: there is no ransom any more'); }
{ const S = fresh(16); join(S, 'journeyman-smith'); win(S, 2); ok(!sheet(S, M => M.from === 'Work at the fire'), 'The Journeyman Smith: no work before the 3rd fight won');
  for (let k = 1; k <= 4; k++) { clear(S); win(S, k === 1 ? 1 : 3); const M = upTo(S, M => M.kind === 'event' && M.from === 'Work at the fire'); ok(M, `work is offered (${k})`); const c = S.me.coin, ups = S.me.deck.filter(c => c.up).length; R.choose(S, 0); const P = upTo(S, M => M.kind === 'deck'); ok(P && P.why === 'upgrade', 'a card is chosen'); const i = S.me.deck.findIndex(c => R.eligible(S, c)); R.pickCard(S, i); eq(S.me.coin, c - 4, 'for 4 coin'); eq(S.me.deck.filter(c => c.up).length, ups + 1, 'and it is upgraded');
    if (k < 4) { clear(S); ok(has(S, 'journeyman-smith'), 'he stays'); } }
  const G = upTo(S, M => M.kind === 'gear'); ok(G && G.ids.length === 2 && G.ids.every(id => D.gear[id].slot === 'hand' && D.gear[id].tier >= 1) && !has(S, 'journeyman-smith'), 'after the 4th upgrade he leaves, and leaves 2 pieces for the Hand to choose from'); }
{ const S = fresh(17); join(S, 'hungry-child'); while (S.me.deck.length < 14) S.me.deck.push({ id: S.me.deck[0].id }); const n = S.me.deck.length; ok(n > 10, 'a deck of more than 10 cards'); give(S, [['burden', 'wound', 1]]); win(S, 3); const M = upTo(S, M => M.kind === 'deck'); ok(M && M.must && M.why === 'remove' && /eats 1 card/.test(M.title), 'The Hungry Child eats after the 3rd fight won');
  const w = S.me.deck.findIndex(c => c.id === 'wound'); ok(R.eligible(S, S.me.deck[w]), 'a Burden may be given to it'); ok(!R.pickCard(S, null) || S.modal === M, 'it cannot be refused'); R.pickCard(S, w); clear(S); eq(count(S, 'wound'), 0, 'the Wound is eaten'); eq(S.me.deck.length, n, 'and nothing else');
  S.me.deck = S.me.deck.slice(0, 10); const mx = S.me.max; win(S, 3); clear(S); eq(S.me.max, mx - 2, 'with 10 cards it eats of you: 2 Maximum Health'); eq(S.me.deck.length, 10, 'and no card');
  give(S, [['unfollow', 'hungry-child']]); ok(has(S, 'hungry-child'), 'it does not leave'); quiet(S); give(S, [['dismiss']]); ok(!S.modal || !(S.modal.options || []).some(o => /Hungry Child/.test(o.label)), 'and cannot be sent away'); }
{ const S = fresh(18); carry(S, 'torc-of-the-ring-giver'); join(S, 'alewife', 'sexton'); const c = S.me.coin; win(S, 2); clear(S); const out = duel(S, 'slain'); ok(/you give 2 coin to each follower with you/.test(words(out)), 'the Torc: gifts after the 3rd fight won'); eq([S.me.kit.room, S.me.kit.comp], [1, 1], 'and what it gives'); }
{ const S = fresh(18); carry(S, 'the-red-ledger'); win(S, 2); clear(S); eq(count(S, 'debt'), 0, 'The Red Ledger: no Debt yet'); duel(S, 'slain'); eq(count(S, 'debt'), 1, 'the interest after the 3rd fight won'); }
{ const S = fresh(19); join(S, 'moneylenders-bruiser'); eq([S.me.coin, count(S, 'debt')], [230, 2], 'The Moneylender’s Bruiser: 30 coin and 2 Debt'); duel(S, 'slain'); ok(has(S, 'moneylenders-bruiser'), 'he stays while a Debt is left'); clear(S); S.me.deck = S.me.deck.filter(c => c.id !== 'debt'); const out = duel(S, 'slain'); ok(!has(S, 'moneylenders-bruiser') && /no Debt is left/.test(words(out)), 'paid off: he leaves'); }
{ const S = fresh(20); join(S, 'straggler'); const c = S.me.coin, out = duel(S, 'slain', { body: 8 }); ok(!has(S, 'straggler') && /leaves you, because the fight ended with your Health at 8 or less/.test(words(out)), 'The Straggler leaves at 8 Health'); ok(out.some(o => o.k === 'coin' && o.n === -10), 'and takes 10 coin'); }
{ const S = fresh(20); carry(S, 'travel-bread'); duel(S, 'slain', { body: 9 }); ok(has(S, 'travel-bread'), 'Travel Bread: kept at 9 Health'); clear(S); const out = duel(S, 'slain', { body: 8 }); ok(!has(S, 'travel-bread') && S.me.body === 18 && /You eat Travel Bread/.test(words(out)), 'eaten at 8: 10 Health, and gone'); }
{ const S = fresh(21); carry(S, 'hemlock-vial'); ok(count(S, 'g-hemlock') === 1, 'the Hemlock Vial brings its card'); duel(S, 'slain'); ok(has(S, 'hemlock-vial'), 'not played: kept'); clear(S); duel(S, 'slain', { during: (S, F) => { F.spent = (F.spent || []).concat([{ id: 'g-hemlock' }]); } }); ok(!has(S, 'hemlock-vial') && count(S, 'g-hemlock') === 0, 'played: the vial is gone, and its card'); }
{ // growing
  const S = fresh(22); join(S, 'poachers-daughter'); win(S, 5); clear(S); ok(!S.me.deck.find(c => c.id === 'f-from-the-trees').up && /Fights won together: 5 of 6/.test(R.company.note(S, 'poachers-daughter')), 'The Poacher’s Daughter: 5 of 6'); const out = duel(S, 'slain'); ok(S.me.deck.find(c => c.id === 'f-from-the-trees').up && /has learned on the road/.test(words(out)), 'after the 6th fight won her card is upgraded');
  const T = fresh(22); join(T, 'poor-knight'); duel(T, 'slain'); ok(!T.me.deck.find(c => c.id === 'f-lance-couched').up, 'The Poor Knight: an ordinary fight teaches nothing'); clear(T); duel(T, 'slain', { foe: 'creditor', kind: 'boss' }); ok(T.me.deck.find(c => c.id === 'f-lance-couched').up, 'a lord beaten: Lance Couched is upgraded'); }
{ // yielding
  const S = fresh(23); join(S, 'gutter-boy', 'poor-knight', 'gleeman'); S.me.coin = 100; const out = duel(S, 'yield', duelOpts()); ok(!has(S, 'gutter-boy') && !has(S, 'poor-knight') && has(S, 'gleeman'), 'a yield: The Gutter Boy and The Poor Knight leave'); eq(S.me.coin, 45, 'half the coin, and 5 with the boy'); eq(count(S, 'shame'), 1, 'The Gleeman sings of it: Shame');
  clear(S); duel(S, 'slain', duelOpts()); eq(count(S, 'shame'), 0, 'Shame is removed by the next fight won in which you could have yielded'); }
{ const S = fresh(23); carry(S, 'decoy-purse'); S.me.coin = 100; const out = duel(S, 'yield', duelOpts()); eq(S.me.coin, 92, 'the Decoy Purse: 8 coin at most'); ok(!has(S, 'decoy-purse') && /takes 8 coin and no more/.test(words(out)), 'and it is gone');
  const T = fresh(23); carry(T, 'decoy-purse'); T.me.coin = 10; duel(T, 'yield', duelOpts()); ok(T.me.coin === 5 && has(T, 'decoy-purse'), 'where half is less than 8 the purse is kept');
  const U = fresh(23); carry(U, 'strongbox'); U.me.coin = 100; const o3 = duel(U, 'yield', duelOpts()); ok(U.me.coin === 100 && has(U, 'strongbox') && /takes no coin/.test(words(o3)), 'the Strongbox: no coin is taken, and it stays'); eq(U.me.kit.lure, 5, 'but it draws company at night'); }
{ const S = fresh(23); carry(S, 'the-high-crown'); join(S, 'alewife', 'sexton', 'raven', 'pedlar', 'plague-doctor'); eq(S.me.followers.length, 5, 'Presence 6 and the crown: 5 followers'); duel(S, 'yield', duelOpts()); ok(!has(S, 'the-high-crown'), 'a yield: the crown is taken'); const M = sheet(S, M => M.kind === 'event' && (M.options || []).length >= 5); ok(M, 'and one follower too many must go'); clear(S); eq(S.me.followers.length, 4, 'four are left'); }
{ // Guilt
  const S = fresh(24); join(S, 'sexton', 'poor-knight', 'abbess-of-saint-hilds'); carry(S, 'sword-of-the-order'); const out = give(S, [['burden', 'guilt', 1]]); ok(!S.me.followers.length && !has(S, 'sword-of-the-order') && /Sword of the Order breaks/.test(words(out)), 'Guilt: The Sexton, The Poor Knight and The Abbess leave, and the Sword of the Order breaks');
  const T = fresh(24); join(T, 'sexton'); duel(T, 'slain', { during: S => { S.me.deck.push({ id: 'guilt' }); } }); ok(!has(T, 'sexton'), 'Guilt from a fight counts as well'); }
{ // the Hostage
  const S = fresh(25), at = S.map.at, realm = R.favourOf(S, at), n0 = realm ? realm.n : 0; join(S, 'hostage'); if (realm) eq(R.favourOf(S, at).n, n0 - 1, 'The Hostage: favour with the realm you stand in falls by 1'); duel(S, 'slain'); ok(has(S, 'hostage'), 'an ordinary fight: he stays'); clear(S); const c = S.me.coin, out = duel(S, 'slain', { foe: 'creditor', kind: 'boss' }); ok(!has(S, 'hostage') && out.some(o => o.k === 'coin' && o.n === 45), 'a lord beaten: 45 coin, and he goes home'); }
{ // trophies: only the lord carries them
  for (const [foe, id] of [['revenant-knight', 'even-hand'], ['flayedprior', 'aldhelms-shirt'], ['jarl', 'torc-of-the-ring-giver'], ['hollowking', 'the-high-crown'], ['creditor', 'the-red-ledger']]) { const S = fresh(26); duel(S, 'broke', { foe, kind: 'boss' }); ok(!sheet(S, M => M.kind === 'gear' && M.ids.includes(id)), `${id}: a lord who broke leaves nothing`); clear(S);
    duel(S, 'slain', { foe, kind: 'boss' }); const M = sheet(S, M => M.kind === 'gear' && M.ids.length === 1 && M.ids[0] === id); ok(M && /^Only /.test(M.title), `${id} is left by ${foe}, slain`); upTo(S, X => X === M); R.takeGear(S, 0); clear(S); ok(has(S, id), 'and can be taken'); duel(S, 'slain', { foe, kind: 'boss' }); ok(!sheet(S, M => M.kind === 'gear' && M.ids.includes(id)), 'once in a run'); }
  const S = fresh(26); duel(S, 'slain', { foe: 'palerider', kind: 'boss' }); const M = upTo(S, M => M.kind === 'event' && M.title === 'The Pale Horse'); ok(M && /may join you as a follower/.test(M.text), 'The Pale Horse stays where the Pale Rider fell'); R.choose(S, 0); clear(S); ok(has(S, 'pale-horse'), 'and joins'); }

R.LAWS.second = 'half';
// ---- the road ----
{ const S = fresh(27), way = (kind, days) => ({ kind, days }); eq([R.daysOf(S, way('road', 3)), R.daysOf(S, way('path', 3))], [3, 3], 'the days of a way as they are');
  carry(S, 'fen-pattens'); eq([R.daysOf(S, way('path', 3)), R.daysOf(S, way('ford', 2)), R.daysOf(S, way('pass', 2)), R.daysOf(S, way('road', 3)), R.daysOf(S, way('ferry', 3)), R.daysOf(S, way('path', 1))], [2, 1, 1, 3, 3, 1], 'Fen Pattens: a path, a ford or a pass of 2 days or more is 1 day shorter');
  join(S, 'poachers-daughter'); eq(R.daysOf(S, way('path', 3)), 1, 'with The Poacher’s Daughter 1 more'); eq(R.daysOf(S, way('path', 2)), 1, 'never less than 1 day');
  const T = fresh(27); join(T, 'destrier'); eq([R.daysOf(T, way('road', 3)), R.daysOf(T, way('track', 2)), R.daysOf(T, way('ferry', 3)), R.daysOf(T, way('road', 1))], [2, 1, 3, 1], 'The Destrier: every way over land of 2 days or more is 1 day shorter, a ferry is not');
  const U = fresh(27); carry(U, 'the-restless-boots'); eq([R.daysOf(U, way('road', 4)), R.daysOf(U, way('ferry', 3))], [1, 1], 'The Restless Boots: every way takes 1 day'); ok(/You cannot make camp/.test(R.campOff(U)), 'and no camp can be made');
  // the ways of the run say the same, and a day passes for each
  const V = fresh(28); const long = () => R.ways(V).find(w => w.days >= 2); let n = 0; while (!long() && n++ < 40) { R.travel(V, R.ways(V)[0].site); clear(V); quiet(V); } const w = long(); if (w) { join(V, 'pale-horse'); const w2 = R.ways(V).find(x => x.site === w.site); eq(w2.days, 1, 'The Pale Horse: the ways of the run take 1 day'); const day = V.map.day; R.travel(V, w.site); eq(V.map.day, day + 1, 'and 1 day passes'); } }
{ // what is known ahead
  const S = fresh(29), near = [...R.within(S, S.map.at, 2).keys()].filter(id => id !== S.map.at), far = [...R.within(S, S.map.at, 3).keys()]; ok(near.some(id => R.know(S, id) < 2), 'without a guide not every site within 2 moves is known'); join(S, 'raven'); ok(near.every(id => R.know(S, id) >= 2), 'The Raven: the kind of every site within 2 moves');
  const T = fresh(29); carry(T, 'road-book'); ok(far.every(id => R.know(T, id) >= 2), 'the Road-Book: within 3 moves'); }
{ // camp
  const S = fresh(30), P0 = R.campPlan(S), a0 = P0.nights.length ? P0.nights[0].body : null, r0 = P0.nights.length ? P0.nights[0].risk : null; S.me.body = 5; const plan = S2 => { S2.me.body = 5; return R.campPlan(S2); };
  const base = plan(fresh(30)), cloak = (() => { const T = fresh(30); carry(T, 'travellers-cloak'); join(T, 'alewife'); return plan(T); })(); if (base.nights.length && cloak.nights.length) eq(cloak.nights[0].body - base.nights[0].body - (cloak.byWork ? cloak.byWork.forage : 0), 5, 'the Traveller’s Cloak and The Alewife: 5 Health more each night');   // THE WORK (changed): beside what she forages that night (work.js)
  const box = (() => { const T = fresh(30); carry(T, 'strongbox'); return plan(T); })(), clap = (() => { const T = fresh(30); carry(T, 'lepers-clapper'); return plan(T); })();
  if (base.nights.length && base.nights[0].risk > 10 && base.nights[0].risk < 90) { eq(box.nights[0].risk, base.nights[0].risk + 5, 'the Strongbox: 5 in 100 more risk'); eq(clap.nights[0].risk, base.nights[0].risk - 10, 'the Leper’s Clapper: 10 in 100 less'); } }
{ // a night with The Sexton
  let done = false; for (let seed = 31; seed < 60 && !done; seed++) { const S = fresh(seed); S.me.body = 4; if (R.campOff(S)) continue; join(S, 'sexton'); give(S, [['burden', 'dread', 2]]); S.me.deck.push({ id: 'doubt' }); ok(R.camp(S, 1), 'a night in camp'); if (S.fight || S.over) continue; eq(count(S, 'dread'), 1, 'The Sexton: 1 Dread less after a night in camp'); eq(count(S, 'doubt'), X.CARDS.doubt ? 1 : 1, 'and the Doubt waits its turn'); done = true; } ok(done, 'a camp could be made somewhere'); }
{ // crossings and tolls
  let done = 0; for (let seed = 1; seed <= 12 && done < 2; seed++) { const S = fresh(seed), s = siteOf(S, (s, d) => s.kind === 'crossing' && d && d.toll); if (!s) continue;
    const T = fresh(seed); R.jump(T, s.id, true); ok(T.modal && T.modal.kind === 'event' && /A toll of \d+ coin is asked here\./.test(T.modal.text), 'a crossing asks its toll');
    for (const id of ['pilgrims-weeds', 'lepers-clapper']) { const U = fresh(seed); carry(U, id); const c = U.me.coin; R.jump(U, s.id, true); ok(U.modal && U.modal.kind === 'result' && /is asked here, but not of you/.test(U.modal.text), `${id}: no toll is asked`); clear(U); ok(!U.fight && !U.modal && !U.map.busy && U.map.done[s.id] && U.me.coin === c, 'you cross without paying and without a fight'); } done++; } ok(done > 0, 'a crossing with a toll stands on the map'); }
{ // the Drowned Man's Mail
  let done = false; for (let seed = 1; seed <= 30 && !done; seed++) { const S = fresh(seed); let n = 0; const wet = () => R.ways(S).find(w => ['ford', 'ferry', 'bridge'].includes(w.way)); while (!wet() && n++ < 30) { R.travel(S, R.ways(S)[n % R.ways(S).length].site); clear(S); quiet(S); if (S.over) break; } const w = wet(); if (!w || S.over) continue; carry(S, 'drowned-mans-mail'); eq(S.me.kit.ward, 5, 'the Drowned Man’s Mail: 5 Guard each round'); const k = count(S, 'fenwater'); R.travel(S, w.site); eq(count(S, 'fenwater'), k + 1, 'over water: 1 Fen-Water'); done = true; } ok(done, 'a ford, a ferry or a bridge was found'); }
{ // a town entered for the first time
  let done = false; for (let seed = 1; seed <= 20 && !done; seed++) { const S0 = fresh(seed), t = siteOf(S0, (s, d) => s.kind === 'town' && d && !d.event); if (!t) continue;
    const S = fresh(seed); join(S, 'gutter-boy'); carry(S, 'the-red-ledger'); const c = S.me.coin; R.jump(S, t.id, true); const M = upTo(S, M => M.kind === 'town'); ok(M && S.me.coin === c + 13, 'a town: 3 coin with The Gutter Boy, 10 with The Red Ledger'); ok(/The Gutter Boy: you gain 3 coin\./.test(M.said) && /The Red Ledger: you gain 10 coin\./.test(M.said), 'and the town’s sheet says so');
    clear(S); quiet(S); const c2 = S.me.coin; R.jump(S, t.id, true); clear(S); R.visit(S); clear(S); eq(S.me.coin, c2, 'only the first time');
    const others = R.world(S).sites.filter(s => s.kind === 'town' && s.id !== t.id && !R.dealt(S, s.id).event).slice(0, 3); for (const o of others) { quiet(S); R.jump(S, o.id, true); clear(S); } if (others.length === 3) { ok(S.me.deck.find(c => c.id === 'f-quick-fingers').up, 'after the 4th such place Quick Fingers is upgraded'); done = true; } } ok(done, 'four towns without an event were found'); }
{ // doors
  const S0 = fresh(1), s = siteOf(S0, (s, d) => s.kind === 'event' && d && d.doors); if (s) { const S = fresh(1); R.jump(S, s.id, true); const M = S.modal; if (M && M.kind === 'doors') { ok(!M.reveal, 'doors are shut'); const T = fresh(1); join(T, 'runaway-novice'); R.jump(T, s.id, true); ok(T.modal && T.modal.kind === 'doors' && T.modal.reveal, 'The Runaway Novice: you see what is behind every door'); } } }
{ // Favour that rises
  const S = fresh(40); carry(S, 'couriers-satchel'); join(S, 'gleeman'); eq(S.me.kit.named, 16, 'the Courier’s Satchel and The Gleeman: 16 coin when your Favour with a realm rises');
  const at = R.world(S).sites.find(s => s.realm >= 0 && s.kind === 'town'); S.map.at = at.id; S.me.nerve = 1; let k = 0;
  const rise = () => { const id = 'n' + k++; S.map.errands.push({ id, kind: 'word', by: at.id, realm: at.realm, to: at.id, land: at.land, days: 1, lvl: 0, coin: 0, tier: 0, took: 0, last: null }); S.me.deck.push({ id: R.ERRANDS.card, errand: id }); R.apply(S, [['errand', 'keep', id]], []); quiet(S); };
  const coin = S.me.coin; rise(); eq([S.map.favour[at.realm], S.me.coin - coin, S.me.nerve], [1, 16, 2], 'the coin comes, and the song gives 1 Nerve'); S.map.favour[at.realm] = 3; const c2 = S.me.coin; rise(); eq(S.me.coin, c2, 'where it cannot rise, nothing is paid'); }

// ---- every sheet these rules lay can be read and played to its end, and a run with all of it saves and loads ----
{ const S = fresh(41); join(S, 'plague-doctor', 'journeyman-smith', 'hungry-child'); carry(S, 'torc-of-the-ring-giver', 'the-red-ledger'); for (let i = 0; i < 12; i++) { duel(S, 'slain'); for (let n = 0; S.modal && n < 30; n++) { const M = S.modal; if (M.kind === 'event') { for (const o of M.options) ok(Array.isArray(R.gives(S, o)), 'an option cannot be read'); } clear(S, X => X !== M); if (S.modal === M) clear(S); } const T = R.tidy(JSON.parse(JSON.stringify(S))); eq(JSON.parse(JSON.stringify(T.me)), JSON.parse(JSON.stringify(S.me)), 'the run saves and loads'); } ok(!S.over, 'twelve fights with wages, work, gifts, interest and a hungry child'); }

// =====================================================================================================================
// 3. the sources
// =====================================================================================================================
const src = {}; for (const id of FOLLOWERS.concat(GEAR)) src[id] = { services: {}, events: {}, lords: {}, named: 0, draws: 0, start: [], runs: 0 };
const givesIt = (fx, id) => JSON.stringify(fx || []).includes(`"${id}"`);
// what hires or sells by name
const HIRE = {}; for (const [sid, V] of Object.entries(D.services)) for (const o of V.offers || []) for (const id of FOLLOWERS.concat(GEAR)) if (givesIt(o.fx, id) || o.id === id) (HIRE[sid] = HIRE[sid] || new Set()).add(id);
const SOME = {}; for (const [sid, V] of Object.entries(D.services)) for (const o of V.offers || []) if (o.some) for (const id of FOLLOWERS) if (givesIt(o.fx, id)) SOME[sid + ':' + id] = o.some;   // a hire that stands in one of so many such places
const EV = {}; for (const e of D.events) for (const id of FOLLOWERS.concat(GEAR)) if (e.options.some(o => givesIt(o.fx, id))) (EV[e.id] = EV[e.id] || new Set()).add(id);
for (const h of Object.keys(D.heroes)) for (const id of [].concat(D.heroes[h].gear || [], D.heroes[h].followers || [])) if (src[id]) src[id].start.push(h);
let seats = 0, places = 0;
for (let seed = 1; seed <= SEEDS; seed++) { const S = R.newRun(seed, 'sergeant'), W = R.world(S);
  for (const s of W.sites) { if (!s) continue; const d = R.dealt(S, s.id); if (!d) continue; places++;
    const shops = d.services || [];   // of a town, and of a service that stands by itself
    for (const sid of shops) for (const id of HIRE[sid] || []) src[id].services[sid] = (src[id].services[sid] || 0) + 1;
    if (d.event && EV[d.event]) for (const id of EV[d.event]) src[id].events[d.event] = (src[id].events[d.event] || 0) + 1;
    if (s.kind === 'lord') { seats++; for (const id of FOLLOWERS.concat(GEAR)) { const G = D.followers[id] || D.gear[id]; if (G.of && G.of === d.foe) src[id].lords[d.foe] = (src[id].lords[d.foe] || 0) + 1; } }
    const txt = JSON.stringify(d); for (const id of GEAR) if (!D.gear[id].unique && txt.includes(`"${id}"`)) src[id].named++; } }
// what a draw of gear can bring: the draws the game makes (spoils of a lord, a cache, an event, a lot)
{ const S = R.newRun(7, 'sergeant'); for (const tier of [[0, 1], [0, 2], [1, 2], [2, 2], [1, 3], [2, 3]]) for (let i = 0; i < 400; i++) for (const id of R.drawGear(S, { n: 2, tier })) if (src[id]) src[id].draws++; }
// whole runs, played by the bot: what was really taken
let played = 0, stepsAll = 0; const heroes = Object.keys(D.heroes);
for (let i = 0; i < RUNS; i++) { const seed = 500 + i, hero = heroes[i % heroes.length]; let a = seed * 7919 + 1; const r = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }, S = R.newRun(seed, hero), got = new Set();
  for (let n = 0; n < 30000 && !S.over; n++) { Sim.runStep(S, r, 'plain'); stepsAll++; for (const id of S.me.followers.concat(Object.values(S.me.gear))) if (src[id] && !got.has(id)) { got.add(id); src[id].runs++; }
    assert(R.room(S) >= 0 || S.modal || S.queue.length || S.fight, `run ${seed}: more followers than there is room for`); assert(Object.keys(S.me.gear).every(s => s !== R.company.MULE || S.me.followers.includes('pack-mule')), `run ${seed}: a piece on a Mule that is not there`); } played++; }

const lines = []; let bare = 0;
for (const id of FOLLOWERS.concat(GEAR)) { const x = src[id], G = D.followers[id] || D.gear[id], kind = D.followers[id] ? 'follower' : `gear, ${R.SLOTS[G.slot]}`, parts = [];
  const sv = Object.entries(x.services); if (sv.length) parts.push('hired or sold at ' + sv.map(([k, n]) => `${D.services[k].name} (${SOME[k + ':' + id] ? `one in ${SOME[k + ':' + id]} of ${n} places` : `${n} places`})`).join(', '));
  const ev = Object.entries(x.events); if (ev.length) parts.push('the event ' + ev.map(([k, n]) => `“${D.events.find(e => e.id === k).name}” (${n} sites)`).join(', '));
  const ld = Object.entries(x.lords); if (ld.length) parts.push('left by ' + ld.map(([k, n]) => `${X.FOES[k].name}, slain (${n} seats)`).join(', '));
  if (x.named) parts.push(`named as a ware, a cache or a reward at ${x.named} sites`); if (x.draws) parts.push(`drawn ${x.draws} times in 4800 draws of gear`); if (x.start.length) parts.push('start gear of ' + x.start.join(', ')); if (x.runs) parts.push(`taken in ${x.runs} of ${played} runs`);
  const real = sv.length + ev.length + ld.length + (x.named ? 1 : 0) + (x.draws ? 1 : 0) + x.start.length; if (!real) bare++;
  lines.push(`  ${G.name.padEnd(28)} ${['Common', 'Uncommon', 'Rare', 'Legendary', 'Mythic'][G.tier].padEnd(9)} ${kind.padEnd(13)} ${parts.join('; ') || 'NO SOURCE'}`); ok(real > 0, `${id} can come from nowhere`); }
if (LIST) { console.log(`Where each new thing can come from, over the worlds of ${SEEDS} seeds (${places} sites, ${seats} seats of lords):`); for (const l of lines) console.log(l); }
// every hiring service and every event of the company stands somewhere on the worlds looked at
for (const sid of Object.keys(HIRE)) ok(FOLLOWERS.concat(GEAR).some(id => src[id].services[sid]), `the service ${sid} stands nowhere in ${SEEDS} worlds`);
for (const eid of Object.keys(EV)) ok(FOLLOWERS.concat(GEAR).some(id => src[id].events[eid]) || SEEDS < 4, `the event ${eid} is dealt nowhere in ${SEEDS} worlds`);
const taken = FOLLOWERS.concat(GEAR).filter(id => src[id].runs).length;
console.log(`The second company: ${checks} checks passed. ${FOLLOWERS.length} followers and ${GEAR.length} pieces of gear, each with a source in ${SEEDS} worlds (${places} sites, ${seats} seats).${RUNS ? ` ${played} whole runs played by the bot (${stepsAll} steps): ${taken} of ${FOLLOWERS.length + GEAR.length} new things were taken in at least one of them.` : ''}${LIST ? '' : ' LIST=1 prints the list.'}`);
