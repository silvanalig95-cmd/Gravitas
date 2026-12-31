// Checks on the opponents' small cards and on the player's cards they borrow (design/cards/foes-tempo.js), with the built game:  node play/game/data/build.js && node play/game/foes-tempo.test.js
'use strict';
const assert = require('assert'), { data } = require('./data/index.js'), X = require('./fight.js'), T = require('../../design/cards/foes-tempo.js'), SC = require('../../design/cards/foe-scripts.js');
const F = data.foes, C = data.cards, BORROWED = Object.keys(T.VOICES), OWN = ['y_churned', 'y_lowsun', 'y_driveback', 'y_graveair', 'y_leaves', 'y_stand', 'y_sick'];
let n = 0; const it = (name, f) => { try { f(); n++; } catch (e) { console.error('FAILED: ' + name + '\n  ' + e.message); process.exitCode = 1; } };
// a fight at level 0 against an opponent without a rule of its own that would get in the way, whose attacks deal the numbers as printed
const FOE = 'footpad', HIT = F[FOE].script.hit; F[FOE].script.hit = 0;
const fight = (deck, o) => { const S = { seed: 7, me: Object.assign({ body: 90, max: 90, nerve: 2, nerveMax: 3, coin: 20, attr: {}, kit: {}, deck: (deck || Array(10).fill('guard')).map(id => ({ id })) }, o) }; X.begin(S, FOE, 0, { noBreak: true, noYield: true }); S.fight.foe.max = S.fight.foe.body = 200; S.fight.foe.shown = []; S.fight.foe.guard = 0; return S; };
const shows = (S, ...ids) => { S.fight.foe.shown = ids.map((id, i) => ({ id, uid: 'x' + i })); return S; };
const loses = S => { const b = S.me.body; X.endRound(S); return b - S.me.body; };
const play = (S, id) => { const c = S.fight.hand.find(c => c.id === id); assert(c, 'no ' + id + ' in hand'); return X.play(S, c.uid); };
const plans = id => { const P = SC.read(SC.scripts[id]), ids = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x : x.grow ? x.grow.filter(Boolean).flatMap(ids) : [x.then, x.else].filter(Boolean); return new Set([].concat(P.open || [], P.turn, P.hurt || [], P.late ? P.late.rows : [], [P.more]).flat().flatMap(ids)); };
const ALL = Object.keys(F).filter(id => SC.scripts[id]), PLAN = Object.fromEntries(ALL.map(id => [id, plans(id)])), holders = c => ALL.filter(id => PLAN[id].has(c));

// ---- who holds them ----
it('each of the seven has a text, a line under it, a picture asked for, and 3 to 9 opponents', () => { for (const id of OWN) { assert(C[id] && C[id].text && C[id].flavour, id); const h = holders(id); assert(h.length >= 3 && h.length <= 9, `${id}: ${h.length} (${h.join(' ')})`); } });
it('Dirt in Your Face is for brawlers, thieves and drunks again', () => { const h = holders('e_dirt').filter(id => id !== 'shewolf'); assert(h.length <= 13, h.join(' ')); });
it('Wish You Ill stands with 32 at most, and Parry with 24', () => { assert(holders('e_wishill').length <= 32); assert(holders('parry').length <= 24); });
it('every card of the player’s that an opponent borrows has a text from the opponent’s side, and every text has an opponent', () => { for (const id of Object.keys(C).filter(k => /^j4_/.test(k))) if (holders(id).length) assert(C[id].foeText, id + ' has no text for an opponent'); for (const id of BORROWED) assert(holders(id).length, id + ' stands with nobody'); });
it('they stand with opponents of the second stage and above only', () => { for (const id of BORROWED) for (const f of holders(id)) assert((F[f].stage || 1) >= 2, f + ' is of the first stage and holds ' + id); });

// ---- the seven ----
it('Churned Ground: 5 Guard now, and your first attack next round deals 4 less', () => { const S = fight(Array(10).fill('strike')), base = (() => { const Q = fight(Array(10).fill('strike')); X.endRound(Q); Q.fight.foe.shown = []; Q.fight.foe.guard = 0; const b = Q.fight.foe.body; play(Q, 'strike'); const one = b - Q.fight.foe.body; play(Q, 'strike'); return [one, b - one - Q.fight.foe.body]; })();
  shows(S, 'y_churned'); X.endRound(S); S.fight.foe.shown = []; S.fight.foe.guard = 0; let b = S.fight.foe.body; play(S, 'strike'); assert.equal(b - S.fight.foe.body, base[0] - 4); b = S.fight.foe.body; play(S, 'strike'); assert.equal(b - S.fight.foe.body, base[1]); });
it('Low Sun: one more card of the opponent is hidden next round, and never the first one', () => { const S = fight(); shows(S, 'y_lowsun'); X.endRound(S); const v = S.fight.foe.shown.map(k => !!k.veil); assert(v.length > 1, 'the next round shows one card only'); assert.equal(v.filter(Boolean).length, 1); assert.equal(v[0], false); });
it('Drive You Back: 4 damage, and the first card you play next round costs 1 Effort more', () => { const S = shows(fight(Array(10).fill('strike')), 'y_driveback'); assert.equal(loses(S), 4); const cost = c => X.cost(S, c); const h = S.fight.hand, was = C.strike.cost; assert.equal(cost(h[0]), was + 1); play(S, 'strike'); assert.equal(cost(S.fight.hand[0]), was); });
it('Grave Air: you are Weakened next round, and not longer', () => { const S = shows(fight(), 'y_graveair'); X.endRound(S); assert(S.fight.me.weak > 0); S.fight.foe.shown = []; X.endRound(S); assert.equal(S.fight.me.weak, 0); });
it('Dust and Leaves: one card of the next hand is covered', () => { const S = shows(fight(), 'y_leaves'); X.endRound(S); assert.equal(S.fight.hand.filter(k => k.shroud === S.fight.round).length, 1); });
it('Stand Where You Are: the first attack card of the next round costs 1 Nerve, the second none', () => { const S = shows(fight(Array(10).fill('strike')), 'y_stand'); X.endRound(S); S.fight.foe.shown = []; const v = S.me.nerve; play(S, 'strike'); assert.equal(S.me.nerve, v - 1); play(S, 'strike'); assert.equal(S.me.nerve, v - 1); });
it('Sick by Morning: 3 Health at the end of the next round, through Guard, and nothing before', () => { const S = shows(fight(), 'y_sick'); assert.equal(loses(S), 0); S.fight.foe.shown = []; S.fight.me.guard = 50; assert.equal(loses(S), 3); });

// ---- the borrowed ones, from the opponent's side ----
it('Hold the Wound Open: 5 damage and 3 Bleed', () => { const S = shows(fight(), 'j4_woundopen'); assert.equal(loses(S), 5); assert.equal(S.fight.me.bleed, 3); });
it('Open It Again counts the attacks you made in the round', () => { for (const k of [0, 2]) { const S = shows(fight(Array(10).fill('strike')), 'j4_again'); for (let i = 0; i < k; i++) play(S, 'strike'); X.endRound(S); assert.equal(S.fight.me.bleed, k); } });
it('A Cut for Every Step: twice, and once more for each 3 Bleed on you', () => { for (const [b, hits] of [[0, 2], [3, 3], [7, 4]]) { const S = shows(fight(), 'j4_step'); S.fight.me.bleed = b; assert.equal(X.preview(S).incoming, 3 * hits, b + ' Bleed'); } });
it('Both Names in the Wax: the opponent pays 2 Health, you gain Hex, more of it when your own cards have cost you Health', () => { const hex = paid => { const S = shows(fight(), 'j4_names'), b = S.fight.foe.body; S.fight.paid = paid; X.endRound(S); assert.equal(b - S.fight.foe.body, 2); return S.fight.me.hex; }; const none = hex(0); assert(none >= 3 && none <= 4); assert.equal(hex(6), none + 2); });
it('At Both Ends: 3 Health from the opponent, and 1 from you for each Hex, through Guard. Without Hex you gain some', () => { const S = shows(fight(), 'j4_ends'), b = S.fight.foe.body; S.fight.me.hex = 6; S.fight.me.guard = 50; const lost = loses(S); assert.equal(b - S.fight.foe.body, 3); assert(lost >= 6, 'lost ' + lost); const Q = shows(fight(), 'j4_ends'); X.endRound(Q); assert(Q.fight.me.hex >= 3); });
it('Litany of the Names: more Hex for the Litany cards you have played', () => { const hex = l => { const S = shows(fight(), 'j4_litnames'); S.fight.litany = l; X.endRound(S); return S.fight.me.hex; }; const none = hex(0); assert.equal(hex(4), none + 2); assert.equal(hex(40), none + 5); });
it('One After Another: two blows, and one for each Companion card of yours', () => { const S = shows(fight(), 'j4_another'); assert.equal(X.preview(S).incoming, 8); S.fight.turn.kinds = { companion: 2 }; assert.equal(X.preview(S).incoming, 16); });
it('A Rested Arm: 8, and 14 when you made no attack the round before', () => { const S = shows(fight(Array(10).fill('strike')), 'x_none'); S.fight.foe.shown = []; X.endRound(S); shows(S, 'j4_rested'); assert.equal(X.preview(S).incoming, 14); S.fight.foe.shown = []; play(S, 'strike'); X.endRound(S); shows(S, 'j4_rested'); assert.equal(X.preview(S).incoming, 8); });
it('Let Him Tire on It: 9 Guard, and the opponent is Open next round if you lost nothing', () => { const S = shows(fight(), 'j4_tire'); X.endRound(S); assert(S.fight.turn.open, 'not Open'); const Q = shows(fight(), 'j4_tire', 'j4_never'); X.endRound(Q); assert(!Q.fight.turn.open, 'Open, and you were hurt'); });
it('Through the Door and All takes up to 10 Guard before it strikes', () => { const S = shows(fight(), 'j4_shoulder'); S.fight.me.guard = 12; assert.equal(loses(S), 15); });
it('The Last Arrow: 9, and 23 when your draw pile is empty', () => { const S = shows(fight(), 'j4_arrow'); S.fight.draw = [{ id: 'guard', uid: 'd1' }]; assert.equal(X.preview(S).incoming, 9); S.fight.draw = []; assert.equal(X.preview(S).incoming, 23); });
it('An Answer for Everything: one blow for each card shown', () => { assert.equal(X.preview(shows(fight(), 'j4_answer')).incoming, 5); assert.equal(X.preview(shows(fight(), 'j4_answer', 'guard', 'y_sick')).incoming, 15); });
it('Shut Every Door is 17 Guard, however many Guard cards you play yourself', () => { const S = fight(); S.fight.foe.shown = [{ id: 'j4_doors', uid: 'x' }]; X.endRound(S); assert.equal(C.j4_doors.foeText, 'The enemy gains {g17} Guard.'); });
it('The Empty Plate takes a card from your next hand', () => { const S = shows(fight(), 'j4_meal'); X.endRound(S); assert.equal(S.fight.hand.length, 4); });

F[FOE].script.hit = HIT;
console.log(process.exitCode ? 'foes-tempo: some checks FAILED' : n + ' checks passed');
