// Gravitas — the fight screen. It draws the fight in S.fight and drives it through the engine (fight.js); the state is always the engine's.
// Every action is first played out from the engine's list of events, in order, and then the screen is drawn again from the state itself.
//   const view = FightView.mount(el, S, { onEnd, onCharacter, art, you: { name, fig }, place: { name, art }, terms: { name, rule, what }, fast });
// Begin the fight with Fight.begin before mounting. onEnd(how) is called once, when the player leaves the finished fight; the view has removed itself by then.
// onCharacter(), if given, is called from the Character button (key C): the page opens its character sheet. While something of the page lies over
// the fight, tell the view: view.pause(true), and view.pause(false) when it is gone. A paused fight takes no keys and no clicks.
// terms.what says what the named rule is, for the notes that name it: 'law of this land' (the default) or, say, 'rule of this fight'.
//
// What the screen must always answer without guessing: what a card does now, to whom, and why a number is what it is.
//   Words and numbers of cards are the rules' own (Fight.text, Fight.parts, Fight.preview); the page reckons nothing.
//   Whatever changes a fighter's numbers or next round stands as a marker under that fighter, and says in words whose it is.
//   The round's sum stands in the middle, between the stage and the hand: the enemy deals, less your Guard, is what you lose; the enemy's
//   Guard stands at the enemy's end of it. Each of its numbers opens what it is made of. Under it, right above the hand, is the Effort you have left.
//   A card in your hand whose condition holds right now is lit (Fight.lit). An enemy that has cards at hand shows which card it chose and
//   which it drew, and what you know of those cards and of the rule it chooses by (Fight.mind, Fight.atHand).
//   The page speaks to "you" about "the enemy": never "it" for the enemy.
(function (root) {
'use strict';
const K = root.Kit, doc = root.document;
const KC = { attack: 'var(--sym-blood)', guard: 'var(--sym-steel)', trick: 'var(--sym-bronze)', curse: 'var(--sym-violet)', companion: 'var(--sym-sage)', burden: 'var(--sym-ash)', rite: 'var(--sym-sage)', ally: 'var(--sym-sage)' };   // the colour of a kind of card, for the moment it acts
const other = a => a === 'me' ? 'foe' : 'me', plural = (n, w, many) => `${n} ${n === 1 ? w : many || w + 's'}`, clamp = (n, a, b) => Math.max(a, Math.min(b, n)), low1 = n => String(n).replace(/^The /, 'the ');
const DESIGN = { w: 1600, h: 900, minW: 1440, minH: 880 }, CW = 216, CH = 304, PS = .68, PW = Math.round(CW * PS), PH = Math.round(CH * PS), EASE = 'cubic-bezier(.2,.8,.2,1)';
const ORDER = ['attack', 'guard', 'trick', 'curse', 'companion', 'burden'];
Object.assign(KC, { rite: 'var(--sym-rite)', ally: 'var(--sym-sage)' }); ORDER.splice(ORDER.indexOf('burden'), 0, 'rite', 'ally');   // The Stone Rite: the two kinds of card that stand on the field
const SIGN = { label: 'Signature', word: 'signature', tip: 'foe:signature' };
// what the law of a place can change about one fight, in words, for when the place gives no words of its own
const TERMS = {
  hand: n => `You draw up to ${plural(n, 'card')} each round.`, startHand: l => `You begin with ${plural(l.length, 'chosen card')} in your hand.`, keepHand: () => 'Cards left in your hand are not discarded when a round ends. You hold 8 cards at most.', maxPlays: n => `You play no more than ${plural(n, 'card')} each round.`,
  roundGuard: n => `You begin each round with ${n} Guard.`, guard: n => `You begin the fight with ${n} Guard.`, allyHits: n => `While you are at half Health or more, the enemy loses ${n} Health each round.`, piles: () => 'Your draw pile and discard pile are as the last fight left them.',
  extraBody: n => `The enemy has ${n} more Health.`, extraHit: n => `Each of the enemy’s attacks deals ${Math.abs(n)} ${n < 0 ? 'less' : 'more'} damage.`, breakMore: n => `The enemy’s breaking point is ${n} Health higher.`, noBreak: () => 'The enemy does not break.', noYield: () => 'You cannot yield in this fight.',
  foeGuard: n => `The enemy begins with ${n} Guard.`, foeHeal: n => `While the enemy is above half Health, the enemy heals ${n} Health each round.`, curseHeals: n => `Each Curse card you play heals the enemy by ${n} Health.`, deck: l => `The enemy’s deck holds ${plural(l.length, 'more card')}.`,
  idle: n => `The enemy’s cards do nothing for the first ${plural(n, 'round')}.`, leaveAfter: n => `The enemy leaves the fight after round ${n}.`, wounds: n => `The enemy started the fight with ${n} less Health.`, hidden: () => 'You do not see the enemy’s cards until the enemy plays them.', foresee: n => `You see what the enemy will play for ${plural(n, 'round')}.`, ring: () => 'Each round your attributes move one place along.' };
Object.assign(TERMS, { less: n => `The enemy starts with ${n}% less Health.`, hex: n => `The enemy starts with ${n} Hex.`, fear: n => `The enemy starts with ${n} Fear.` });   // THE WAYS (added line): the ground you chose, and what a lead left you. A term whose source is named (terms.from) is said by itself
Object.assign(TERMS, { edge: n => `Each of your attacks deals ${n} more damage.`, trained: l => `In this fight ${l.map(id => root.Fight.CARDS[id].name).join(' and ')} ${l.length === 1 ? 'counts' : 'count'} as upgraded.` });   // THE WORK (added line): what a follower did for you in the last camp
// ==== WOLFSKIN B begin: what gear, traits and a stretch of the Gauntlet lay on a fight (data/wolfskin-b.js) ====
Object.assign(TERMS, { wfHide: () => 'The first time the Claim would take Health from you in this fight, it takes none.', wfCap: n => `Your Claim never rises above ${n}.`, wfSpear: n => `Your attacks on a beast, or on an enemy in its other form, deal ${n} more damage.`,
  wfCoat: n => `In odd rounds each of your attacks deals ${n} more. In even rounds each of your cards that gives Guard gives ${n} more.`, wfEvening: n => `In rounds 1 to 3 each of your attacks deals 1 less. From round 4 on it deals ${n} more.`,
  wfSave: n => `Once in this fight, when your Health would fall to 0, it is ${n} instead, you lose no more Health in that round, and you are a wolf until the fight ends.`, wfThird: () => 'You are a wolf in every third round.', wfRage: n => `At half Health or less, each of your attacks deals ${n} more damage.`,
  wfTides: n => `In rounds 1, 3, 5, and so on, every attack of either side deals ${n} more. In the rounds between them, every card that gives Guard gives ${n} more, on both sides.`, wfLate: () => 'What an attack would take from your Health or from the enemy’s is taken one round later, at the end of the round.' });
// ==== WOLFSKIN B end ====
// Voice lines can be turned off (the game's menu does it). The rules choose the lines all the same: the screen only leaves them out.
const VOICE = (() => { const key = 'gravitas.voices'; let on = true; try { on = root.localStorage.getItem(key) !== 'off'; } catch (e) { /* no store here */ } return { get on() { return on; }, set(v) { on = !!v; try { root.localStorage.setItem(key, on ? 'on' : 'off'); } catch (e) { /* the choice lasts as long as the page */ } return on; } }; })();
// The round played card by card (fight.js, terms.exchange), on trial: off until the player turns it on in the menu. It holds from the next fight on.
const BYCARD = (() => { const key = 'gravitas.bycard'; try { root.Fight.RULES.exchange = root.localStorage.getItem(key) === 'on'; } catch (e) { /* no store here */ } return { get on() { return !!root.Fight.RULES.exchange; }, set(v) { root.Fight.RULES.exchange = !!v; try { root.localStorage.setItem(key, v ? 'on' : 'off'); } catch (e) { /* the choice lasts as long as the page */ } return !!v; } }; })();

function mount(el, S, opts) {
  const X = root.Fight, o = Object.assign({}, opts), you = Object.assign({ name: 'You', fig: null }, o.you), place = o.place || null;
  if (!S || !S.fight) throw new Error('FightView.mount: begin a fight first (Fight.begin), then mount.');
  K.config(Object.assign({ state: () => S, ahead: id => roundsOn(id) }, o.art ? { art: o.art } : null));
  const gv = doc.createElement('div'); gv.className = 'gv'; gv.innerHTML = '<div class="gv-back"></div><div class="gv-drop"><span class="go"></span><span class="no"></span></div><div class="gv-main"></div><div class="gv-fx"></div><div class="gv-over"></div>'; el.appendChild(gv);
  const back = gv.children[0], drop = gv.children[1], main = gv.children[2], fx = gv.children[3], over = gv.children[4], q = s => main.querySelector(s), qa = s => Array.from(main.querySelectorAll(s));
  const still = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const st = { fast: !!o.fast || still, busy: false, paused: false, run: null, over: null, sel: [], played: [], spoiled: {}, fresh: {}, peak: { round: 0, n: 0 }, live: new Set(), wounds: 0, P: null, cuts: [], cutsNext: [], swallow: 0, dragged: 0, drag: null, left: false, timers: [], next: null, down: null };
  let V = null, L = null;
  const hidden = () => !!(S.fight.terms && S.fight.terms.hidden);
  // The page has laid something over the fight: it said so (pause), or it put something after the fight in the same box, which then lies over it.
  const num = n => `<span class="nm">${n}</span>`;   // a number among words: in the numeral face
  Object.assign(TERMS, { edge: n => `Each of your attacks deals ${n} more damage.`, penance: n => `Each attack card you play costs you ${n} Health.`, foePenance: n => `Each attack card the enemy plays costs the enemy ${n} Health.`, drift: n => `Each round, 1 card in your hand costs 1 Effort less and ${n === 1 ? '1 costs' : n + ' cost'} 1 more.` });   // the laws of the pilgrim road and of the standing stones
  const covered = () => { if (st.paused) return true; for (let n = gv.nextElementSibling; n; n = n.nextElementSibling) if (n.offsetWidth || n.offsetHeight) return true; return false; };
  const now = () => root.performance ? root.performance.now() : Date.now();
  const rect = n => { const r = n.getBoundingClientRect(), b = gv.getBoundingClientRect(); return { x: (r.left - b.left) / L.z, y: (r.top - b.top) / L.z, w: r.width / L.z, h: r.height / L.z }; };
  const G = k => (K.gloss(k) || {}).text || null;                                   // what the glossary says about a word
  const is = () => S.fight.foe.plural ? 'are' : 'is', has = () => S.fight.foe.plural ? 'have' : 'has';   // a verb agrees with the enemy's name
  const stakes = () => { try { return root.Run && root.Run.stakes ? root.Run.stakes(S) : null; } catch (e) { return null; } };
  const deckHas = f => (S.me.deck || []).some(c => { try { return f(X.def(c)); } catch (e) { return false; } }), does = (Kd, op) => JSON.stringify([Kd.fx, Kd.unplayed, Kd.thrown]).includes(`["${op}"`);
  // the rule of this fight that has a name: the law of the place, or what the page calls it
  const named = () => { const t = S.fight.terms; return o.terms || (t && (t.name || t.rule) ? t : null); };
  // What set one of the fight's terms (key), by name and kind: { name, what }. The page may say (opts.sources: { maxPlays: { name, what } });
  // else the run is asked, where there is one: a rule this fight came with, or the law of the place. name is null where nobody knows.
  function setBy(key) { if (o.sources && o.sources[key]) return o.sources[key]; const t = S.fight.terms || {};
    try { const D = root.Run && root.Run.D; if (D) { const T = S.ctx && S.ctx.term && (D.terms || []).find(x => x.id === S.ctx.term); if (T && T.terms && T.terms[key] != null && T.terms[key] === t[key]) return { name: T.name, what: 'rule of this fight' };
        const at = root.Run.standing ? root.Run.standing(S) : null, L = at && at.land && at.land.law; if (L && L.name) return { name: L.name, what: 'law of this land' }; } } catch (e) { /* no run here */ }
    const n = named(); return n && n.name ? { name: n.name, what: n.what || 'law of this land' } : { name: null, what: 'rule of this fight' }; }
  const lawOf = key => { const b = setBy(key); return b.name ? `${b.name} (${b.what})` : 'A rule of this fight'; };

  // ------------------------------------------------------------------------------------------------ where things stand
  // The screen has three columns. Yours on the left: your figure, under it your name, your Health and what changes your numbers, with your
  // Guard at the bar; above it the round and the law of the land, below it your piles. The enemy's on the right, the same in mirror, with
  // the enemy's deck at the foot of the figure. The middle holds only the exchange: the cards the enemy plays this round, and right under
  // them what that does to you. The Effort stands on the upper rule of the hand, centred over it.
  const LAYS = ['a', 'b', 'c'];
  function layout() { const fit = K.fit(el, DESIGN), W = fit.w, H = fit.h, z = fit.z, dpr = root.devicePixelRatio || 1, zd = z * dpr, whole = m => Math.abs(m * zd - Math.round(m * zd)) < .01, px = v => Math.round(v * zd) / zd;
    // A pixel figure stands at a whole multiple of its points on the screen, so in a large window the multiple in the layout's own measure may be a
    // fraction. A window below the design is the design made smaller: there the multiples stay whole in the layout's measure.
    const mul = (want, least) => zd < 1 ? Math.floor(clamp(want, least, 6) + .001) : Math.max(Math.ceil(least * zd - .01), Math.floor(clamp(want, least, 6) * zd + .01)) / zd;
    const XL = 40, XR = W - 40;
    // The foot of the screen (from "top" down) holds your piles, the hand and what you can do. Its upper rule lies just above the cards of the hand,
    // whatever their size: the whole card stands in the foot, and nothing of it reaches up to the markers at the sides.
    // hs1 is the size a card of the hand may have (handX makes it smaller where the row has no room), htop the upper edge of such a card. A card that
    // the pointer is on rises to hz, whatever its size at rest: lift is how far the Effort, which stands over the hand, must go up to stand clear of it.
    const hl = XL + 212, hr = XR - 176, hs1 = clamp(Math.min((CH * clamp(.82 + .18 * (H - 880) / 120, .82, 1) + 66) * .92 / CH, (hr - hl - 16) / (5 * CW)), .88, 1.12), hz = Math.max(1.2, hs1 * 1.12), htop = Math.round(H - 10 - CH * hs1), top = htop - 12, foot = H - top, lift = Math.round(Math.max(0, htop - (H - 20 - CH * hz)));
    // The lines everything stands on. XL: the left edge of your column (figure, name, Health, markers; above it the round and the law, below it
    // your piles). XR: the right edge of the enemy's column. XC: the middle of the screen, on which the middle column is centred.
    // nameY: the line of both names; the two Health bars share their line below it. feet: where both figures stand.
    const XC = Math.round(W / 2), colW = W < 1500 ? 320 : 360, nameY = top - 132, feet = nameY - 14, lay = LAYS.includes(o.layout) ? o.layout : 'a';
    // A figure has a field: from under the top line down to its feet, two wide to three high. A painted figure fills its field whole, at any
    // size of window. A pixel figure stands in the same field at a whole multiple, so the two sides weigh the same when only one is painted.
    const fld = (y0, right) => { const h = Math.round(clamp(feet - y0, 200, 660)), w = Math.round(h * 2 / 3); return { x: right ? XR - w : XL, y: feet - h, w, h }; };
    const stand = (F, painted) => { if (painted) return Object.assign({ painted: true, mul: F.h / 128, field: F }, F); const m = mul(Math.min(F.h / 128, (F.w + 64) / 96), 2), w = 96 * m, h = 128 * m; return { mul: m, w, h, x: px(clamp(F.x + (F.w - w) / 2, 6, W - 6 - w)), y: px(feet - h), field: F }; };
    // (both fields begin on the line on which the enemy's cards begin, and the plates of your Rite and your Ally)
    const rowTop = Math.round(clamp(79 + (top - 598) * .22, 79, 112)), y0 = rowTop, me = stand(fld(y0, false), !!(K.final && K.final(heroOf()))), foe = stand(fld(y0, true), !!(K.final && K.final('enemy/' + S.fight.foe.id)));
    // A painted figure stands on a base (36 high, from its feet down) that carries the name; the Health bar hangs under the base, as wide as the
    // narrower picture. Guard is not shown here: both fighters' Guard stands in the middle, in the round's sum. Without a painted figure the bar keeps the column's width.
    const pw0 = Math.min(me.painted ? me.w : 999, foe.painted ? foe.w : 999), barW = Math.round(clamp(pw0, me.painted && foe.painted ? 280 : 308, colW - 8));
    const pw = place && place.w || 364, ph = place && place.h || 150; let bm = Math.max(1, Math.ceil(W * .9 / pw)); while (!whole(bm) && bm < 12) bm++;
    const meInfo = { x: XL, y: nameY, w: barW }, foeInfo = { x: XR - barW, y: nameY, w: barW };
    const band = S.fight.foe.band ? { x: XR - barW - 16 - 184, y: nameY, w: 184 } : null, fdeck = { x: Math.round(Math.min(foe.x, foe.field.x)) - 18 - 54, y: feet - 76 };
    // the middle, between the two columns: the enemy's row at the top, the sum of the round right under it, then open ground down to the hand.
    // In a low window the enemy's cards are drawn smaller (fs), so that the sum stays clear of the Effort when a raised card lifts it.
    const zl = Math.round(Math.max(XL + colW, me.x + me.w, me.field.x + me.field.w)) + 22, zr = Math.round(Math.min(XR - colW, foe.x, foe.field.x)) - 22, cl = Math.round(Math.max(me.x + me.w, me.field.x + me.field.w)) + 22, cr = fdeck.x - 14, effY = top - 38, fs = lay === 'c' ? clamp((effY - lift - 300) / (CH * 1.62), .5, .84) : clamp(Math.min((effY - lift - rowTop - 84) / CH, (nameY - 82 - rowTop) / CH, (cr - cl - 36) / (4 * CW)), .72, 1.2), sumY = Math.round(rowTop + CH * fs + 16);
    // your markers may run out towards the middle, under the sum, but keep clear of the Effort on the hand's rule
    meInfo.mw = foeInfo.mw = Math.round(Math.min(640, XC - 150 - XL)); meInfo.mh = foeInfo.mh = Math.min(top - 6, Math.max(htop - 4, nameY + 100)) - (nameY + 76);
    return { W, H, z, top, lay, XL, XR, XC, colW, nameY, feet, fs, tight: fs < 1.1 && lay !== 'c', me, foe, meInfo, foeInfo, band, fdeck, zone: { l: sumY + 74 < nameY + 21 ? cl : zl, r: zr }, sum: { y: sumY, r: band ? Math.min(zr, band.x - 16) : zr, ur: Math.min(zr, fdeck.x - 58, band ? band.x - 16 : zr), ur0: Math.min(zr, fdeck.x - 58) },
      cards: { top: rowTop, right: cr, limit: cl }, hand: { l: hl, r: hr, y: H - 10 - CH, s: hs1, hz }, foot, htop, lift, effort: { cx: XC, y: effY }, piles: { x: XL, y: top + 40 }, acts: { x: XR - 160, y: top + 38, w: 160 },
      bg: { m: bm, w: pw, h: ph, x: Math.round((W - pw * bm) / 2), y: -20 } }; }
  // The enemy's cards stand in one row: every card in it is played this round. The row is centred on the middle of the screen, and what comes next round
  // (the card a Wind-up prepares, and the cards you foresee) stands to its right, smaller, under a heading of its own. NOTHING HERE EVER OVERLAPS, however
  // many cards there are. The row may use all the ground between your side (your picture, or the plates of your Rite and your Ally) and the enemy's side.
  // It moves off the middle first; only then are cards drawn smaller, those of next round before those of this one. `worth` weighs the two against each other.
  // What the enemy says stands beside its picture (voiceBox), so the row leaves room for it there (`talk`), as long as that costs the cards next to nothing.
  const ROW = { gap: 12, side: 40, by: 14, half: .5, step: .02, small: .4, wide: 118, note: [152, 62], talk: 172, cost: .1 };   // small: the least a card of next round is drawn at · wide: the least width under its heading · note: width and height of the note that says what stops it
  function foeRow(none) { const f = S.fight.foe, hid = hidden(), top = L.cards.top, lo = L.cards.limit, edge = Math.round(Math.min(L.foe.x, L.foe.field.x)) - 18, items = none ? [] : f.shown.map(c => { const Kd = X.def(c), prep = !hid && !faceDown(c) /* EXPANSION 3A */ && Kd.wind && !Kd.ally && X.CARDS[Kd.wind] ? Kd.wind : null; return { c, Kd, prep }; });
    const preps = items.filter(it => it.prep).concat(none ? [] : oddCols(items)), n = items.length, p = preps.length, seen = !none && L.lay === 'a' && !hid && S.fight.ahead && S.fight.ahead.length ? Math.max(0, S.fight.ahead[0].length - preps.filter(it => !it.free).length) : 0, gap = n > 4 ? 8 : ROW.gap, noted = preps.some(it => it.Kd.spoil || it.Kd.until || it.Kd.spoilBlow /* EXPANSION 3A */), low = L.fdeck.y - 12 - top;   // low: what is no taller than this may stand above the enemy's pile of cards, as far as the enemy's picture
    let least = noted ? ROW.note[0] : ROW.wide, under = noted ? ROW.note[1] : 0, small = ROW.small, tall = (L.sum.y - 8 - top - under) / CH, far = edge + 18 - ROW.talk; const at = (fs, ps) => { const need = n * CW * fs + gap * Math.max(0, n - 1), bw = Math.round(Math.max(CW * ps, least)), tail = p ? ROW.side + p * (bw + ROW.by) - ROW.by : 0, end = Math.min(far, CH * (p ? ps : fs) + under <= low ? edge : L.cards.right), most = Math.min(end - tail, far, CH * fs <= low ? edge : L.cards.right) - need; return { fs, ps, need, bw, pw: Math.round(CW * ps), tail, most }; };
    const put = (g, l) => ({ items, preps, far, fs: g.fs, tail: g.tail, left: Math.round(n ? l : L.XC - CW * g.fs / 2), right: Math.round(n ? l + g.need : L.XC + CW * g.fs / 2) });
    const solve = () => { let best = null; for (let fs = L.fs; fs > .2 && n; fs -= ROW.step) { let g = null; for (let ps = Math.max(small, Math.min(PS * fs, tall)); !g && ps >= (p ? small : 0); ps -= p ? ROW.step : 9) { const t = at(fs, ps); if (t.most >= lo) g = t; } if (!g) continue;
      const A = seen ? foreGeo(put(g, lo)) : null; g.k = A ? A.s : 0; g.worth = n * Math.log(fs) + ROW.half * (p ? p * Math.log(g.ps) : 0) + ROW.half * (seen ? seen * Math.log(g.k || .2) : 0); if (!best || g.worth > best.worth + 1e-6) best = g; if (!p && !seen) break; } return best; };
    let best = solve(); { const near = best, was = far; far = edge; const wide = solve(); if (near && (!wide || wide.worth - near.worth < ROW.cost * n)) { best = near; far = was; } else best = wide; }
    // the columns of next round narrower, and its cards smaller, where that gives this round's cards clearly more room (or a fit at all)
    if (p) for (const [w, h, k, cost] of [[108, 84, .36, .15], [76, 104, .3, .3], [54, 0, .2, .6]]) { if (best && p < 2) break; far = edge; least = w; under = noted ? h : 0; small = k; tall = Math.max(k, (L.sum.y - 8 - top - under) / CH); const b = solve(); if (b && (!best || b.worth - cost * p > best.worth)) { best = b; best.worth -= cost * p; } }
    if (!best) best = at(L.fs, PS * L.fs); let l = clamp(L.XC - best.need / 2, lo, Math.max(lo, best.most)); if (seen && n) { const k = () => { const A = foreGeo(put(best, l)); return A ? A.s : 0; }; while (l > lo && k() < best.k - .001) l = Math.max(lo, l - 6); }   // the row leaves the middle as far as the cards of next round need it to
    items.forEach((it, i) => { it.w = CW * best.fs; it.x = Math.round(l + i * (it.w + gap)); }); preps.forEach((it, i) => { it.px = Math.round(l + best.need + ROW.side + i * (best.bw + ROW.by)); it.pw = best.pw; it.bw = best.bw; it.mute = i > 0 && best.bw < ROW.wide; }); return put(best, l); }   // mute: in narrow columns one heading stands over all cards of next round
  // The hand lies flat in one row, side by side. When the cards do not fit at full size they are drawn smaller (down to .88, which still
  // reads); only beyond that do they overlap. The cards beside a raised one make room.
  function handX(n) { const A = L.hand.r - L.hand.l, k = Math.max(0, n - 1), s = clamp(Math.min(L.hand.s, (A - 4 * k) / (Math.max(1, n) * CW)), .88, 1.3), w = CW * s, g = clamp(Math.floor((A - w * n) / (k + 2)), 4, 12);
    const step = n < 2 ? 0 : Math.min(Math.round(w + g), Math.floor((A - w) / (n - 1))), span = step * (n - 1) + w, x0 = Math.round(L.hand.l + (A - span) / 2), need = clamp(Math.round(CW * L.hand.hz / 2 + 3 + w / 2 - step), 0, 64), free = Math.max(0, A - span) / 2;
    // The cards beside a raised one make room, as far as the things beside the hand let them. Where that is not enough, the raised card leans
    // to the left, so that the cost of the card to its right stays in sight.
    const part = Math.min(need, Math.floor(free + 10)), partl = Math.min(need, Math.floor(free + 12)), nudge = Math.min(need - part, 34);
    return { xs: Array.from({ length: n }, (_, i) => x0 + i * step), part, partl, nudge, s, w }; }
  const mid = () => L.XC;
  const GRD = a => `.gv-sum .tk.${a === 'me' ? 'grd' : 'fgrd'}`;   // where a fighter's Guard stands: your token at your end of the round's sum, the enemy's at the enemy's end
  const centre = (sel, fb) => { const n = q(sel); if (!n) return fb; const r = rect(n); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; };
  // Nothing is ever drawn, tinted, or written within a picture (the user's rule): this is the spot beside your picture that a card thrown at you comes from when no card of the enemy's shows.
  const beside = () => ({ x: L.me.x + L.me.w + 110, y: L.me.y + L.me.h * .3 });

  // ------------------------------------------------------------------------------------------------ the state as it is shown
  // What the screen shows is a copy of a few numbers. While an action plays out, the events change the copy; afterwards it is taken from the state again.
  function snap() { const F = S.fight, f = F.foe; return { acted: f.shown.filter(c => c.acted).map(c => c.uid), round: F.round, litany: F.litany, me: { body: S.me.body, max: S.me.max, guard: F.me.guard, hex: F.me.hex, bleed: F.me.bleed, weak: F.me.weak, nerve: S.me.nerve, effort: F.turn.effort },
    foe: { body: f.body, max: f.max, guard: f.guard, hex: f.hex, bleed: f.bleed, fear: f.fear, weak: f.weak, counter: X.counterNow(S), stalled: f.stalled, lostNow: f.lostNow, flight: X.flight(S) }, draw: F.draw.length, discard: F.discard.length, hand: F.hand.map(c => c.uid), noFoe: false }; }
  // the state before a run of events: the events undone, last first. Whatever the engine changed without an event stays as it is now.
  function rewind(ev) { const v = snap();
    for (let i = ev.length - 1; i >= 0; i--) { const e = ev[i]; switch (e.t) {
      case 'guard': v[e.who].guard -= e.n; break; case 'hit': v[other(e.who)].guard += e.guard; break; case 'broken': v[e.who].guard += e.n; break; case 'lose': v[e.who].body += e.n; if (e.who === 'foe') v.foe.lostNow -= e.n; break; case 'heal': v[e.who].body -= e.n; break;
      case 'effort': v.me.effort -= e.n; break; case 'nerve': v.me.nerve -= e.n; break; case 'fear': v.foe.fear -= e.n; break; case 'draw': v.draw++; v.hand = v.hand.filter(u => u !== e.uid); break;
      case 'shuffle': v.discard = v.draw; v.draw = 0; break; case 'burden': v.discard--; break; case 'reveal': v.noFoe = true; break; } }
    for (const a of ['me', 'foe']) { v[a].guard = Math.max(0, v[a].guard); v[a].body = clamp(v[a].body, 0, v[a].max); } v.me.effort = Math.max(0, v.me.effort); v.me.nerve = clamp(v.me.nerve, 0, S.me.nerveMax); v.foe.fear = Math.max(0, v.foe.fear); v.foe.lostNow = Math.max(0, v.foe.lostNow); v.discard = Math.max(0, v.discard); return v; }
  const breakAt = v => X.breaksAt(Object.assign({}, S.fight.foe, { fear: v.fear }));

  // ------------------------------------------------------------------------------------------------ what the round's numbers are made of
  // What is taken off the enemy's attacks this round comes from cards you played. The rules keep the amount; the screen remembers which card gave it.
  function cutPool() { const total = S.fight.turn.cut || 0, known = st.cuts.reduce((s, c) => s + c.n, 0); if (known > total) return total > 0 ? [{ name: null, n: total, left: total }] : [];
    const list = st.cuts.map(c => ({ name: c.name, n: c.n, left: c.n })); if (known < total) list.push({ name: null, n: total - known, left: total - known }); return list; }
  const cutLabel = p => `${p.name ? p.name + ': the' : 'The'} enemy’s attacks deal ${p.n} less this round`;
  // each card the enemy attacks with this round: what each of its blows will deal (the rules' forecast), and what took something off it
  function blowsOf() { const P = st.P, F = S.fight, out = {}; if (!P || !P.hits || hidden()) return out; const pool = cutPool();
    const sn = stanceNow(), sp = { cut: sn ? sn.cut : 0, off: !!(sn && sn.off), lose: sn ? sn.lose : 0, of: sn ? sn.cards.map(nameOf).join(' and ') : '' };   // what a Stance does to the enemy's attacks when the round ends
    for (const h of P.hits) { const c = F.foe.shown.find(k => k.uid === h.uid); if (!c) continue; const b = out[h.uid] = out[h.uid] || { n: [], why: [], c }; b.n.push(h.n); let d = 0; try { d = X.foeHit(S, c) - h.n; } catch (e) { d = 0; }
      if (d > 0 && F.turn.untouched) { b.why.push(['The enemy’s attacks deal no damage to you this round', K.signed(-d)]); d = 0; }
      for (const p of pool) { if (d <= 0) break; const u = Math.min(p.left, d); if (u <= 0) continue; p.left -= u; d -= u; b.why.push([cutLabel(p), K.signed(-u)]); }
      if (d > 0 && sp.lose > 0 && X.falters) { const fa = X.falters(S, c); if (fa && !fa.on && fa.lost + sp.lose >= fa.need) { const u = Math.min(d, X.foeHit(S, c) - Math.floor(X.foeHit(S, c) / 2)); d -= u; b.why.push([`Falters: the Stance of ${sp.of} takes the Health that is missing`, K.signed(-u)]); } }
      if (d > 0 && sp.off) { sp.off = false; b.why.push([`Stance of ${sp.of}: the enemy’s first attack deals no damage`, K.signed(-d)]); d = 0; }
      if (d > 0 && sp.cut > 0) { const u = Math.min(sp.cut, d); sp.cut -= u; d -= u; b.why.push([`Stance of ${sp.of}: the enemy’s attacks deal ${sn.cut} less this round`, K.signed(-u)]); }
      if (d < 0 && sp.cut < 0) { b.why.push([`Stance of ${sp.of}: the enemy’s attacks deal ${-sn.cut} more this round`, K.signed(-d)]); sp.cut = 0; d = 0; }
      if (d > 0) b.why.push(['Taken off by a rule of this round', K.signed(-d)]); }
    return out; }
  // "the enemy deals": every attacking card with the number printed on it, each thing that changes it, and the total
  function attackTip() { const P = st.P, F = S.fight, B = blowsOf(), rows = [];
    for (const uid of Object.keys(B)) { const b = B[uid], c = b.c, total = b.n.reduce((s, n) => s + n, 0); let x = null; try { const n = X.foeHit(S, c); x = X.parts(c, S, 'foe').find(p => p.k === 'a' && p.value === n) || null; } catch (e) { x = null; }
      rows.push([X.def(c).name + (b.n.length > 1 ? `, ${b.n.length} blows` : ''), String(total), 'head']);
      if (x) for (const r of K.numberTip(x, S, 'foe', c, true, true).rows) rows.push([r[0], r[1], 'sub']);
      for (const r of b.why) rows.push([r[0], r[1], 'sub']);
      if (b.n.length > 1) rows.push([b.n.every(n => n === b.n[0]) ? `${b.n.length} blows of ${b.n[0]}` : `Blows of ${b.n.join(', ')}`, String(total), 'sub']); }
    return { h: 'The enemy deals', i: 'fight', k: 'This round, before your Guard', rows: rows.length ? rows : null, sum: rows.length ? ['The enemy’s attacks, in all', String(P.incoming)] : null, t: ((l) => l.length ? whyUnlanded(l) : rows.length ? null : 'The enemy does not attack you this round.')(unlanded()) }; }
  // where a fighter's Guard came from this round (the rules keep the list), and what is left of it
  function guardTip(a) { const F = S.fight, who = a === 'me' ? F.me : F.foe, g = Math.max(0, who.guard), list = who.guardFrom || [], got = list.reduce((s, x) => s + x.n, 0), rows = list.map(x => [x.from, K.signed(x.n)]);
    if (got > g) rows.push([a === 'me' ? 'Used up by the enemy’s attacks' : 'Used up by your attacks, or removed', K.signed(g - got)]); else if (got < g) rows.push(['From before this round', K.signed(g - got)]);
    return { h: a === 'me' ? 'Your Guard' : 'The enemy’s Guard', i: 'guard', rows: rows.length ? rows : null, sum: rows.length ? [a === 'me' ? 'Your Guard now' : 'The enemy’s Guard now', String(g)] : null, t: [rows.length ? null : a === 'me' ? 'You have no Guard this round.' : 'The enemy has no Guard this round.', G('guard')] }; }
  // what takes Health from you this round and is no attack, cause by cause: [symbol, number, the word under its token, its line in the box]. What costs you Health without a name of its own stands last
  function causes(P) { const W = P.meWhy || {}, of = { hex: ['hex', 'from Hex', 'Hex on you'], bleed: ['drop', 'from Bleed', 'Bleed on you'], doom: ['skull', 'from Doom', 'Doom on you'], claim: ['claim', 'from the Claim', 'The Claim, when you become a human again'] /* WOLFSKIN */ }, out = []; let more = 0;
    for (const k of Object.keys(W)) if (!of[k] && k !== 'late' && k !== 'blow') more += W[k]; for (const k of Object.keys(of)) if (W[k]) out.push([of[k][0], W[k], of[k][1], of[k][2]]);
    if (more) out.push(['body', more, 'not blocked', 'What cards, laws, or your gear cost you']); return out; }
  // "you lose": what gets past your Guard, and what Guard does not block
  function lossTip() { const P = st.P, F = S.fight, late = X.wfOwed && X.wfOwed(S) /* WOLFSKIN B */, past = late ? late.me : (P.hits || []).reduce((s, h) => s + h.health, 0), rows = [], rest = P.lost - past, C = causes(P), over = rest - C.reduce((n, c) => n + c[1], 0);
    if (late) rows.push([`Attacks of round ${F.round - 1}, which you feel now`, String(past)]); else if (P.incoming) rows.push(['The enemy’s attacks, past your Guard', String(past)]);
    for (const c of C) rows.push([c[3], K.signed(c[1])]); if (over < 0) rows.push(['A limit on what you lose this round', K.signed(over)]); else if (over > 0) rows.push(['What else costs you Health', K.signed(over)]);
    return { h: 'If the round ended now', i: 'body', rows: rows.length ? rows : null, sum: ['You lose', `${P.lost} Health`], t: [rest > 0 ? 'Your Guard blocks attacks only.' : null, P.wound ? `Losing ${S.fight.pw.scar || X.RULES.woundAt} or more Health in one round adds a Wound to your deck.` : null] }; }

  // ------------------------------------------------------------------------------------------------ the markers under a fighter
  // Everything that changes a fighter's numbers, or what that fighter may do next round, as one small plate each. A plate stands under the
  // fighter it is about and names that fighter: "Your attacks: +1 (Might 3)", "The enemy's attacks: −3 this round". Green is good for you, red is bad.
  // Each: { ic, tone: 'good' | 'bad' | '', full, short, tip }, or { tag, tip } for a nature of the enemy. `short` is used where the row is full.
  function marks(a, v) { const F = S.fight, f = F.foe, T = F.turn || {}, P = F.pw || {}, N = F.nx || {}, A = S.me.attr || {}, kit = S.me.kit || {}, M = X.mods(S.me), t = F.terms || {}, D = X.FOES[f.id] || {}, out = [], sg = K.signed, half = n => Math.floor((n || 0) / 2);
    const good = x => `<b class="pos">${x}</b>`, bad = x => `<b class="neg">${x}</b>`, tone = n => n > 0 ? 'good' : 'bad', val = n => (n > 0 ? good : bad)(sg(n)), rounds = n => plural(n, 'round'), why = l => { l = l.filter(Boolean); return l.length ? ` (${l.join(', ')})` : ''; };
    const add = (ic, tn, full, short, tip) => out.push({ ic, tone: tn, full, short: short || full, tip });
    if (a === 'me') {
      // the count your Litany cards go by: first in the row, whenever your deck holds a Litany card
      if (usesLitany()) { add('litany', '', `Litany cards played: <b>${v.litany == null ? V.litany : v.litany}</b>`, `Litany: <b>${v.litany == null ? V.litany : v.litany}</b>`, { h: 'Litany', i: 'litany', k: `${plural(V.litany, 'Litany card')} played in this fight`, t: [G('litany'), P.litany2 ? 'Each Litany card you play counts twice in this fight.' : null] }); out[out.length - 1].cls = 'gv-lit'; }
      // expansion 1 (added lines): your cards in play (Lasting), then what a card you played makes hold for this round, the next round or this fight. Early in the row, so that a full row folds other plates first
      for (const c of F.inPlay || []) add(X.def(c).trap ? 'trap' : 'card', 'good', `${X.def(c).trap ? 'Trap' : 'In play'}: <i class="nw">${K.esc(X.def(c).name)}</i>`, null, { card: c.id, up: !!c.up, t: c.since ? `In play since round ${c.since}.` : 'In play since this fight began.' });   // the card beside it explains Lasting
      for (const e of F.standing || []) if (!e.round || e.round >= F.round) add('card', '', `${!e.round ? 'For this fight' : e.round > F.round ? 'Next round' : 'This round'}: <i class="nw">${K.esc(X.def(e).name)}</i>`, null, { card: e.id, up: !!e.up, t: !e.round ? 'You played this card. What it says holds until this fight ends.' : e.round > F.round ? 'You played this card. What it says about next round is still to come.' : 'You played this card. What it says holds until this round ends.' });
      // expansion 2: what you have prepared, with what would Spoil it; what you have pledged; what is put off
      { const P1 = st.P, lost = (T.lost || 0) + (P1 && !F.done ? P1.lost || 0 : 0), nm = p => `<i class="nw">${K.esc(X.def(p).name)}</i>`;
        for (const p of F.prep || []) { const safe = p.spoil == null || T.firm, off = !safe && lost >= p.spoil; add('s-heavy', off ? 'bad' : 'good', `Wind-up, next round: ${nm(p)}${safe ? '' : ` (Spoil: ${(off ? bad : good)(`${T.lost || 0} of ${p.spoil}`)})`}`, `Wind-up: ${nm(p)}${safe ? '' : `, Spoil ${(off ? bad : good)(`${T.lost || 0}/${p.spoil}`)}`}`,
          { card: p.id, up: !!p.up, t: [safe ? 'It happens when next round begins. Nothing can Spoil it this round.' : `It happens when next round begins, unless you lose ${p.spoil} Health or more this round. You have lost ${T.lost || 0}.`, off ? `If the round ended now, you would have lost ${lost}, and it would be Spoiled.` : null].filter(Boolean) }); }
        for (const p of F.pledges || []) { const now1 = p.at === F.round, what = p.what === 'noAttack' ? 'no attack card' : p.what === 'noGuard' ? 'no Guard card' : `no more than ${plural(p.n, 'card')}`; add('s-oath', now1 ? 'good' : '', `Pledge, ${now1 ? 'this' : 'next'} round: play ${what}${now1 && p.what === 'maxCards' ? ` (${T.played} played)` : ''}`, `Pledge${now1 ? '' : ', next round'}: ${what}`,
          { card: p.id, up: !!p.up, t: [`You promise to play ${what} ${now1 ? 'this' : 'next'} round. If you keep it, what stands after “Kept” happens when you end that round.`, `If you break it, you lose ${X.RULES.pledge} Health at once.`] }); }
        for (const p of (F.later || []).filter(p => p.at > F.round && !(F.standing || []).some(e => e.id === p.c.id && e.round >= F.round))) add('hourglass', 'good', `In round ${p.at}: ${nm(p.c)}`, null, { card: p.c.id, up: !!p.c.up, t: `You played this card. What it says happens when round ${p.at} begins.` });
        if (F.debt) add('body', 'bad', `You lose ${bad(F.debt)} Health when ${F.debtAt > F.round ? 'next' : 'this'} round ends`, `Put off: ${bad(F.debt)} Health`, { h: 'Health put off', i: 'body', t: 'Health that attacks would have taken from you. You lose it when that round ends. If the fight ends before that, you do not lose it.' });
        if (T.banned) add('forbid', 'bad', `Each attack card you play costs you ${bad(T.banned)} Health`, `Your attack cards: ${bad(sg(-T.banned))} Health each`, { h: 'Your attack cards', i: 'forbid', t: `Each time you play an attack card this round, you lose ${T.banned} Health.` });
        if (T.blank) add('fight', 'bad', 'The first attack you make this round deals no damage', 'Your first attack: no damage', { h: 'Your first attack', i: 'fight', t: 'The first attack you make this round deals no damage. The numbers on your cards do not count it.' });
        if (F.banYou) add('forbid', 'bad', `Next round, each attack card you play costs you ${bad(F.banYou)} Health`, `Next round, your attack cards: ${bad(sg(-F.banYou))} Health each`, { h: 'Your attack cards, next round', i: 'forbid', t: `Each time you play an attack card next round, you lose ${F.banYou} Health.` });
        if (F.taxNext) add('effort', 'bad', `Next round, the first card you play costs ${bad(F.taxNext)} more Effort`, `Next round, first card: ${bad(sg(F.taxNext))} Effort`, { h: 'Your first card next round', i: 'effort', t: `The first card you play next round costs ${F.taxNext} more Effort.` });
        if (F.blankNext) add('fight', 'bad', 'Next round, the first attack you make deals no damage', 'Next round, first attack: no damage', { h: 'Your first attack next round', i: 'fight', t: 'The first attack you make next round deals no damage.' }); }
      // what lies on you
      if (v.hex) add('hex', 'bad', `Hex on you: ${bad(v.hex)}`, null, { h: 'Hex on you', i: 'hex', t: [`You lose ${v.hex} Health when this round ends. Then the Hex on you goes down by 1.`, G('hex')] });
      if (v.bleed) add('bleed', 'bad', `Bleed on you: ${bad(v.bleed)}`, null, { h: 'Bleed on you', i: 'bleed', t: [`The next time you play a card that attacks, you first lose ${v.bleed} Health.`, G('bleed')] });
      if (v.weak) add('weak', 'bad', `You are Weakened: your attacks ${bad(sg(-F.me.weakBy))} for ${rounds(v.weak)}`, `Weakened: your attacks ${bad(sg(-F.me.weakBy))}`, { h: 'You are Weakened', i: 'weak', t: [`Each of your attacks deals ${F.me.weakBy} less damage, for ${rounds(v.weak)} more.`, G('weakened')] });
      if (v.counter && !T.noCounter) add('counter', 'bad', `Counter: each hit you make costs you ${bad(v.counter)} Health`, `Counter: ${bad(v.counter)} Health for each hit`, { h: 'Counter', i: 'counter', t: [`The enemy shows a card with Counter this round. For each hit you make, you lose ${v.counter} Health. A card that hits several times costs you that for each hit.`, G('counter')] });
      if (v.counter && T.noCounter) add('counter', 'good', 'Counter costs you nothing this round', null, { h: 'Counter', i: 'counter', t: 'A card you played stops the enemy’s Counter for this round.' });
      // your attacks
      if (M.a) add('fight', tone(M.a), `Your attacks: ${val(M.a)}${why([half(A.might) ? `Might ${A.might}` : '', kit.atk ? 'gear' : ''])}`, `Your attacks: ${val(M.a)}`, { h: 'Your attacks', i: 'fight', rows: [half(A.might) ? [`Might ${A.might}`, sg(half(A.might))] : null, kit.atk ? ['Your gear', sg(kit.atk)] : null].filter(Boolean), t: ['Added to the damage of each of your attacks. The numbers on your cards already count it.', G('might')] });
      if (T.edge) add('fight', tone(T.edge), `Your attacks: ${val(T.edge)} this round`, null, { h: 'Your attacks, this round', i: 'fight', t: `Each of your attacks deals ${Math.abs(T.edge)} ${T.edge > 0 ? 'more' : 'less'} damage until this round ends.` });
      if (P.edge) add('fight', tone(P.edge), `Your attacks: ${val(P.edge)} for this fight`, null, { h: 'Your attacks, this fight', i: 'fight', t: `Each of your attacks deals ${Math.abs(P.edge)} ${P.edge > 0 ? 'more' : 'less'} damage for the rest of this fight.` });
      if (P.chain) add('fight', 'good', `Your attacks: ${good(sg(P.chain))} for each attack you made this round`, `Your attacks: ${good(sg(P.chain * T.attacks))} (${plural(T.attacks, 'attack')} made)`, { h: 'Your attacks grow this round', i: 'fight', t: `Each of your attacks deals ${P.chain} more damage for every attack you have already made this round. You have made ${T.attacks}.` });
      if (T.once) add('fight', 'good', `Your next attack: ${good(sg(T.once))}`, null, { h: 'Your next attack', i: 'fight', t: [`The next attack you make this round deals ${T.once} more damage.`, 'The numbers on your cards do not count it yet.'] });
      if (P.firstAttack) add('effort', 'good', `Your first attack each round costs ${good(P.firstAttack)} less Effort`, `First attack each round: ${good(sg(-P.firstAttack))} Effort`, { h: 'Your first attack', i: 'effort', t: `The first Attack card you play each round costs ${P.firstAttack} less Effort.` });
      if (T.tax && !T.played) add('effort', 'bad', `The first card you play this round costs ${bad(T.tax)} more Effort`, `Your first card: ${bad(sg(T.tax))} Effort`, { h: 'Your first card this round', i: 'effort', t: `The first card you play this round costs ${T.tax} more Effort.` });
      if (T.hexOnHit) add('hex', 'good', `This round your attacks that take Health also apply ${good(T.hexOnHit)} Hex`, `Your attacks apply ${good(T.hexOnHit)} Hex this round`, { h: 'Hex with your attacks', i: 'hex', t: `Until this round ends, each of your attacks that takes Health from the enemy also applies ${T.hexOnHit} Hex.` });
      if (P.bleedOnHit) add('bleed', 'good', `Your attacks that take Health also apply ${good(P.bleedOnHit)} Bleed`, `Your attacks apply ${good(P.bleedOnHit)} Bleed`, { h: 'Bleed with your attacks', i: 'bleed', t: `For the rest of this fight, each of your attacks that takes Health from the enemy also applies ${P.bleedOnHit} Bleed.` });
      if (T.pierce && f.armour) add('armour', 'good', 'Your attacks ignore the enemy’s Armour this round', 'Your attacks ignore Armour', { h: 'Armour ignored', i: 'armour', t: 'Until this round ends, the enemy’s Armour takes nothing off your attacks.' });
      if (T.blessed && f.natures.includes('bodiless')) add('fight', 'good', 'Your attacks deal full damage this round', null, { h: 'Full damage', i: 'fight', t: 'Until this round ends, your attacks are not halved against this Bodiless enemy.' });
      // your Guard
      if (M.g) add('guard', tone(M.g), `Your Guard cards: ${val(M.g)}${why([half(A.finesse) ? `Finesse ${A.finesse}` : '', kit.grd ? 'gear' : ''])}`, `Your Guard cards: ${val(M.g)}`, { h: 'Your Guard cards', i: 'guard', rows: [half(A.finesse) ? [`Finesse ${A.finesse}`, sg(half(A.finesse))] : null, kit.grd ? ['Your gear', sg(kit.grd)] : null].filter(Boolean), t: ['Added to the Guard each of your cards gives. The numbers on your cards already count it.', G('finesse')] });
      if (T.guardOnce) add('guard', 'good', `Your next Guard card: ${good(sg(T.guardOnce))}`, null, { h: 'Your next Guard card', i: 'guard', t: `The next card you play this round that gives Guard gives ${T.guardOnce} more.` });
      { const each = (P.guard || 0) + (kit.ward || 0) + (t.roundGuard || 0); if (each) add('guard', 'good', `You begin each round with ${good(each)} Guard`, `Each round: ${good(sg(each))} Guard`, { h: 'Guard each round', i: 'guard', rows: [P.guard ? ['A card of yours that stays in play', sg(P.guard)] : null, kit.ward ? ['Your gear', sg(kit.ward)] : null, t.roundGuard ? [lawOf('roundGuard'), sg(t.roundGuard)] : null].filter(Boolean), t: 'You have this much Guard when each round begins.' }); }
      if (P.keep) add('guard', 'good', 'Your Guard is kept from round to round', 'Your Guard is kept', { h: 'Your Guard is kept', i: 'guard', t: 'For the rest of this fight, Guard you have left is not removed when the next round begins.' });
      else if (F.me.keep) add('guard', 'good', 'Your Guard stays for the next round', null, { h: 'Your Guard stays', i: 'guard', t: 'Guard you have left when this round ends is not removed when the next round begins.' });
      // EXPANSION 3R begin: Red Mist, a coated blade, Butcher's Eye, Find the Rhythm, Nowhere to Run
      if (F.mist) add('none', 'bad', `Your cards give you no Guard until round ${F.mist.to} ends`, `No Guard until round ${F.mist.to} ends`, { h: 'No Guard', i: 'guard', t: `Your cards give you no Guard until round ${F.mist.to} ends. Until then each of your attacks deals ${F.mist.n} more damage.` });
      if (P.coat) add('hex', 'good', `Your next ${good(P.coat)} ${P.coat === 1 ? 'attack that takes' : 'attacks that take'} Health also ${P.coat === 1 ? 'applies' : 'apply'} ${good(P.coatHex)} Hex`, `Next ${good(P.coat)} ${P.coat === 1 ? 'attack' : 'attacks'}: ${good(P.coatHex)} Hex`, { h: 'Your blade is coated', i: 'hex', t: `The next ${plural(P.coat, 'attack')} of yours that ${P.coat === 1 ? 'takes' : 'take'} Health from the enemy ${P.coat === 1 ? 'gives' : 'each give'} the enemy ${P.coatHex} Hex, in this round or a later one.` });
      if (P.butcher) add('bleed', 'good', `Your attacks that take ${X.RULES.butcherAt} Health or more also apply ${good(P.butcher)} Bleed`, `Attacks of ${X.RULES.butcherAt} or more: ${good(P.butcher)} Bleed`, { h: 'Bleed with your deep cuts', i: 'bleed', t: `For the rest of this fight, each of your attacks that takes ${X.RULES.butcherAt} Health or more from the enemy gives the enemy ${P.butcher} Bleed.` });
      if (P.firstEdge) add('fight', 'good', `Your first attack each round: ${good(sg(P.firstEdge))}`, null, { h: 'Your first attack', i: 'fight', t: `The first attack you make each round deals ${P.firstEdge} more damage.` });
      if (P.onBreak) add('fear', 'good', `When the enemy breaks, the enemy loses ${good(P.onBreak)} Health`, `When it breaks: ${good(sg(-P.onBreak))} Health`, { h: 'When the enemy breaks', i: 'fear', t: `The first time the enemy breaks in this fight, the enemy loses ${P.onBreak} Health.` });
      // EXPANSION 3R end
      if (P.noGuard && !F.mist) add('none', 'bad', 'You cannot gain Guard in this fight', 'You cannot gain Guard', { h: 'No Guard', i: 'guard', t: 'For the rest of this fight, your cards give you no Guard.' });
      // Hex, Companions, Fear: only for a deck that uses them
      if (M.h && deckHas(Kd => does(Kd, 'hex') || does(Kd, 'weak'))) add('hex', tone(M.h), `Hex you apply: ${val(M.h)}${why([half(A.wits) ? `Wits ${A.wits}` : '', kit.hex ? 'gear' : ''])}`, `Hex you apply: ${val(M.h)}`, { h: 'Hex you apply', i: 'hex', rows: [half(A.wits) ? [`Wits ${A.wits}`, sg(half(A.wits))] : null, kit.hex ? ['Your gear', sg(kit.hex)] : null].filter(Boolean), t: ['Added to the Hex each of your cards applies. Weakened that you apply is stronger by the same amount.', G('wits')] });
      if (M.c && deckHas(Kd => Kd.type === 'companion')) add('companion', tone(M.c), `Your Companion cards: ${val(M.c)}${why([half(A.presence) ? `Presence ${A.presence}` : '', kit.comp ? 'gear' : ''])}`, `Your Companion cards: ${val(M.c)}`, { h: 'Your Companion cards', i: 'companion', rows: [half(A.presence) ? [`Presence ${A.presence}`, sg(half(A.presence))] : null, kit.comp ? ['Your gear', sg(kit.comp)] : null].filter(Boolean), t: ['Added to the numbers on your Companion cards.', G('presence')] });
      if (M.f && deckHas(Kd => does(Kd, 'fear'))) add('fear', 'good', `Fear you apply: ${good(sg(M.f))} (Presence ${A.presence})`, `Fear you apply: ${good(sg(M.f))}`, { h: 'Fear you apply', i: 'fear', t: ['Added to the Fear each of your cards applies.', G('presence')] });
      if (P.litany2) add('litany', 'good', 'Each Litany card you play counts twice', 'Litany cards count twice', { h: 'Litany', i: 'litany', t: 'For the rest of this fight, each Litany card you play adds 2 to the count of Litany cards played.' });
      // Companion cards, Unplayed effects, and what a round you have Read gives you
      if (T.twice) add('companion', 'good', `Your next Companion card takes effect ${good(2)} times`, null, { h: 'Your next Companion card', i: 'companion', t: 'The next Companion card you play this round takes effect 2 times.' });
      if (P.firstCompanion) add('effort', 'good', `Your first Companion card each round costs ${good(P.firstCompanion)} less Effort`, `First Companion card each round: ${good(sg(-P.firstCompanion))} Effort`, { h: 'Your first Companion card', i: 'effort', t: `The first Companion card you play each round costs ${P.firstCompanion} less Effort.` });
      if (P.colours) add('companion', 'good', `Each Companion card also deals ${good(P.colours + M.c)} and gives you ${good(P.colours + M.c)} Guard`, `Companion cards: ${good(sg(P.colours + M.c))} damage and Guard`, { h: 'Your Companion cards', i: 'companion', t: `For the rest of this fight, each Companion card you play also deals ${P.colours + M.c} damage and gives you ${P.colours + M.c} Guard.` });
      if (P.still) add('hourglass', 'good', `Your Unplayed effects happen ${good(2)} times`, null, { h: 'Unplayed effects', i: 'hourglass', t: ['For the rest of this fight, the Unplayed effects of your cards happen 2 times.', G('unplayed')] });
      if (P.readEffort) add('effort', 'good', `Each round you have Read: ${good(sg(P.readEffort))} Effort`, null, { h: 'Rounds you have Read', i: 'effort', t: [`You begin each round you have Read with ${P.readEffort} more Effort.`, G('read')] });
      if (P.absolved) add('body', '', `Foul cards do not break your Oaths, and each costs you ${bad(P.absolved)} Health`, `Foul cards: ${bad(sg(-P.absolved))} Health, no Oath broken`, { h: 'Foul cards', i: 'body', t: `For the rest of this fight, Foul cards do not break your Oaths. You lose ${P.absolved} Health each time you play a Foul card.` });
      // what you can lose this round
      if (T.cap != null) add('body', 'good', `You lose at most ${good(T.cap)} Health this round`, `At most ${good(T.cap)} Health lost this round`, { h: 'A limit on your loss', i: 'body', t: `You cannot lose more than ${T.cap} Health in this round, whatever happens. You have lost ${T.lost || 0}.` });
      if (T.spared) add('body', 'good', 'A loss that would kill you this round leaves you at 1 Health', 'You cannot die this round', { h: 'Spared', i: 'body', t: 'The first loss of Health that would kill you this round leaves you at 1 Health instead.' });
      if (T.noWound) add('wound', 'good', 'No Wound is added this round', null, { h: 'No Wound this round', i: 'wound', t: 'However much Health you lose this round, no Wound is added to your deck.' });
      if (P.scar) add('wound', P.scar > X.RULES.woundAt ? 'good' : 'bad', `A Wound is added only if you lose ${P.scar} Health in one round`, `Wound at ${P.scar} Health lost`, { h: 'Wounds', i: 'wound', t: [`In this fight a Wound is added to your deck if you lose ${P.scar} or more Health in one round.`, `Without this it is ${X.RULES.woundAt}.`] });
      if (P.calm) add('effort', 'good', `When you steel yourself you gain ${good(P.calm)} Effort`, `Steel yourself: ${good(sg(P.calm))} Effort`, { h: 'Steel yourself', i: 'effort', t: `Each time you spend Nerve in this fight, you gain ${P.calm} Effort.` });
      if (P.punish) add('fight', 'good', `If the enemy attacks and you lose no Health, the enemy loses ${good(P.punish)} Health`, `No Health lost: the enemy loses ${good(P.punish)}`, { h: 'An attack that fails', i: 'fight', t: [`At the end of each round in which the enemy attacked you and you lost no Health, the enemy loses ${P.punish} Health.`, P.punishWeak ? 'The enemy is then also Weakened for 2 rounds.' : null] });
      if (P.ledger) add('body', 'good', 'If you win, Health your cards cost you comes back', 'Health paid comes back if you win', { h: 'Health paid', i: 'body', t: `If you win this fight, you get back the Health your own cards cost you in it. So far: ${F.paid || 0}.` });
      if (P.noYield) add('none', '', 'You cannot yield in this fight', null, { h: 'No yielding', t: 'A card you played took away your way out. You cannot yield in this fight.' });
      if (T.toll) add('nerve', 'bad', `Your first attack card this round also costs ${bad(T.toll)} Nerve`, `First attack: ${bad(sg(-T.toll))} Nerve`, { h: 'A price on your first attack', i: 'nerve', t: [`The first Attack card you play this round costs ${T.toll} Nerve beside its Effort.`, S.me.nerve < T.toll ? 'You have no Nerve for it, so you can play no Attack card this round.' : null].filter(Boolean) });
      { const no = (D.forbids || []).filter(k => deckHas(Kd => X.has(Kd, k))).map(k => K.TRAIT[k] || k).join(' or '); if (no) add('none', 'bad', `You cannot play ${no} cards in this fight`, `No ${no} cards`, { h: `No ${no} cards`, t: `This fight is fought by rules. ${no} cards stay in your hand.` }); }
      // the round to come
      if (N.effort < 0) add('effort', 'bad', `Winded: next round you have ${bad(-N.effort)} less Effort`, `Winded: ${bad(sg(N.effort))} Effort next round`, { h: 'You are Winded', i: 'effort', t: [`Next round you have ${-N.effort} less Effort.`, G('winded')] });
      if (N.effort > 0) add('effort', 'good', `Next round you have ${good(N.effort)} more Effort`, `Next round: ${good(sg(N.effort))} Effort`, { h: 'Next round', i: 'effort', t: `Next round you have ${N.effort} more Effort.` });
      if (N.toll) add('nerve', 'bad', `Next round your first attack card also costs ${bad(N.toll)} Nerve`, `Next round, first attack: ${bad(sg(-N.toll))} Nerve`, { h: 'A price on your first attack', i: 'nerve', t: `The first Attack card you play next round costs ${N.toll} Nerve beside its Effort.` });
      if (N.draw < 0) add('card', 'bad', `Crowded: next round you draw ${bad(-N.draw)} ${-N.draw === 1 ? 'card' : 'cards'} fewer`, `Crowded: ${bad(sg(N.draw))} ${-N.draw === 1 ? 'card' : 'cards'} next round`, { h: 'You are Crowded', i: 'card', t: [`Next round you draw ${plural(-N.draw, 'card')} fewer.`, G('crowded')] });
      if (N.draw > 0) add('card', 'good', `Next round you draw ${good(N.draw)} more ${N.draw === 1 ? 'card' : 'cards'}`, `Next round: ${good(sg(N.draw))} ${N.draw === 1 ? 'card' : 'cards'}`, { h: 'Next round', i: 'card', t: `Next round you draw ${plural(N.draw, 'card')} more.` });
      if (N.guard) add('guard', 'good', `Next round you begin with ${good(N.guard)} more Guard`, `Next round: ${good(sg(N.guard))} Guard`, { h: 'Next round', i: 'guard', t: `You have ${N.guard} more Guard when the next round begins.` });
      if (N.once) add('fight', 'good', `Next round your first attack: ${good(sg(N.once))}`, null, { h: 'Next round', i: 'fight', t: `The first attack you make next round deals ${N.once} more damage.` });
      for (const d of F.doom) if (d.on === 'me') add('skull', 'bad', `Doom: you lose ${bad(d.n)} Health when round ${d.at} ends`, `Doom: ${bad(d.n)} Health, round ${d.at}`, { h: 'Doom on you', i: 'skull', t: `You lose ${d.n} Health when round ${d.at} ends. Guard does not block it.` });
      { const O = X.wfOwed && X.wfOwed(S); if (O) for (const [n, at] of [[O.me, F.round], [O.me1, F.round + 1]]) if (n) add('hourglass', 'bad', `You lose ${bad(n)} Health when round ${at} ends`, `Owed: ${bad(n)} Health, round ${at}`, { h: 'You feel it tomorrow', i: 'hourglass', t: `You lose ${n} Health when round ${at} ends. Attacks have already done it, and Guard does not block it any more.` }); }   // WOLFSKIN B: a rule of the Gauntlet
    } else {
      flightMarks(v, out);
      for (const n of X.foeNotes ? X.foeNotes(S) : []) add(n.icon, '', K.esc(n.name) + (n.n != null ? `: <b>${n.n}</b>` : ''), null, { h: n.name, i: n.icon, k: 'The rule of this enemy', t: n.text });   // EXPANSION 3B (added line)
      for (const n of f.natures || []) { const g = K.gloss(n); out.push({ tag: g ? g.name : n, tip: g ? n : null }); }
      if (v.stalled) add('hourglass', 'good', 'The enemy is Stalled this round', null, { h: 'The enemy is Stalled', i: 'hourglass', t: G('stalled') });
      // expansion 2: what is Forbidden to the enemy, by kind and by how long
      { const KINDS2 = { attack: 'attack cards', guard: 'Guard cards', other: 'all other cards', all: 'every card' }, groups = {}; for (const b of F.ban || []) if (b.to >= F.round) { const now1 = b.at <= F.round, k = b.kind + (now1 ? '' : '>'); const g = groups[k] = groups[k] || { kind: b.kind, now: now1, n: 0, to: b.to }; g.n += b.n; g.to = Math.min(g.to, b.to); }
        for (const g of Object.values(groups)) { const w = KINDS2[g.kind], till = !g.now ? 'next round' : g.to - F.round > 40 ? 'this fight' : g.to > F.round ? `until round ${g.to} ends` : 'this round'; add('forbid', 'good', `Forbidden to the enemy, ${till}: ${w} (${good(sg(-g.n))} Health each)`, `Forbidden: ${w} ${good(sg(-g.n))}`, { h: 'Forbidden', i: 'forbid', t: [`Each time the enemy plays ${g.kind === 'all' ? 'a card' : g.kind === 'attack' ? 'an attack card' : g.kind === 'guard' ? 'a Guard card' : 'a card that is neither an attack card nor a Guard card'}, the enemy first loses ${g.n} Health.`, G('forbidden')] }); }
        if (f.sameNext) add('card', 'good', 'Next round the enemy plays the same cards again', 'Next round: the same cards', { h: 'The enemy’s next round', i: 'card', t: 'Next round the enemy plays the cards it shows this round.' });
        if (f.bareNext) add('guard', 'good', 'The enemy begins next round without Guard', 'Next round: no Guard', { h: 'The enemy’s Guard, next round', i: 'guard', t: 'Guard that the enemy’s cards of next round give is taken away when that round begins.' });
        for (const id of f.unlearned || []) add('none', 'good', `Not played again in this fight: <i class="nw">${K.esc(X.CARDS[id].name)}</i>`, null, { card: id, side: 'foe', t: 'The enemy does not play this card again in this fight.' }); }
      // what lies on the enemy
      if (f.armour) add('armour', 'bad', `The enemy’s Armour: ${bad(f.armour)}`, null, { h: 'The enemy’s Armour', i: 'armour', t: [`Each of your attacks deals ${f.armour} less damage to this enemy. The numbers on your cards do not count it.`, G('armour')] });
      if (v.hex) add('hex', 'good', `Hex on the enemy: ${good(v.hex)}`, null, { h: 'Hex on the enemy', i: 'hex', t: [P.hexTwice ? `The enemy loses ${v.hex} Health 2 times when each round ends.` : `The enemy loses ${v.hex} Health when each round ends.`, G('hex')] });
      if (v.bleed) add('bleed', 'good', `Bleed on the enemy: ${good(v.bleed)}`, null, { h: 'Bleed on the enemy', i: 'bleed', t: [`The next time the enemy attacks, the enemy first loses ${v.bleed} Health.`, G('bleed')] });
      if (v.fear) { const m = breakAt(v); add('fear', m ? 'good' : '', `Fear on the enemy: ${good(v.fear)}${m ? '' : ' (does not break)'}`, null, { h: 'Fear on the enemy', i: 'fear', t: m ? [`The enemy now breaks at ${m} Health. Without Fear it would be ${f.breakAt}.`, G('fear')] : ['This enemy never breaks. It fights on until it is slain, however much **Fear** is on it.', 'Cards of yours that count **Fear** still count it.'] }); }
      if (f.took) add('coin', 'bad', `The enemy has taken ${bad(f.took)} coin from you`, `Coin taken from you: ${bad(f.took)}`, { h: 'Coin the enemy took', i: 'coin', t: `The enemy has taken ${f.took} coin from you in this fight. If you slay the enemy, you take it back. If the enemy gets away or you let it go, the enemy keeps it.` });
      // the enemy's attacks
      { const lvl = (D.grow != null ? D.grow : 1) * (f.lvl || 0) + (t.extraHit || 0), drift = f.bonus - lvl, mindless = f.natures.includes('mindless');
        if (v.weak && !mindless) add('weak', 'good', `The enemy is Weakened: the enemy’s attacks ${good(sg(-f.weakBy))} for ${rounds(v.weak)}`, `The enemy’s attacks: ${good(sg(-f.weakBy))} (Weakened)`, { h: 'The enemy is Weakened', i: 'weak', t: [`Each of the enemy’s attacks deals ${f.weakBy} less damage, for ${rounds(v.weak)} more.`, G('weakened')] });
        if (T.untouched) add('fight', 'good', 'The enemy’s attacks deal no damage to you this round', 'The enemy’s attacks: no damage', { h: 'The enemy’s attacks, this round', i: 'fight', t: 'Until this round ends, the enemy’s attacks deal no damage to you.' });
        if (T.cut && !mindless) { const pool = cutPool(); add('fight', 'good', `The enemy’s attacks: ${good(sg(-T.cut))} this round`, null, { h: 'The enemy’s attacks, this round', i: 'fight', rows: pool.some(p => p.name) ? pool.map(p => [p.name || 'Something else', sg(-p.n)]) : null, t: [`${T.cut} damage is taken off the enemy’s attacks this round.`, 'It is taken off once, starting with the first attack. It is not taken off each attack.'] }); }
        if (drift) add('fight', drift < 0 ? 'good' : 'bad', `The enemy’s attacks: ${(drift < 0 ? good : bad)(sg(drift))} for this fight`, null, { h: 'The enemy’s attacks, this fight', i: 'fight', t: drift < 0 ? `Each of the enemy’s attacks deals ${-drift} less damage for the rest of this fight.` : `The enemy has grown stronger. Each of the enemy’s attacks deals ${drift} more damage for the rest of this fight.` });
        // the strength of the land, and with it what this enemy's own data adds to every attack or takes off (`hitMod`)
        const hm = f.hitMod || 0, own = lvl + hm, less = own < 0;
        if (own) add('fight', '', `The enemy’s attacks: <b>${sg(own)}</b> (${lvl ? 'strength ' + there() : 'this enemy’s own'})`, `The enemy’s attacks: <b>${sg(own)}</b> (${lvl ? 'strength' : 'its own'})`, { h: lvl ? 'The enemy’s strength ' + there() : 'The enemy’s attacks', i: 'fight', rows: hm && lvl && !scripted() ? [['Strength ' + there(), sg(lvl)], [paidPace() ? 'For 1 card more each round' : 'This enemy’s own', sg(hm)]] : null,
          t: [lvl ? `Each of the enemy’s attacks deals ${Math.abs(own)} ${less ? 'less' : 'more'} damage than the number printed on the card${less ? ', but at least 1' : ''}.` : null, hm && !scripted() ? hitModSays() : null, 'The numbers shown on the enemy’s cards already count it.'].filter(Boolean) });
        if (N.cut && !mindless) add('fight', 'good', `Next round the enemy’s attacks: ${good(sg(-N.cut))}`, null, { h: 'The enemy’s attacks, next round', i: 'fight', t: `${N.cut} damage is taken off the enemy’s attacks next round, once.` }); }
      if (f.risen > 0) add('card', 'bad', `The enemy plays ${bad(f.risen)} more ${f.risen === 1 ? 'card' : 'cards'} each round`, `The enemy: ${bad(sg(f.risen))} ${f.risen === 1 ? 'card' : 'cards'} a round`, { h: 'The enemy’s cards, this fight', i: 'card', t: `The enemy plays ${plural(f.risen, 'card')} more each round than at the start of this fight.` });
      if (f.rage) add('nerve', 'bad', `The enemy’s Rage: ${bad(f.rage)}`, null, { h: 'The enemy’s Rage', i: 'nerve', t: 'A count the enemy keeps. Some of the enemy’s cards grow with it.' });
      if (T.noHeal) add('none', 'good', 'The enemy cannot heal this round', null, { h: 'No healing', t: 'Until this round ends, nothing gives the enemy Health back.' });
      if (P.hexTwice) add('hex', 'good', `The enemy loses Health to Hex ${good(2)} times each round`, `Hex: ${good(2)} times each round`, { h: 'Hex, 2 times', i: 'hex', t: 'For the rest of this fight, the enemy loses Health to Hex 2 times at the end of every round.' });
      if (P.bleedBy) add('bleed', 'good', `The enemy’s Bleed goes down by ${good(P.bleedBy)} at most`, null, { h: 'Bleed stays longer', i: 'bleed', t: `When the enemy attacks, the Bleed on the enemy is halved, but it goes down by ${P.bleedBy} at most.` });
      if (P.fearAll) add('fear', 'good', 'Dead and Fearless enemies take Fear', null, { h: 'Fear for all', i: 'fear', t: 'For the rest of this fight, Dead and Fearless enemies take Fear too, and break by it.' });
      if (P.tell) add('fear', 'good', 'If the enemy gets away or you let it go, the next enemy begins with Fear', null, { h: 'The story goes ahead', i: 'fear', t: `If this enemy gets away, or you let it go, the next enemy you meet begins with ${P.tell < 1 ? 'half the' : 'all the'} Fear on this enemy. Now that is ${Math.floor(v.fear * P.tell)}.` });
      if (P.openBook || P.readEffort || P.readCut || deckHas(Kd => /"!?read"/.test(JSON.stringify(Kd.fx || [])))) { const r = X.test(S, 'read', 'me'); add('tick', r ? 'good' : '', r ? 'You have Read this round' : 'You have not Read this round', null, { h: 'Read', t: [r ? P.openBook ? 'You have Read every round of this fight.' : 'One or more of the cards the enemy shows this round are Known.' : 'No card the enemy shows this round is Known.', G('read'), G('known')] }); }
      if (P.readCut) add('fight', 'good', `Each round you have Read, the enemy’s attacks: ${good(sg(-P.readCut))}`, `In a Read round: ${good(sg(-P.readCut))}`, { h: 'Rounds you have Read', i: 'fight', t: `In each round you have Read, ${P.readCut} damage is taken off the enemy’s attacks, once.` });
      if (T.salt && v.bleed) add('bleed', 'good', 'The enemy’s Bleed is not halved this round', null, { h: 'Bleed stays', i: 'bleed', t: 'When the enemy attacks this round, the Bleed on the enemy is not halved.' });
      if (P.caltrops) add('counter', 'good', `Each attack card the enemy plays costs the enemy ${good(P.caltrops)} Health`, `The enemy’s attack cards cost the enemy ${good(P.caltrops)} Health`, { h: 'Caltrops', i: 'counter', t: `For the rest of this fight, the enemy loses ${P.caltrops} Health before each attack card the enemy plays. A Ranged attack is not counted.` });
      if (P.open) add('tick', 'good', 'The enemy is Open every round', null, { h: 'Open', t: ['For the rest of this fight the enemy counts as Open in every round.', G('open')] });
      for (const d of F.doom) if (d.on === 'foe') add('skull', 'good', `Doom: the enemy loses ${good(d.n)} Health when round ${d.at} ends`, `Doom: ${good(d.n)} Health, round ${d.at}`, { h: 'Doom on the enemy', i: 'skull', t: `The enemy loses ${d.n} Health when round ${d.at} ends. Guard does not block it.` });
      { const O = X.wfOwed && X.wfOwed(S); if (O) for (const [n, at] of [[O.foe, F.round], [O.foe1, F.round + 1]]) if (n) add('hourglass', 'good', `The enemy loses ${good(n)} Health when round ${at} ends`, `Owed: ${good(n)} Health, round ${at}`, { h: 'You feel it tomorrow', i: 'hourglass', t: `The enemy loses ${n} Health when round ${at} ends. Attacks have already done it, and Guard does not block it any more.` }); }   // WOLFSKIN B: a rule of the Gauntlet
    }
    return out; }
  // ---- a broken enemy (fight.js, A BROKEN ENEMY): two plates, the first of the enemy's ----
  // The first says what it is about to do: that it is broken (in the round it breaks it cannot get away), the chance that it gets away when this round ends, or that
  // it makes a last stand. Its hover lists what the chance is made of. The second is the trophy that the last blow would bring, with the card itself on its hover.
  const TEMPER = { coward: 'It runs, and hides behind Guard', order: 'It falls back in good order', bolts: 'It bolts', bargains: 'It would rather come to terms' };
  const PART = { temper: p => 'Who the enemy is', rounds: p => `${plural(p.k, 'round')} of trying`, fear: p => `${p.k} Fear on the enemy`, bleed: p => `${p.k} Bleed on the enemy`, card: () => 'Nowhere to Run', trail: () => 'Run It Down', hold: () => 'Your gear and followers', lost: p => `${p.k} Health taken from the enemy this round`, stalled: () => 'The enemy is Stalled', block: () => 'You have blocked its way', held: () => 'A card holds the enemy', least: p => 'Never less than', most: p => 'Never more than' };
  const flightRows = Q => Q.parts.map(p => { const lim = X.RULES.flight[p.from]; return p.from === 'least' || p.from === 'most' ? [`${PART[p.from]()} ${lim}%`, sg0(p.n) + '%'] : [PART[p.from](p), p.from === 'temper' ? p.n + '%' : sg0(p.n) + '%']; }), sg0 = n => K.signed(n);
  function flightMarks(v, out) { const Q = v.flight, f = S.fight.foe; if (!Q || v.body <= 0) return; const own = Q.stand ? null : TEMPER[Q.temper], half = 'Everything the enemy does is halved, rounded up.';
    if (Q.stand) out.push({ ic: 'holding', tone: 'bad', cls: 'flight', full: 'Last stand', short: 'Last stand', tip: { h: 'Last stand', i: 'holding', t: ['The enemy is broken and does not run: it never gets away.', 'Nothing the enemy does is halved, but its cards give no Guard.'] } });
    else if (!Q.now) out.push({ ic: 'flag', tone: 'good', cls: 'flight', full: 'Broken: does all by half', short: 'Broken: half', tip: { h: 'The enemy is broken', i: 'flag', k: own, rows: Q.next ? flightRows(Q).filter(r => r[1] !== '0%') : null, sum: Q.next ? ['Chance to get away next round', Q.next + '%'] : null, t: [half, 'In the round in which it breaks, the enemy cannot get away.'] } });
    else out.push({ ic: 'leave', tone: Q.chance ? 'bad' : 'good', cls: 'flight', full: `Gets away: <b class="${Q.chance ? 'neg' : 'pos'}">${Q.chance}%</b>`, short: `Gets away: <b class="${Q.chance ? 'neg' : 'pos'}">${Q.chance}%</b>`, tip: { h: 'The enemy tries to get away', i: 'leave', k: own, rows: flightRows(Q), sum: ['Chance when this round ends', Q.chance + '%'], t: ['The enemy gets away, or stays, when the round ends and its cards have taken effect.', half, 'You win the fight either way. An enemy that gets away leaves half its coin and no trophy.'] } });
    const s = stakes(), T = s && s.trophy; if (!s) return; const C = T && X.CARDS[T.id], got = T && T.shown && T.leaves;
    if (got) out.push({ ic: 'name', tone: 'good', cls: 'trophy', full: `Trophy: ${K.esc(C.name)}`, short: 'Trophy', tip: { card: T.id, side: 'me', clear: '.gv-fig-foe', t: 'Slay the enemy, and this trophy is among the cards you can take.' } });
    else out.push({ ic: 'name', tone: '', cls: 'trophy', full: 'No trophy', short: 'No trophy', tip: { h: 'No trophy', i: 'name', rows: endRows(s), t: !T ? 'There is no trophy for you to take from this enemy.' : !T.shown ? 'The enemy has not shown its Signature card in this fight. Without it, there is no trophy to take.' : 'This enemy carries no trophy.' } }); }
  // A marker stands beside the fighter it belongs to: it need not say "the enemy's" or "your" (the box under the pointer does)
  const bare = (a, t) => typeof t !== 'string' ? t : a === 'foe' ? t.replace(/^The enemy (?:is|are) /, '').replace(/^(?:The enemy|The enemies)’s? /, '').replace(/the enemy’s attacks/g, 'attacks') : t.replace(/^Your /, '');
  const marksHtml = (a, v) => marks(a, v).map(m => m.tag ? m : Object.assign({}, m, { full: bare(a, m.full), short: bare(a, m.short) })).map(m => m.tag ? `<span class="mk tagc"${K.tip(m.tip)}>${K.esc(m.tag)}</span>` : `<span class="mk${m.tone ? ' ' + m.tone : ''}${m.cls ? ' ' + m.cls : ''}"${K.tip(m.tip)}>${m.ic ? K.icon(m.ic) : ''}<span class="full">${m.full}</span><span class="shrt">${m.short}</span></span>`).join('');
  // A row that is full says less: first the short forms, then smaller letters, and what still has no place is folded into one last plate.
  function fitMarks(box) { if (!box) return; box.classList.remove('tight', 'tiny'); const over = () => box.scrollHeight > box.clientHeight + 1; if (!over()) return; box.classList.add('tight'); if (!over()) return; box.classList.add('tiny'); if (!over()) return;
    const more = doc.createElement('span'), gone = []; more.className = 'mk more'; box.appendChild(more);
    while (over() && box.children.length > 2) { const m = box.children[box.children.length - 2]; gone.unshift((m.querySelector('.full') || m).textContent); m.remove(); more.textContent = `and ${gone.length} more`; more.setAttribute('data-tip', JSON.stringify({ h: 'Also', t: gone })); } }

  // ------------------------------------------------------------------------------------------------ the parts of the screen
  // Whose pictures these are, so that the kit can show the finished ones: you.of ('hero/sworn') or the hero of the run; the enemy by id;
  // the ground of a fight is 'ground/<kind of place>', which is not the place's own picture.
  const heroOf = () => wolfFigure() /* WOLFSKIN */ || you.of || (S.me && S.me.hero ? 'hero/' + S.me.hero : null);
  const groundOf = src => { if (!place) return null; if (place.of) return place.of; const k = place.kind || place.art; if (k) return 'ground/' + k; const t = src && K.thing ? K.thing(src) : null; return t && t.indexOf('place/') === 0 ? 'ground/' + t.slice(6) : null; };
  function bgHtml() { const b = L.bg, src = place ? place.src || K.art('place', place.art) : null, gof = groundOf(src), painted = !!(gof && K.final && K.final(gof));
    // The stage is a dark one, and its words are made for dark ground. A bright placeholder is brought down to dusk, and a painted ground is toned
    // with the kit's recipe for grounds (one rule for every place): both are drawn once into the picture, never filtered. place.dusk: false leaves a placeholder be.
    const dusk = !(place && place.dusk === false);
    return (src || painted ? `<div class="gv-bg${painted ? ' painted' : dusk ? ' dusk' : ''}" style="left:${b.x}px;top:${b.y}px">${K.pix(src, b.w, b.h, b.m, '', dusk || painted ? 'dusk' : '', gof || false)}</div>` : `<div class="gv-bg none" style="height:${L.top}px"></div>`) + `<div class="gv-veil" style="height:${L.top + 4}px"></div>${shadeHtml()}<div class="gv-under" style="height:${L.foot}px"></div>`; }
  // The ground is the stage, not the picture: it lies darker behind the two figures and behind the middle (the enemy's row and the sum),
  // so that what stands on it reads at once. Still gradients on one layer; nothing is computed while the fight runs.
  function shadeHtml() { const f = (a, s) => { const F = L[a].field, cx = Math.round(F.x + F.w / 2), cy = Math.round(F.y + F.h * .52); return `radial-gradient(ellipse ${Math.round(F.w * .86)}px ${Math.round(F.h * .7)}px at ${cx}px ${cy}px, rgba(9, 10, 13, ${s}), rgba(9, 10, 13, ${s * .7}) 55%, transparent)`; }, y0 = L.cards.top - 46, y1 = L.sum.y + 118, w = Math.round((L.zone.r - L.zone.l) * .56);
    return `<div class="gv-shade" style="height:${L.top + 4}px;background:${f('me', .3)}, ${f('foe', .3)}, radial-gradient(ellipse ${w}px ${Math.round((y1 - y0) * .62)}px at ${L.XC}px ${Math.round((y0 + y1) / 2)}px, rgba(9, 10, 13, .3), rgba(9, 10, 13, .2) 60%, transparent)"></div>`; }
  function topHtml() { const F = S.fight, t = F.terms || {}, R = X.RULES, tipr = { h: `Round ${V.round}`, t: [t.leaveAfter ? `The enemy leaves the fight after round ${t.leaveAfter}.` : null, X.CARDS.weariness ? `From round ${R.wearyAt} of a fight, a ${X.CARDS.weariness.name} card is added to your discard pile every round.` : null] };
    return `<div class="gv-top"><span class="t-label"><span${tipr.t.some(Boolean) ? K.tip(tipr) : ''}>Round ${num(V.round)}${t.leaveAfter ? ' of ' + num(t.leaveAfter) : ''}</span></span><span class="t-name">${K.esc(place && place.name || '')}</span><span></span></div>`; }
  function termLines() { const t = S.fight.terms; if (!t) return []; const out = []; let came = false;
    const met = t.body != null || t.max != null, skip = named() && named().items ? said4(named().items) : null; for (const k of Object.keys(t)) { if (t[k] == null || t[k] === false || (skip && skip.has(k))) continue; if (met && ['body', 'max', 'hex', 'fear'].includes(k) && !(t.from && t.from[k])) { if (!came) out.push('The enemy has the Health, Hex, and Fear the enemy had when you last fought.'); came = true; continue; } const s = TERMS[k] && TERMS[k](t[k]); if (s) out.push(t.from && t.from[k] ? s.replace(/\.$/, `: ${t.from[k]}.`) : s); } return out; }
  // The law of the land: its name stands above your figure, and where there is room the short of it under the name. The whole of it
  // opens from the name: the short text first, then the long text, one line for each sentence (the kit sets a long text so).
  function lawShort(said) { if (!said) return null; if (said.short) return said.short; try { const D = root.Run && root.Run.D, P = D && D.places; if (P && said.name) for (const k of Object.keys(P)) if (P[k] && P[k].lawName === said.name && P[k].lawShort) return P[k].lawShort; } catch (e) { /* no run here */ } return null; }
  // What else holds in this fight (a condition of the site, what somebody did for you, the ground you chose): one block of the head bar, beside the law. Its name over its first line, the rest under the pointer.
  // THE RIBBON (data/ribbon.js). Every rule that holds in this fight is a plate of its own: its sign, its name, and what it does in as few signs as it takes. The whole rule stands under the pointer.
  // The page may give the rules one by one: o.terms.items [{ name, rule, terms, what, win }] (terms: what of the fight's terms this rule explains, so that nothing is said twice).
  const RB = root.RibbonData || null, said4 = l => new Set(l.flatMap(x => Object.keys(x.terms || {})));
  const brief = t => String(t).split(/(\{[a-z0-9-]+\}|\[[^\]]*%!?\])/).map(x => { const m = /^\{(.+)\}$/.exec(x); return m ? K.icon(m[1]) : /%!?\]$/.test(x) ? K.rich(x.replace('%', ''), { tips: false }).replace(/(<\/\w+>)$/, '%$1') : x ? K.rich(x, { tips: false }) : ''; }).join('');   // a number with a percent sign by itself: K.rich does not know the sign
  function ruleItems() { const said = named(), t = S.fight.terms || {}, l = !said ? [] : said.items ? said.items.slice() : [{ name: said.name, rule: said.rule || said.line || '', what: said.what, terms: said.terms }], known = said4(l), met = t.body != null || t.max != null, rest = {};
    for (const k of Object.keys(t)) { if (t[k] == null || t[k] === false || known.has(k) || (met && ['body', 'max', 'hex', 'fear'].includes(k) && !(t.from && t.from[k])) || !TERMS[k]) continue; const who = (t.from && t.from[k]) || '', line = TERMS[k](t[k]), at = who || k; if (!line) continue; const r = rest[at] || (rest[at] = { name: who, rule: [], terms: {}, own: !who }); r.rule.push(line); r.terms[k] = t[k]; }
    if (met && !known.has('body')) l.push({ name: 'As you left it', rule: 'The enemy has the Health, Hex, and Fear the enemy had when you last fought.', short: ['wound', 'As you left the enemy'] });
    for (const r of Object.values(rest)) l.push(Object.assign(r, { rule: r.rule.join('\n') }));
    return l.map(x => { const sh = x.short || (RB && ((x.name && RB.of(x.name, x.rule)) || RB.ofTerms(x.terms))) || null, first = String(x.rule || '').split('\n')[0]; return { name: x.name || '', rule: x.rule || '', what: x.what || null, sign: sh ? sh[0] : 'law', short: sh ? sh[1] : first.split(/\s+/).length > 9 ? '' : first }; }); }
  const ruleTip = x => ({ h: x.name || 'In this fight', i: K.icon(x.sign) ? x.sign : 'law', k: x.what ? x.what[0].toUpperCase() + x.what.slice(1) : null, t: String(x.rule).split('\n') });
  function termsHtml() { const l = ruleItems(); return !l.length ? '' : `<div class="rls">${l.map(x => `<span class="rl${x.name ? '' : ' own'}${x.short ? '' : ' bare'}"${K.tip(ruleTip(x))}>${K.icon(x.sign) || K.icon('law')}<span class="rt">${x.name ? `<b>${K.esc(x.name)}</b>` : ''}${x.short ? `<span>${brief(x.short)}</span>` : ''}</span></span>`).join(' ')}</div>`; }
  // ---- the law of the land, at the top of the fight ----
  // What the law does in this fight stands in the top bar, in words that need no hovering: its symbol, its name, one line, and the count it keeps (Wake, the level of
  // the mine, the round of three against the knight, the Guard brought in). In the fight against the lord of the land the lord's clause stands under it, in the same way.
  // o.law: () => { icon, name, land, fight, lord, tally, keys } (run.js, lawNow); where the page gives none, the run is asked. A law that does nothing in this fight
  // shows nothing. The block of terms beside your figure then holds only what the law does not say: the condition of the site, if there is one.
  const lawInfo = () => { try { const l = o.law !== undefined ? (typeof o.law === 'function' ? o.law() : o.law) : root.Run && root.Run.lawNow && S.map && S.ctx ? root.Run.lawNow(S) : null; return l && (l.fight || l.lord) ? l : null; } catch (e) { return null; } };
  if (o.terms && /law of this land/.test(o.terms.what || '') && (lawInfo() || (S.map && root.Run && root.Run.lawNow))) o.terms = null;   // also where the law of the land does nothing in a fight: then the fight does not speak of it
  { const top0 = topHtml, lines0 = termLines;
    const count = c => `<span class="cnt"${c.note ? K.tip({ h: c.label, t: c.note }) : ''}>${K.esc(c.label)} <b>${num(c.n)}</b>${c.of != null ? ` of ${num(c.of)}` : ''}</span>`;
    const name = (ic, n, tip) => `<span class="lwn"${tip ? K.tip(tip) : ''}>${ic}<b>${K.esc(n)}</b></span>`, rule = t => `<span class="lwt">${K.rich(t, { tips: false })}</span>`;
    // one law: its sign, and its name over its rule; at its right the count it keeps, and what the count means. With the lord of the land in the fight: two rows, name and rule in columns
    function lawHtml(l) { const counts = (l.tally || []).map(count).join(''), noted = (l.tally || []).find(c => c.note), tip = { h: l.name, k: `The law of ${l.land}`, t: [l.text].concat(l.twist && !l.lordDown ? [l.twist] : []).filter(Boolean) };
      const lord = l.lord ? `<div class="lw lord">${name(K.kind ? K.kind('lord') : K.icon(l.icon), l.fight ? 'The lord of this land' : `${l.name}, against the lord`, l.fight ? null : tip)}${rule(l.lord)}</div>` : '', two = !!(l.fight && lord);
      return `<div class="lwg ${two ? 'n2' : 'n1'}">${l.fight ? `<div class="lw">${name(K.icon(l.icon), l.name, tip)}${rule(l.fight)}</div>` : ''}${lord}${counts ? `<div class="lwc">${counts}${noted && !two ? `<span class="nt">${K.esc(noted.note)}</span>` : ''}</div>` : ''}</div>`; }
    // the head of the fight: one bar across the screen, like the tray at its foot. At the left the round and the land, in the middle the law; the right end belongs to the buttons
    topHtml = () => { const l = lawInfo(), h = top0(), t = (S.fight && S.fight.terms) || {}, pen = l && t.penance && !t.penanceOnce ? ` pen${Math.min(3, t.penance)}` : '';   // pen: your attack cards carry the Health they cost you (fight-view.css)
      const m = /^<div class="gv-top">([\s\S]*)<span class="t-name">([\s\S]*?)<\/span><span><\/span><\/div>$/.exec(h); let tight = false; try { tight = L.cards.top < 90; } catch (e) { /* no layout yet */ }   // in a low window the enemy's cards stand higher
      return m ? `<div class="gv-top lawtop${pen}${tight ? ' tight' : ''}"><span class="lwl">${m[1]}<span class="t-name">${m[2]}</span></span>${(t => t ? `<div class="gv-law">${t}</div>` : '<span></span>')((l ? lawHtml(l) : '') + termsHtml())}<span></span></div>` : h; };
    // the terms leave out what the law has said
    termLines = () => { const l = lawInfo(), t = S.fight.terms; if (!l || !t) return lines0(); const skip = new Set((l.keys || []).concat(l.boss ? ['noYield'] : [])), out = []; let came = false;
      for (const k of Object.keys(t)) { if (t[k] == null || t[k] === false || skip.has(k)) continue; if (['body', 'max', 'hex', 'fear'].includes(k) && !(t.from && t.from[k])) { if (!came) out.push('The enemy has the Health, Hex, and Fear the enemy had when you last fought.'); came = true; continue; } const s = TERMS[k] && TERMS[k](t[k]); if (s) out.push(t.from && t.from[k] ? s.replace(/\.$/, `: ${t.from[k]}.`) : s); } return out; }; }

  // ---- your side ----
  const usesLitany = () => S.fight.litany > 0 || deckHas(Kd => X.has(Kd, 'litany'));
  // the size of a name on a base w points wide: 14 points, smaller for a long name on a narrow base
  // A name on the base of a figure stands in one line. One too long for that stands in two: the name, and under it what the bearer is.
  const twoLines = (name, w) => (w - 26) / String(name).length < 10.4;
  const nameLines = name => { const i = name.indexOf(', '); return i < 0 ? K.esc(name) : `${K.esc(name.slice(0, i))}<small>${K.esc(name.slice(i + 2))}</small>`; };
  const baseType = (name, w) => +clamp((w - 26) / String(name).length, 9.5, 14).toFixed(1);
  // beside a Health bar: what its owner loses when the round ends now, the part that Hex takes with the sign of Hex, in its colour, and what is healed
  const toLose = (lose, hex, room, gain) => gain ? (lose ? `<span class="ls">${room < 176 ? (hex >= lose ? toLost(lose, hex, 80) : num('−' + lose)) : toLost(lose, hex, 999)}</span>` : '') + `<span class="hl">${room < (lose ? 176 : 74) ? num('+' + gain) : `${num(gain)} to gain`}</span>` : toLost(lose, hex, room);
  const toLost = (lose, hex, room) => { const h = `<span class="hx">${K.icon('hex')}${num(hex)}</span>`; return !lose ? '' : !hex ? (room < 74 ? num('−' + lose) : `${num(lose)} to lose`) : hex >= lose ? (room < 88 ? h : `${h} to lose`) : room < 116 ? (room < 74 ? num('−' + lose) : `${num(lose - hex)} + ${h}`) : `${num(lose - hex)} + ${h} to lose`; };
  const hexRows = (lose, hex) => hex && hex < lose ? [['Hex', `${hex} Health`], ['Everything else', `${lose - hex} Health`]] : null;
  const loseSays = (who, lose, hex, gain) => [lose || !gain ? `${who} would lose ${lose} Health${hex && hex === lose ? ' to Hex' : ''}.` : null, gain ? `${who} would gain ${gain} Health by healing.` : null];
  function meHtml() { const F = S.fight, v = V.me, P = st.P, lose = P && !hidden() ? P.lost : 0, gain = P && !hidden() ? P.meHeal : 0, hexed = Math.min(lose, P && P.meHex || 0), scar = F.pw.scar || X.RULES.woundAt;
    // A painted figure stands on a base that carries the name (and the key to your character); a pixel figure stands free, its name under it.
    // (on a narrow base the key to your character is the figure's mark and its letter alone)
    const based = L.me.painted, wide = !based || String(you.name).length * 12.5 + 26 <= L.me.w - 138, key = !o.onCharacter ? '' : wide ? '<button type="button" class="gv-char" data-do="character">Character<kbd>C</kbd></button>' : `<button type="button" class="gv-char short" data-do="character"${K.tip({ h: 'Your character', t: 'Key: C' })}>${K.icon('man')}<kbd>C</kbd></button>`;
    return `<div class="gv-fig gv-fig-me${based ? ' pt' : ''}${F.done === 'dead' ? ' down' : ''}" style="left:${L.me.x}px;top:${L.me.y}px${based ? `;--fm:${L.me.w < 110 ? 3 : L.me.w < 190 ? 6 : 9}px` : ''}">${K.figure(you.fig, L.me.mul, { of: heroOf(), box: based ? [L.me.w, L.me.h] : null, flip: true, base: based ? `<span class="bn" style="font-size:${baseType(you.name, L.me.w - (key ? (wide ? 138 : 62) : 0))}px">${K.esc(you.name)}</span><i class="sp"></i>${key}` : null })}</div>
      <div class="gv-side gv-me" style="left:${L.meInfo.x}px;top:${L.meInfo.y}px;width:${L.meInfo.w}px"><div class="namerow">${based ? '' : `<div class="t-name">${K.esc(you.name)}</div>${key}`}</div>${K.bar(v.body, v.max, { me: 1, lose, hex: hexed, gain })}
        <div class="barnum"><span class="val"${K.tip({ h: 'Your Health', i: 'body', t: [G('health'), `If you lose ${scar} or more Health in one round, a Wound is added to your deck.`] })}>${K.icon('body')}<span class="bnum">${Math.max(0, v.body)} / ${v.max}</span></span><small class="lose"${K.tip({ h: 'If the round ended now', rows: hexRows(lose, hexed), t: loseSays('You', lose, hexed, gain).filter(Boolean) })}>${toLose(lose, hexed, 999, gain)}</small></div>
        <div class="marks" style="width:${L.meInfo.mw}px;max-height:${L.meInfo.mh}px">${marksHtml('me', v)}</div></div>`; }

  // ---- the middle: what the enemy does this round, and under it what that does to you ----
  // What the enemy's cards do this round beside their damage, card by card, as the round stands. Each card is played out on a copy of the
  // fight with the rules' own effects (Fight.OPS), in the order of the row, so that a condition is asked at the moment the rules ask it.
  // An effect that hangs on a condition that does not hold is kept, marked as not happening.
  function effects() { const F = S.fight, f = F.foe, out = []; if (F.done || hidden() || f.stalled || !X.OPS || !X.clone) return out; let C; try { C = X.clone(S); } catch (e) { return out; } const CF = C.fight; CF.ev = [];
    const numOf = (n, c) => { try { return X.num(C, n, 'foe', c); } catch (e) { return typeof n === 'number' ? n : 0; } }, run = (a, c, e) => { try { X.OPS[e[0]](C, a, c, ...e.slice(1)); } catch (x) { /* an effect the copy cannot play: it is shown as written */ } };
    const leaf = (e, c, cond, evs) => { const op = e[0], n = numOf(e[1], c), ev = t => evs.find(x => x.t === t), got = t => (ev(t) || {}).n, add = (ic, label, cls, more) => out.push(Object.assign({ ic, label, cls, c, uid: c.uid, id: c.id, cond, hollow: !!cond && !cond.holds }, more));
      switch (op) {
        case 'bleed': if (!ev('immune')) add('bleed', `+${got('bleed') || n} Bleed`, 'bad', { word: 'bleed' }); break;
        case 'hex': add('hex', `+${got('hex') || n} Hex`, 'bad', { word: 'hex' }); break;
        case 'weak': if (!ev('immune')) add('weak', 'Weakened', 'bad', { word: 'weakened' }); break;
        case 'burden': { const B = X.CARDS[e[1]]; add(e[1] === 'wound' || e[1] === 'deepwound' ? 'wound' : 'burden', `+1 ${B ? B.name : 'Burden'}`, 'bad', { note: B ? `**${B.name}** is added to your ${e[2] ? 'deck for the rest of the run' : 'discard pile for this fight'}.` : null }); break; }
        case 'coin': { const x = got('coin') == null ? n : got('coin'), was = x < 0 && !(cond && !cond.holds) && out.find(q => q.uid === c.uid && q.took && !q.hollow);   // one sign for all a card takes, and never more than you have
          if (was) { was.took += x; was.label = `−${-was.took} coin`; } else if (x < 0) add('coin', `−${-x} coin`, 'bad', { took: x }); else if (x > 0) add('coin', `+${x} coin`, 'good'); break; }
        case 'effortNext': if (e[1] < 0) add('effort', `−${-e[1]} Effort next round`, 'bad', { word: 'winded' }); break;
        case 'drawNext': if (e[1] < 0) add('card', `−${plural(-e[1], 'card')} next round`, 'bad', { note: `Next round you draw ${plural(-e[1], 'card')} fewer.` }); break;
        case 'nerve': if (e[1] < 0) add('nerve', `−${-e[1]} Nerve`, 'bad', { word: 'nerve' }); break;
        case 'toll': add('nerve', `−${e[1]} Nerve on your first attack`, 'bad', { word: 'nerve', note: 'For your first attack of the next round.' }); break;
        case 'calm': if (S.fight.foe.fear > 0) add('fear', `−${e[1] == null ? S.fight.foe.fear : Math.min(S.fight.foe.fear, n)} Fear`, 'foe', { word: 'fear' }); break;
        case 'doom': add('skull', `${e[2]} Doom in ${plural(e[1], 'round')}`, 'bad', { word: 'doom' }); break;
        case 'breakGuard': add('guard', e[1] == null ? 'Your Guard is broken' : `−${e[1]} Guard`, 'bad', { note: e[1] == null ? 'You lose all the Guard you have.' : `You lose ${e[1]} of the Guard you have.` }); break;
        case 'guard': if (n > 0 && cond && !cond.holds) add('guard', `+${n} Guard`, 'foe'); break;   // Guard the enemy has gained stands on the enemy's Guard token, and is not said twice
        case 'guardNext': if (n > 0) add('guard', `+${n} Guard next round`, 'foe'); break;
        case 'heal': if ((got('heal') || n) > 0) add('body', `+${got('heal') || n} Health`, 'foe'); break;
        case 'bonus': if (e[1] > 0) add('fight', `+${e[1]} damage`, 'foe', { note: 'Each of the enemy’s attacks deals that much more, for the rest of the fight.' }); break;
        case 'rage': if (e[1] > 0) add('nerve', `+${e[1]} Rage`, 'foe', { word: 'rage', note: 'The enemy counts how often it has played such cards in this fight. Some of its cards are stronger for each one.' }); break;
        case 'pace': if (e[1] > 0) add('card', `+${plural(e[1], 'card')} a round`, 'foe'); break; } };
    const walk = (fx, c, cond, live) => { for (const e of fx || []) { if (!Array.isArray(e)) continue;
        if (e[0] === 'if') { let ok = false; try { ok = !!X.test(C, e[1], 'foe'); } catch (x) { /* a condition the copy cannot ask: shown as not holding */ } walk(e[2], c, { q: e[1], holds: live && ok }, live && ok); walk(e[3], c, { q: e[1], holds: live && !ok, not: true }, live && !ok); }
        else if (e[0] === 'chance') { walk(e[2], c, { chance: e[1], holds: false }, false); walk(e[3], c, { chance: 1 - e[1], holds: false }, false); }
        else { const n0 = CF.ev.length, h = X.foeFx(C, c, e), was = out.length; if (live && e[0] !== 'guard' && !CF.done && X.OPS[e[0]]) run('foe', c, h); leaf(h, c, cond, CF.ev.slice(n0)); if (h !== e) for (const x of out.slice(was)) x.note = [x.note, `**Broken: half.** The card gives ${Math.abs(numOf(Array.isArray(e[X.DULL[e[0]]]) || typeof e[X.DULL[e[0]]] === 'number' ? e[X.DULL[e[0]]] : 0, c))} to a steady enemy.`].filter(Boolean).join(' '); } } };
    if (X.fieldDeeds) { try { X.fieldDeeds(C); } catch (e) { /* the copy cannot play them: the effects are shown without them */ } CF.ev = []; }   // as the rules do before all else: what your Rite and your Ally do each round
    for (const c of CF.hand.slice()) for (const e of X.def(c).unplayed || []) if (X.OPS[e[0]] && !CF.done) run('me', c, e);   // as the rules do first: what your unplayed cards do
    if (X.stand) { try { X.stand(C); } catch (e) { /* the copy cannot take the Stance: the effects are shown without it */ } }
    for (const c of CF.foe.shown) if (!c.gone) walk(X.def(c).fx, c, null, true); return out; }
  // What has grown on the enemy's side in the round in which it grows (foe.grew, play/game/fight.js): plates at the enemy's end, before those of its cards.
  function grownPlates() { const f = S.fight.foe, g = f.grew; if (!g || g.round !== S.fight.round || hidden()) return []; const p = (label, t) => ({ ic: 'card', cls: 'foe', label, tip: { h: label, i: 'card', foe: true, k: `Round ${S.fight.round} of the fight`, t } }), out = [];
    if (g.pace) out.push(p('+1 card a round', ['From this round on, the enemy plays 1 more card each round, for the rest of the fight.']));
    if (g.cards) out.push(p('Stronger cards', ['The enemy has played each of its rounds, and begins again. From now on some of its rounds hold a stronger card, or 1 card more.']));
    if (g.late) out.push(p('Other cards', ['The fight has lasted long. From this round on, the enemy plays other cards than before.'])); return out; }
  // the condition an effect hangs on, in the words of its card
  function condOf(c) { let t = ''; try { t = X.text(c, S, 'foe') || ''; } catch (e) { t = X.def(c).text || ''; } t = t.replace(/\*\*/g, '').replace(/\[(\d+)[+-]?\]/g, '$1').replace(/\{[a-z]*(\d+)\}/g, '$1');
    const ss = (t.match(/[^.]+\./g) || []).map(s => s.trim()).filter(s => /^(If|Unless|When|While)\b/.test(s) || / (if|unless) /.test(s)); if (ss.length === 1) { const m = /^If (.+?), /.exec(ss[0]); return m ? `Only if ${m[1]}.` : `The card says: “${ss[0]}”`; }
    return ss.length ? `The card says: “${ss.join(' ')}”` : 'Only when the condition on the card holds.'; }
  const fxTip = x => { const t = []; if (x.cond) { if (x.cond.chance != null) t.push(`By chance: about ${Math.round(x.cond.chance * 100)} in 100.`); else { t.push(condOf(x.c)); t.push(x.hollow ? 'As the round stands, this does not happen.' : 'As the round stands, this happens.'); } } if (x.note) t.push(x.note);
    return { h: x.cls === 'foe' ? `The enemy: ${x.label}` : x.label, i: x.ic, k: `From ${X.def(x.c).name}`, t, words: x.word ? [x.word] : null, foe: true }; };
  const chipHtml = x => `<span class="fxc ${x.cls}${x.hollow ? ' hollow' : ''}"${x.uid != null ? ` data-fxuid="${x.uid}"` : ''}${K.tip(x.tip || fxTip(x))}>${K.icon(x.ic)}<span>${K.esc(x.label).replace(/[−+]?\d+/g, m => `</i><b>${m}</b><i>`).replace(/^/, '<i>').replace(/$/, '</i>').replace(/<i><\/i>/g, '')}</span></span>`;
  // ---- Stance, Falters, Stays (play/game/EFFECTS.md) ----
  // The Stance as the round stands (Fight.stance): the last card you played, and what its Stance effect does if you end the round now. It is said
  // in three places. A plate beside the sum of the round names the card and the effect, in the orange of a condition that holds while ending the
  // round now would make the effect happen. The Guard it will add stands in that orange beside your Guard. The last card of the list of what you
  // played is marked. Nothing of this is shown to a deck without a Stance card.
  const nameOf = c => X.def(c).name.replace(/\+$/, '');
  function stanceNow() { const F = S.fight; if (!F || F.done || !F.turn || !X.stance) return null; let s = null; try { s = X.stance(S); } catch (e) { s = null; } if (!s || !s.last) return null;
    return s.cards.length || F.pw.stance2 || S.me.deck.some(c => X.def(c).stance) ? s : null; }
  const stanceBits = s => { const b = []; if (s.guard > 0) b.push(`+${s.guard} Guard`); if (s.cut > 0) b.push(`the enemy deals ${s.cut} less`); if (s.cut < 0) b.push(`the enemy deals ${-s.cut} more`); if (s.off) b.push('the enemy’s first attack deals 0'); if (s.back) b.push('the enemy’s first attack hits the enemy');
    if (s.lose > 0) b.push(`the enemy loses ${s.lose} Health`); if (s.weak) b.push('the enemy is Weakened'); if (s.once > 0) b.push(`your first attack next round +${s.once}`); if (s.guardNext > 0) b.push(`${s.guardNext} Guard next round`); if (s.effort > 0) b.push(`+${s.effort} Effort next round`); if (s.draw > 0) b.push(`+${plural(s.draw, 'card')} next round`); return b; };
  // the Stance sentence of a card in the card's own words, with its numbers as they stand
  const stanceSay = c => { let t = ''; try { t = X.text(c, S) || ''; } catch (e) { t = X.def(c).text || ''; } const m = /Stance:\s*([^.]*\.)/.exec(t.replace(/\*\*/g, '').replace(/\[(\d+)[+-]?\]/g, '$1').replace(/\{[a-z]*(\d+)\}/g, '$1')); return m ? m[1] : ''; };
  const stanceGood = s => !!s && s.cards.length > 0 && stanceBits(s).length > 0 && !(s.cut < 0);   // ending the round now makes a Stance effect happen, and it is one you want
  function stanceChip() { const s = stanceNow(); if (!s) return null; const last = nameOf(s.last);
    if (!s.cards.length) return { ic: 's-loft', label: `No Stance: ${last} is last`, cls: 'good stance', hollow: true, tip: { h: 'No Stance effect', i: 's-loft', k: `Your last card: ${last}`, t: [`${last} is the last card you played this round, and ${last} has no Stance effect. If you end the round now, no Stance effect happens.`, G('stance')] } };
    const bits = stanceBits(s), of = s.cards.map(nameOf).join(' and '), bad = s.cut < 0;
    return { ic: 's-loft', label: bits.length ? `Stance of ${of}: ${bits.join(', ')}` : `Stance of ${of}: nothing as the round stands`, cls: (bad ? 'bad' : 'good') + ' stance' + (stanceGood(s) ? ' lit' : ''), hollow: !bits.length,
      tip: { h: `Stance of ${of}`, i: 's-loft', k: s.cards.length > 1 ? 'The last cards you played' : 'The last card you played', t: s.cards.map(c => `**${nameOf(c)}**: ${stanceSay(c)}`).concat([bits.length ? 'If you end the round now, this happens before the enemy’s cards take effect.' : 'As the round stands, the condition does not hold, and nothing happens.', 'If you play another card, that card is your last card instead.', G('stance')]) } }; }
  const stanceGuard = () => { const s = stanceNow(); return s && s.guard > 0 ? s.guard : 0; }, stancePlus = () => { const n = stanceGuard(); return n ? `<i class="stp">+${n}</i>` : ''; };
  function stanceGuardTip(T) { const s = stanceNow(), n = stanceGuard(); if (!n) return T; const g = Math.max(0, S.fight.me.guard);
    return Object.assign({}, T, { rows: (T.rows || []).concat([[`Stance of ${s.cards.map(nameOf).join(' and ')}, when you end the round`, K.signed(n)]]), sum: ['Your Guard when the enemy’s cards take effect', String(g + n)], t: [G('guard')] }); }
  // the last card you played (the last 2 under Grimbald’s Two Guards), marked in the list of what you played: `back` counts from the end of the list
  const lastMark = (c, back) => { const s = stanceNow(); if (!s || back >= Math.max(1, S.fight.pw.stance2 || 1)) return null; return { cls: 'last' + (X.def(c).stance && stanceGood(s) ? ' lit' : '') }; };
  const lastCard = (c, back) => { const m = lastMark(c, back); return m ? { cls: m.cls.includes('lit') ? 'lit' : '', tag: [{ html: back ? 'Last but one' : 'Your last card', cls: m.cls.includes('lit') ? '' : 'grey' }] } : {}; };
  // Falters, in numbers, for the tag on the enemy's card: how much Health the attack asks for, how much the enemy has lost this round, and what the half comes to.
  // A bar across the head of an enemy's card, between the two corner marks: n of max is filled, and `more` beside it is what a card under the pointer would add or take
  function headBar(n, max, more, words, tip) { const pc = x => Math.max(0, Math.min(100, 100 * x / Math.max(1, max)));
    return `<span class="hbar"${K.tip(tip)}><i style="width:${pc(n)}%"></i>${more > 0 ? `<b class="off" style="left:${pc(n)}%;width:${pc(n + more) - pc(n)}%"></b>` : ''}<span class="n">${words}</span></span>`; }
  function falterTag(c, Kd, more) { const lost = Math.max(0, V.foe.lostNow || 0), on = lost >= Kd.falter; let full = 0, half = 0; try { const p = X.parts(c, S, 'foe').find(x => x.k === 'a'), fp = p && p.parts.find(x => x.from === 'falter'); full = p ? p.value - (fp ? fp.n : 0) : 0; half = Math.floor(full / 2); } catch (e) { full = half = 0; }
    const tip = { h: `Falters ${Kd.falter}`, i: 'fight', k: on ? 'Faltered: deals half' : `${lost} of ${Kd.falter} Health taken this round`, t: [on ? `The enemy has lost ${lost} Health this round. This attack deals half: ${half} instead of ${full}.` : `The enemy has lost ${lost} Health this round. ${Kd.falter - lost} more, and this attack deals half: ${half} instead of ${full}.`, G('falters')] };
    const then = lost + (more || 0); return headBar(Math.min(lost, Kd.falter), Kd.falter, more || 0, on ? '<small>Faltered: half</small>' : `<small>Falters</small><span>${more ? num(Math.min(then, Kd.falter)) : lost} / ${Kd.falter}</span>`, tip); }
  // The attacks the enemy shows and never gets to: the enemy falls at the end of the round, or gets away by a card of its own, before it comes to them. The screen says so twice, on the
  // card and beside the numbers, for otherwise a card that deals 11 stands above "the enemy deals 0" and nothing tells you why.
  const unlanded = () => { const P = st.P, f = S.fight.foe; if (!P || !(P.end === 'broke' || P.end === 'slain') || f.stalled || hidden()) return []; const hit = new Set((P.hits || []).map(h => h.uid)); return f.shown.filter(c => !c.gone && !hit.has(c.uid) && X.strikes(S, c)); };
  function whyUnlanded(l) { const P = st.P, f = S.fight.foe, own = f.shown.filter(c => !c.gone && (X.def(c).fx || []).some(e => e[0] === 'pay')), n = Math.max(0, P.foeLoses || 0), ends = P.end === 'slain' ? 'is slain' : 'gets away', it = l.length === 1 ? (P.incoming ? `${X.def(l[0]).name} lands` : 'its attack lands') : 'its attacks land';
    return n && own.length === 1 ? `${X.def(own[0]).name} costs the enemy ${n} Health first. The enemy ${ends} before ${it}.` : n ? `The enemy loses ${n} Health first, and ${ends} before ${it}.` : `The enemy ${ends} before ${it}.`; }
  // The exchange of the round. Tokens of one build (a symbol, the number, its name under it): your Guard on your side, what the
  // enemy deals on the enemy's side, and between them the answer, what you lose, with the stronger rule. Past a thin rule, at the enemy's
  // end, stands the enemy's Guard: Guard is shown here and nowhere else. The two Guards stay in sight while the enemy's turn plays. The marks on either side point
  // at the answer. What Guard does not block (Hex, Doom, a blow that goes past it) is a token of its own beside what the enemy deals.
  // What else the enemy's cards do this round stands as plates at the end it lands on: at your end what falls on you, at the enemy's end
  // what the enemy gains (hollow while its condition does not hold). Every number opens what it is made of. What a token says already (that you lose nothing, that the enemy does not attack, the Guard
  // the enemy has gained) is not said again, and each plate is a sign, a number, and a word: on whose side it stands says whom it meets, and the rest opens under the pointer.
  function sumHtml() { const F = S.fight, P = F.done ? null : st.P, hid = hidden(), g = Math.max(0, V.me.guard), mine = [], theirs = [], chips = [], miss = unlanded(), why = miss.length ? whyUnlanded(miss) : '';
    const note = (ic, cls, label, tip) => chipHtml({ ic, cls, label, tip: { h: label, i: ic, t: tip } }),   // what the round comes to is a plate like every other, at the end it is about
       to = '<i class="to fade"></i>';
    const tok = (cls, ic, n, cap, tip) => `<span class="tk ${cls}"${K.tip(tip)}><b>${K.icon(ic)}<span class="n">${n}</span></b><small>${cap}</small></span>`; let a = tok('atk fade quiet', 'fight', '–', 'the enemy deals', null), r = tok('res fade quiet', 'body', '–', 'you lose', null), more = '', extra = 0; const room3 = L.sum.r - L.zone.l >= 636;
    if (P && hid) { a = tok('atk fade', 'fight', '?', 'the enemy deals', { h: 'The enemy deals', i: 'fight', t: 'You do not see the enemy’s cards until the enemy plays them.' }); r = tok('res fade quiet', 'body', '?', 'you lose', null); }
    else if (P) { const late = X.wfOwed && X.wfOwed(S), blows = (P.hits || []).reduce((s, h) => s + h.health, 0), past = late ? late.me : blows /* WOLFSKIN B: where a blow is taken a round later, this round takes what was owed */, rest = P.lost - past, scar = F.pw.scar || X.RULES.woundAt;
      a = tok('atk fade' + (P.incoming ? '' : ' quiet'), 'fight', P.incoming, 'the enemy deals', attackTip()); r = tok('res fade ' + (P.lost ? 'bad' : 'fine'), 'body', P.lost, 'you lose', lossTip());
      // what Guard does not block is a token of its own, between what you lose and what the enemy deals
      // and Hex always has its own, in its purple, so that you see at a glance how much of your loss is Hex and how much is attacks. Two at most: what else there is stands together in the second
      if (rest > 0) { const C = causes(P), H = C.filter(c => c[0] === 'hex'), O = C.filter(c => c[0] !== 'hex'), two = H.length && O.length && room3;
        const one = l => l.length === 1 ? tok('oth fade' + (l[0][0] === 'hex' ? ' hxt' : ''), l[0][0], Math.min(rest, l[0][1]), l[0][2], lossTip()) + to : tok('oth fade', 'body', l.length ? Math.min(rest, l.reduce((n, c) => n + c[1], 0)) : rest, 'not blocked', lossTip()) + to;
        more = two ? one(H) + one(O) : one(C); extra = two ? 2 : 1; }
      if (late) { if (late.me) { more = tok('oth fade', 'hourglass', late.me, `from round ${F.round - 1}`, lossTip()) + to + more; extra++; } if (blows && !P.end) mine.push(note('hourglass', 'bad', `${blows} Health in round ${F.round + 1}`, `What these attacks take from your Health is taken when round ${F.round + 1} ends.`)); }   // WOLFSKIN B
      chips.push(...grownPlates(), ...effects());
      if (P.end === 'dead') mine.push(note('skull', 'bad', 'This round would kill you', 'If you end the round now, you lose your last Health and the run is over.'));
      else if (P.lost) { if (P.wound) chips.push({ ic: 'wound', label: '+1 Wound', cls: 'bad', tip: { h: '+1 Wound', i: 'wound', k: 'From the Health you lose this round', t: [`You lose ${scar} or more Health in this round. A Wound is added to your deck.`], words: ['wound'] } }); if (rest < 0) mine.push(note('body', 'good', 'Your loss is limited', 'A limit holds what you lose this round. Point at the number to see it.')); }
      const ends = P.end === 'slain' ? 'is slain' : 'gets away';
      if (P.end === 'slain' || P.end === 'broke') theirs.push(note('tick', 'good', why ? `The enemy ${ends} first` : `The enemy ${ends}`, [why || (P.end === 'slain' ? 'The enemy is slain when the round ends.' : 'By a card of its own, the enemy gets away when the round ends.')])); }
    if (chips.length > 1) { const by = new Map(), rx = /^(\D*)(\d+)(.*)$/; for (const c of chips.splice(0)) { const m = rx.exec(c.label || ''), k = m && [m[1], m[3], c.cls, c.ic].join('|'), o = k && by.get(k); if (!o) { const d = Object.assign({}, c); if (k) by.set(k, d); chips.push(d); continue; } const n = +rx.exec(o.label)[2] + +m[2], T = o.tip || fxTip(o), U = c.tip || fxTip(c), of = t => /^From /.test(t.k || '') ? t.k.slice(5).split(' and ') : []; o.label = m[1] + n + m[3]; o.tip = Object.assign({}, T, { h: o.cls === 'foe' && /^The enemy: /.test(T.h || '') ? `The enemy: ${o.label}` : o.label, k: of(T).length && of(U).length ? `From ${[...new Set([...of(T), ...of(U)])].join(' and ')}` : T.k, t: [...new Set([].concat(T.t || [], U.t || []))] }); } }   // what several cards of the enemy do alike is added up in one plate, which names them all
    { const sc = stanceChip(); if (sc) chips.unshift(sc); }   // the Stance stands first among the plates on your side
    const grd = tok('grd' + (g || stanceGuard() ? '' : ' quiet'), 'guard', g + stancePlus(), 'your Guard', stanceGuardTip(guardTip('me'))), cm = chips.filter(x => x.cls !== 'foe').map(chipHtml).join('') + mine.join(''), cf = chips.filter(x => x.cls === 'foe').map(chipHtml).join('') + theirs.join('');
    const fg = Math.max(0, V.foe.guard), fgrd = tok('fgrd' + (fg ? ' up' : ' quiet'), 'guard', fg, 'enemy Guard', guardTip('foe'));   // lit in blue while it stands: your attacks meet it first
    // The row is centred on what you lose: that token stands on the middle of the screen, your Guard to its left, what the enemy deals to its
    // right. The enemy's Guard stands right under what you lose, so the two numbers a round turns on are read in one glance. (A token is 112
    // wide, a mark between two tokens 19; only where the right end has no room does the row move left, and the enemy's Guard moves with it.)
    // The plates stand in one place whatever the window: in the row under the tokens, what falls on you to the left of the enemy's Guard, what the enemy gains to its right. Nothing else ever stands there.
    const tw = 374 + 131 * extra, zl = L.zone.l, zr = L.sum.r, x = Math.round(clamp(L.XC - 56 - 131, zl, Math.max(zl, zr - tw))), uy = L.tight ? 72 : 80, fx = x + 131, fy = (L.tight ? 62 : 70) + 8, ur = L.sum.ur, half = Math.min(L.XC - zl, ur - L.XC), wide = 2 * half >= 560, ux0 = wide ? L.XC - half : zl, ux1 = wide ? L.XC + half : ur;
    const ends = (cm ? `<div class="fxs fade l" style="left:${ux0}px;width:${Math.max(60, fx - 10 - ux0)}px;top:${uy}px">${cm}</div>` : '') + (cf ? `<div class="fxs fade r" style="left:${fx + 122}px;width:${Math.max(60, ux1 - fx - 122)}px;top:${uy}px">${cf}</div>` : '');
    return `<div class="gv-sum${L.tight ? ' tight' : ''}" style="top:${L.sum.y}px"><div class="terms" style="left:${x}px;width:${tw}px">${grd}<i class="to r fade"></i>${r}${to}${more}${a}</div>${fgrd.replace('<span class="tk fgrd', `<span style="left:${fx}px;top:${fy}px" class="tk fgrd`)}${ends}</div>`; }
  // The Effort you have left: a row of diamonds on the upper rule of the hand, in the middle, gold while they are left, hollow when spent. The
  // word stands small beside them and no count (the count is said when the pointer is on the row); only beyond twelve points, which the
  // row does not hold, the number stands too. Beside it, where a rule limits the cards of a round: how many you have played of how many
  // you may. A card of the hand that rises under the row lifts the row above itself.
  function effortHtml() { const F = S.fight, R = X.RULES, t = F.terms || {}, n = V.me.effort; if (st.peak.round !== V.round) st.peak = { round: V.round, n: F.turn && (F.turn.played || F.turn.nerve) ? Math.max(n, R.effort) : n }; st.peak.n = Math.max(st.peak.n, n); const of = st.peak.n, show = clamp(of, 1, 12);
    const tip = { h: 'Effort', i: 'effort', k: `${n} left of ${of} this round`, t: [G('effort'), of > R.effort ? `The usual is ${R.effort}. This round you have ${of - R.effort} more.` : of < R.effort ? `The usual is ${R.effort}. This round you began with ${R.effort - of} less.` : null] };
    const limit = t.maxPlays != null && !F.done, big = show <= 8; let plays = ''; if (limit) { const k = Math.min(F.turn.played, t.maxPlays), full = k >= t.maxPlays, by = setBy('maxPlays');
      plays = `<span class="plays${full ? ' full' : ''}"><span class="t-label"${K.tip({ h: by.name || 'A rule of this fight', i: 'law', k: by.name ? by.what[0].toUpperCase() + by.what.slice(1) : null, t: [`You play no more than ${plural(t.maxPlays, 'card')} each round.`, full ? 'You have played that many this round.' : `You have played ${k} this round.`] })}>Cards this round</span><b>${num(k)} of ${num(t.maxPlays)}</b></span>`; }
    return `<div class="gv-effort${n ? '' : ' none'}${st.lift ? ' up' : ''}" style="left:${L.effort.cx}px;top:${L.effort.y}px;--lift:${st.lift || 0}px"><span class="gems"${K.tip(tip)}><span class="t-label">Effort</span>${K.gems(Math.min(n, show), show, { cls: big ? '' : 'mid' })}</span>${of > show ? `<b class="num"${K.tip(tip)}>${n}</b>` : ''}${plays}</div>`; }
  // your piles, beside the hand on the left; under them, what you have played this round
  function pilesHtml() { const pile = (cls, what, name, n, x) => `<button type="button" class="gv-pile ${cls}" data-do="${what}" style="left:${x}px;top:${L.piles.y}px">${K.back({ scale: .4, n })}<span class="t-label">${name}<b>${n}</b></span></button>`;
    return `<div class="gv-deckn t-label" style="left:${L.piles.x}px;top:${L.piles.y - 27}px">${K.icon('pile')} Your deck · ${num(S.me.deck.length)}</div>` + pile('gv-draw', 'draw', 'Draw pile', V.draw, L.piles.x) + pile('gv-disc', 'discard', 'Discard pile', V.discard, L.piles.x + 102); }
  function playedHtml() { if (!st.played.length || L.lay === 'c') return ''; const rows = clamp(Math.floor((L.foot - 245) / 31), 1, 3), list = st.played.length > rows ? st.played.slice(st.played.length - (rows - 1)) : st.played, more = st.played.length - list.length;
    return `<div class="gv-played" style="left:${L.piles.x - 6}px;top:${L.piles.y + 183}px"><div class="t-label">You played this round</div><div class="played">${more ? `<span class="mini unknown"${K.tip({ h: 'You played this round', t: st.played.map(c => X.def(c).name).join(', ') + '.' })}>${list.length ? `${more} more before` : plural(more, 'card')}</span>` : ''}${list.map((c, i) => K.mini(c, S, lastMark(c, list.length - 1 - i))).join('')}</div></div>`; }

  // ---- the enemy's side ----
  // the words under the mark on the enemy's Health bar
  const wavering = (v, mark) => !!mark && v.body > 0 && v.body <= mark;
  const breakLab = (v, mark, mini) => wavering(v, mark) ? '<span class="wav">Broken</span>' : `${mini ? 'Breaks' : 'Breaks at'} <span class="bat">${mark}</span>`;
  // the three ends of a fight against an enemy that can break, and what each of them brings: rows for a hover
  const endRows = s => s ? [['Slain', [s.coin ? `${s.coin} coin` : 'No coin', s.trophy && s.trophy.shown && s.trophy.leaves ? 'and a trophy' : ''].filter(Boolean).join(' ')], ['Gets away', s.half ? `${s.half} coin` : 'No coin'], ['Let go by you', s.spare ? plainOf(s.spare.short) : 'Nothing']] : null;
  const plainOf = t => String(t).replace(/\*\*/g, '').replace(/\[([^\]]*?)!?\]/g, '$1');
  function breakTip(mark, v) { const f = S.fight.foe, s = stakes(), Q = v.flight, t = [];
    if (Q) t.push(Q.stand ? 'The enemy is broken and makes a last stand. It never gets away, and nothing it does is halved, but its cards give no Guard.' : 'The enemy is broken. It does everything by half, and it tries to get away.', `Healed above ${mark} Health the enemy is steady again.`);
    else t.push(`The enemy breaks as soon as the enemy’s Health is at ${mark} or below, also in the middle of your round. The fight goes on.`, 'A broken enemy does everything by half, rounded up, and from the next round on it may get away. Some enemies make a last stand instead.');
    if (mark !== f.breakAt) t.push(`The enemy’s own breaking point is ${f.breakAt}.${v.fear ? ` The ${v.fear} Fear on the enemy raises it, up to 60% of the Health the enemy started with.` : ''}`);
    return { h: 'Breaking point', i: 'flag', k: Q ? 'The enemy is broken' : `The enemy breaks at ${mark} Health`, rows: endRows(s), t }; }
  // a band: how many of its members stand, and at what Health the next one falls
  const there = () => S && S.g && !S.map ? 'in this stretch' : 'in this land';   // where the enemy's strength comes from: a land of the map, or a stretch of The Gauntlet
  function bandOf(v) { const f = S.fight.foe; if (!f.band) return null; const D = X.FOES[f.id] || {}, total = Math.max(D.band || 0, Math.ceil(f.max / f.band)), up = Math.ceil(Math.max(0, v.body) / f.band); return { total, up, next: (up - 1) * f.band, share: f.band }; }
  function bandHtml(v) { const B = bandOf(v); if (!B || !L.band) return '';
    return `<div class="gv-band" style="left:${L.band.x}px;top:${L.band.y}px;width:${L.band.w}px"><div class="men${B.total > 6 ? ' many' : ''}"${K.tip({ h: 'A band', i: 'man', k: `${B.up} of ${B.total} standing`, t: [G('band'), `Each member is ${B.share} Health of the bar.`, B.up > 1 ? `The next member falls when the enemy’s Health is at ${B.next} or below.` : 'One member is left standing.'] })}>${Array.from({ length: B.total }, (_, i) => K.icon('man', i < B.up ? '' : 'o')).join('')}</div><div class="cnt"><b class="nm">${B.up}</b> of ${num(B.total)} standing</div><div class="nxt">${B.up > 1 ? `The next falls at <b>${B.next}</b> Health` : B.up === 1 ? 'The last one standing' : 'None standing'}</div></div>`; }
  function foeHtml() { const F = S.fight, f = F.foe, v = V.foe, D = X.FOES[f.id] || {}, P = st.P, known = P && !hidden(), A = known ? X.ahead(S, P) : null, hexed = A ? A.hex : P && v.hex ? Math.min(v.body, v.hex * (F.pw.hexTwice ? 2 : 1)) : 0 /* Hex you put there yourself: known also where the enemy's cards are not */, lose = A ? A.loses : hexed, gain = A ? A.gains : 0, mark = breakAt(v), canYield = !!D.yields && !F.pw.noYield && !(F.terms && F.terms.noYield), B = bandOf(v);
    const how = F.done === 'slain' ? ' down' : F.done === 'broke' || F.done === 'left' ? ' fled' : '';
    const tipn = { h: f.called || f.name, k: f.lvl ? `Strength ${f.lvl} ${there()}` : null, t: [D.line, S.met && S.met[f.id] ? D.habit : null, f.hitMod && !scripted() ? hitModSays() : null].filter(Boolean), foot: canYield ? `If you yield: ${D.yields}` : 'You cannot yield to this enemy.' };
    const right = 34 + 11 * `${v.max}`.length * 2, room = L.foeInfo.w - (mark ? L.foeInfo.w * mark / Math.max(1, v.max) + (wavering(v, mark) ? 76 : 96) : 0) - right, mini = mark && room < (lose && gain ? 64 : lose || gain ? 32 : 0);   // where the bar is short, fewer words
    const tipb = { h: 'The enemy’s Health', i: 'body', t: [`${f.name} ${is()} slain at 0 Health.`, mark ? `The enemy breaks at ${mark} Health.` : 'This enemy does not break.'] };
    const based = L.foe.painted, full = f.called || f.name, two = based && twoLines(full, L.foe.w), nm = `<span data-do="foedeck"${K.tip(tipn)}>${two ? nameLines(full) : K.esc(full)}</span>`;
    return `<div class="gv-fig gv-fig-foe${based ? ' pt' : ''}${how}" style="left:${L.foe.x}px;top:${L.foe.y}px${based ? `;--fm:${L.foe.w < 110 ? 3 : L.foe.w < 190 ? 6 : 9}px` : ''}">${K.figure(D.fig, L.foe.mul, { of: foeArt(f) /* WOLFSKIN B */, box: based ? [L.foe.w, L.foe.h] : null, cls: 'foe', base: based ? `<span class="bn${two ? ' two' : ''}" style="font-size:${two ? 11 : baseType(full, L.foe.w)}px">${nm}</span>` : null })}</div>
      <div class="gv-side gv-foe" style="left:${L.foeInfo.x}px;top:${L.foeInfo.y}px;width:${L.foeInfo.w}px"><div class="namerow">${based ? '' : `<div class="t-name">${nm}</div>`}</div>${K.bar(v.body, v.max, { lose, hex: hexed, gain, mark, label: mark ? breakLab(v, mark, mini) : null, labelTip: mark ? breakTip(mark, v) : null, ticks: B ? Array.from({ length: B.total - 1 }, (_, i) => (i + 1) * B.share) : null })}
        <div class="barnum"><small class="lose"${K.tip({ h: 'If the round ended now', rows: hexRows(lose, hexed), t: [...loseSays('The enemy', lose, hexed, gain), A && A.dead ? 'This comes after the enemy’s attacks, and those would kill you first.' : null] })}>${toLose(lose, hexed, room, gain)}</small><span class="val"${K.tip(tipb)}>${K.icon('body')}<span class="bnum">${Math.max(0, v.body)} / ${v.max}</span></span></div>
        <div class="marks" style="width:${L.foeInfo.mw}px;max-height:${L.foeInfo.mh}px">${marksHtml('foe', v)}</div></div>${bandHtml(v)}`; }
  // what the enemy's own data adds to each of its attacks, or takes off, and why
  const scripted = () => !!(X.planOf && X.planOf(S.fight.foe.id));   // it plays rounds written for it, and draws from no deck
  const paidPace = () => { if (scripted()) return false; const f = S.fight.foe, D = X.FOES[f.id] || {}; return f.hitMod < 0 && !!D.paceAt && (f.lvl || 0) >= D.paceAt; };
  const hitModSays = () => { const m = S.fight.foe.hitMod || 0, n = Math.abs(m), w = `each of the enemy’s attacks deals ${n} ${m < 0 ? 'less' : 'more'} damage`; return paidPace() ? `At this strength the enemy plays 1 card more each round, and for that ${w}.` : `This enemy strikes ${m < 0 ? 'more lightly' : 'harder'} than others: ${w}.`; };
  // An enemy may have cards at hand: each round the enemy plays one of them by choice and draws the others from its deck (Fight.mind).
  // What you know of them: the cards you have seen chosen, and the rule the enemy chooses by once you know every card the rule names.
  // None of this stands on the fight screen itself: it is on the sheet of the enemy's cards.
  function mindOf() { const f = S.fight.foe, M = X.mind ? X.mind(f.id) : null; if (!M) return null; const known = X.atHand(S), unseen = M.hand.filter((id, i) => !known[i]).map(id => X.CARDS[id].name), lines = []; let more = 0;
    M.lines.forEach((l, i) => { if (!i || !unseen.some(n => l.includes(n))) lines.push(l); else more++; });
    if (more) lines.splice(1, 0, 'You do not yet know how the enemy chooses. You learn this once you have seen every card the choice depends on.'); return { M, known, lines, more, now: (f.shown.find(c => c.chosen) || {}).id || null }; }
  // the plate on an enemy's card says what becomes of the card this round, never where the card came from: every card in the row is played
  function foeTags(c, Kd) { const f = S.fight.foe, t = (word, spec) => `<span${K.tip(spec)}>${word}</span>`, p = []; let cls = '';
    if (f.stalled) return [{ html: t('Stalled', 'stalled'), cls: 'grey' }];
    if (c.gone) return [{ html: st.spoiled[c.uid] ? t(Kd.until ? 'Stopped' : 'Spoiled', Kd.until ? 'foe:stays' : 'foe:spoil') : c.late ? 'Played next round' : 'Not played this round', cls: 'grey' }];
    { const l = unlanded(); if (l.includes(c)) { p.push(t('Does not land', { h: 'Does not land', i: 'tick', t: whyUnlanded(l) })); cls = 'fal'; } }
    if (Kd.until) p.push(t('Stays', 'foe:stays')); else if (X.windsUp(Kd)) p.push(t('Wind-up', 'foe:wind-up'));
    if (Kd.counter) { p.push(t(`Counter ${X.dulled(S) ? X.halfUp(Kd.counter) : Kd.counter}`, 'foe:counter')); if (!Kd.wind) cls = 'red'; }
    return (Kd.falter ? [{ html: falterTag(c, Kd), cls: `falter${(V.foe.lostNow || 0) >= Kd.falter ? ' met' : ''}` }] : []).concat(p.length ? [{ html: p.join(' · '), cls }] : []); }
  // What ends a card, in numbers, at one place for every such card: under the card of next round, a meter and one plain sentence from your seat.
  // A Wind-up with a Spoil number asks for Health taken from the enemy this round; a card that Stays asks for cards of a kind played this round.
  // Where the card has an effect of its own this round (anything but Guard, which is given when the card is shown), reaching the number cancels that too, and the sentence says so.
  function spoilHtml(c, Kd) { let un = null; try { un = Kd.until && X.until ? X.until(S, c) : null; } catch (e) { un = null; } if (!Kd.wind || !(Kd.spoil || un)) return '';
    const done = !!(c.gone && st.spoiled[c.uid]), also = (Kd.fx || []).some(e => e[0] !== 'guard'), need = un ? un.need : X.spoilAt(S, c), have = done ? need : un ? un.have : Math.min(Math.max(0, V.foe.lostNow || 0), need), kind = un ? (un.what === 'guard' ? 'Guard cards' : 'attack cards') : '';
    const said = done ? 'Stopped' : `<b>${num(have)} of ${num(need)}</b> ${un ? kind : 'damage'} stops it`;   // short: it stands under a small card. The pointer on it says the rest
    const tip = { h: un ? 'Stays' : `Spoil ${need}`, i: un ? 'hourglass' : 'spoil', k: done ? (un ? 'Stopped' : 'Spoiled') : `${have} of ${need} this round`, t: [done ? null : un ? `Play ${need} ${kind} in one round, and this card is not played.` : `If the enemy loses ${need} Health or more this round, ${also ? 'neither this round’s effect nor next round’s card happens' : 'this card is not played'}.`, un ? (done ? null : `You have played ${plural(un.have, kind.slice(0, -1))} this round. The count starts again next round.`) : (done ? null : `The enemy has lost ${Math.max(0, V.foe.lostNow || 0)} Health this round.`), !done && un && un.stayed ? `This card has stayed for ${plural(un.stayed, 'round')}.` : null, G(un ? 'stays' : 'spoil')] };
    return `<span class="spoil${done ? ' done' : ''}" data-suid="${c.uid}"${K.tip(tip)}><span class="meter"><i style="width:${Math.round(100 * have / need)}%"></i></span><span class="sl">${said}</span></span>`; }
  // The card of next round stands apart from the row, at its far end: smaller, dimmed, under the heading "Next round", with what ends it
  // fixed to it. Every Wind-up has one, and so has a card that prepares itself again (a card that Stays, or a Wind-up that names itself): there it is
  // the same card, with its numbers as they will stand next round. The pointer on it lights the card of this round, and the pointer on that card lights it.
  function nextState(c) { const F = S.fight, f = F.foe, since = Object.assign({}, f.since); if (since[c.id] == null) since[c.id] = F.round; return Object.assign({}, S, { fight: Object.assign({}, F, { round: F.round + 1, foe: Object.assign({}, f, { since }) }) }); }
  const roundsOn = id => { try { return nextState({ id }); } catch (e) { return S; } };
  function prepHtml(it) { const f = S.fight.foe, c = it.c, self = it.prep === c.id, un = !!it.Kd.until, live = !c.gone && !f.stalled && X.prepared(f).includes(it.prep), spoiled = !!(c.gone && st.spoiled[c.uid]), late = f.stalled && !c.gone;
    const lab = live ? 'Next round' : spoiled ? (un ? 'Stopped' : 'Spoiled') : late ? 'Delayed' : 'Not played';
    const tip = live ? { h: 'Played next round', i: 'hourglass', t: [self ? 'The enemy plays this card again next round, beside the other cards of that round.' : 'The enemy plays this card next round. It is not played this round.', un ? 'It comes back every round until you play the cards it names in a single round.' : it.Kd.spoil ? `Spoil ${it.Kd.spoil}: if the enemy loses ${it.Kd.spoil} or more Health this round, this card is not played.` : 'Nothing stops it.'] }
      : spoiled ? { h: un ? 'Stopped' : 'Spoiled', i: un ? 'hourglass' : 'spoil', t: un ? 'You played the cards it named this round. The enemy does not play this card next round.' : 'The enemy lost enough Health this round. The enemy does not play this card.' } : { h: lab, t: late ? 'The enemy is Stalled. Next round the enemy plays the Wind-up card again, and this card comes a round later.' : 'The enemy does not play this card next round.' };
    let next = S; if ((self || turnsNext() /* EXPANSION 4c */) && live) { try { next = nextState(c); } catch (e) { next = S; } }
    return `<div class="prep${live ? '' : ' off'}" data-puid="${c.uid}" style="left:${it.px}px;width:${it.bw}px;--ps:${it.pw / CW}">${it.mute ? '' : `<span class="t-label plab"${K.tip(tip)}>${lab}</span>`}<div class="pc" style="height:${Math.round(CH * it.pw / CW)}px">${K.card({ id: it.prep }, next, { side: 'foe', cls: live ? '' : 'struck' })}</div>${it.bw < 70 ? '' : spoilHtml(c, it.Kd)}</div>`; }
  function foeCard(it, B) { const f = S.fight.foe, D = X.FOES[f.id] || {}, c = it.c, Kd = it.Kd, live = !c.gone && !f.stalled, stay = '';   // nothing lies between an enemy's card and the sum of the round
    return K.card(c, S, { side: 'foe', cls: live ? '' : 'struck', tag: foeTags(c, Kd), foot: stay ? { html: stay, cls: 'stay' } : null, traits: D.signature === c.id ? [SIGN] : [], blows: live && B[c.uid] ? { n: B[c.uid].n, why: B[c.uid].why } : null }); }
  function foeCardsHtml(none) { const F = S.fight, f = F.foe, R = foeRow(none), n = R.items.length, hid = hidden(), B = hid || none ? {} : blowsOf(), Ah = none ? null : foreGeo(R), pair = !!(R.tail || Ah), lab = none ? '' : !n ? 'The enemy plays nothing this round' : f.stalled ? (pair ? 'Stalled' : 'The enemy is Stalled this round') : hid ? 'The enemy plays this round, unseen' : byCard() ? 'After each card of yours the enemy plays its next one' : pair ? 'This round' : 'The enemy plays this round', nx = byCard() && !none && !f.stalled ? f.shown.find(c => !c.gone && !V.acted.includes(c.uid)) : null, nextUid = nx ? nx.uid : null;
    return `<div class="gv-foecards" style="top:${L.cards.top}px;--fs:${R.fs}"><span class="t-label rowlab" style="left:${(R.left + R.right) / 2}px;transform:translateX(-50%)">${lab}${Ah ? '' : aheadHtml(R)}</span>
      ${R.items.map((it, i) => `<div class="fc${it.prep ? ' wind' : ''}${V.acted.includes(it.c.uid) ? ' done' : ''}" data-fuid="${it.c.uid}"${it.prep ? ' data-help-side="left"' : ''} style="left:${it.x}px;z-index:${i + 1}">${hid ? K.back() : foeCard(it, B)}${it.c.uid === nextUid ? `<span class="t-label xnext"${K.tip({ h: 'Played next', t: ['The enemy plays this card as soon as you have played one of yours.'] })}>Next</span>` : ''}</div>`).join('')}${R.preps.map(prepHtml).join('')}${Ah ? foreHtml(Ah) : ''}${L.lay === 'c' ? tableHtml() : ''}</div>`; }
  // The rounds to come, where a card, a trait, a thing, or the law of the land lets you see them. The cards of next round stand small to the right of the
  // row, under a heading of their own, as large as the room there lets them: side by side, in two or three lines where that makes them larger, or fanned. The
  // pointer on one shows it whole. A card a Wind-up prepares stands there already ("Next round") and is not shown twice. Where there is no room
  // (FORE.least), a few words beside the heading of the row name them instead (aheadHtml).
  const FORE = { most: .62, least: .36, gap: 8 };
  function foreGeo(R) { const F = S.fight; if (L.lay !== 'a' || F.done || hidden() || !(F.ahead && F.ahead.length)) return null; const f = F.foe, ids = F.ahead[0].slice(), tail = R.tail;
    for (const it of R.preps) { const i = ids.indexOf(it.prep); if (i >= 0 && !it.free && !it.c.gone && !f.stalled) ids.splice(i, 1); }
    const n = ids.length, x0 = R.right + tail + 30, w = Math.min(R.far || 1e9, Math.round(Math.min(L.foe.x, L.foe.field.x)) - 18) - x0, h = Math.min(L.fdeck.y - 12, L.sum.y - 14) - L.cards.top, also = tail > 0, lab = (also ? 92 : 112) + (F.ahead.length > 1 ? 50 : 0); let best = null; if (!n || w < lab) return null;
    for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), k = Math.min(FORE.most, R.fs * PS, (w - FORE.gap * (c - 1)) / (c * CW), (h - FORE.gap * (r - 1)) / (r * CH)); if (!best || k > best.s + .001) best = { s: k, c, r, step: CW * k + FORE.gap }; }
    if (best.s < FORE.least) return null; const cw = Math.round(CW * best.s), ch = Math.round(CH * best.s), wide = Math.round((best.c - 1) * best.step + cw);
    return { s: best.s, cw, ch, x: x0, w: Math.max(wide, lab), h: best.r * ch + FORE.gap * (best.r - 1), right: x0 + Math.max(wide, lab), also, cards: ids.map((id, i) => ({ id, x: Math.round((i % best.c) * best.step), y: Math.floor(i / best.c) * (ch + FORE.gap) })) }; }
  function foreHtml(A) { const more = S.fight.ahead.slice(1), names = ids => ids.length ? ids.map(id => X.def(id).name).join(', ') : 'nothing';
    const far = more.length ? ` · <span class="term"${K.tip({ h: 'The enemy’s rounds to come', i: 'hourglass', t: more.map((ids, i) => `**In ${i + 2} rounds**: ${names(ids)}.`) })}>later</span>` : '';
    return `<div class="ahead" style="left:${A.x}px;width:${A.w}px;height:${A.h}px;--ps:${A.s}"><span class="t-label plab"><span${K.tip({ h: 'Next round', i: 'hourglass', t: ['The enemy plays these cards next round. They are not played this round.', 'What you do this round can change them.'] })}>${A.also ? 'And also' : 'Next round'}</span>${far}</span>${A.cards.map(c => `<div class="pc" style="left:${c.x}px;top:${c.y}px;width:${A.cw}px;height:${A.ch}px"${K.tip({ card: c.id, side: 'foe', ahead: 1, t: 'The enemy plays this card next round.' })}>${K.card({ id: c.id }, roundsOn(c.id), { side: 'foe', tips: false })}</div>`).join('')}</div>`; }
  function aheadHtml(R) { const F = S.fight; if (F.done || hidden() || !(F.ahead && F.ahead.length)) return ''; const rows = F.ahead.map((ids, i) => [i ? `In ${i + 1} rounds` : 'Next round', ids]);
    const one = rows.length === 1 ? rows[0][1].map(id => X.def(id).name).join(', ') : '', words = one && one.length < 44 ? `Next round: ${K.esc(one)}` : one === '' && rows.length === 1 ? 'Next round: nothing' : `${plural(rows.length, 'round')} foreseen`;
    const more = R && R.tail ? Math.max(0, F.ahead[0].length - R.preps.filter(it => !it.free).length) : -1, short = more > 0 ? `${more} more next round` : 'later'; if (more === 0 && rows.length < 2) return '';   // beside the heading "Next round" there is room for a few letters only
    return ` · <span class="term"${K.tip({ h: 'The enemy’s rounds to come', i: 'hourglass', t: rows.map(([lab, ids]) => `**${lab}**: ${ids.map(id => X.def(id).name).join(', ')}.`) })}>${more < 0 ? words : short}</span>`; }
  // layout c, the table: under the sum of the round, the cards you have played this round, facing the enemy's
  function tableGeo(n) { const s = Math.min(.62, L.fs * .76), w = CW * s, gap = 10, room = L.cards.right - L.cards.limit, step = n < 2 ? 0 : Math.min(w + gap, (room - w) / (n - 1)), x0 = L.XC - (step * (n - 1) + w) / 2, y = Math.round(CH * L.fs + 16 + 104); return { s, w, y, xs: Array.from({ length: n }, (_, i) => Math.round(x0 + i * step)) }; }
  function tableHtml() { const list = st.played, n = list.length, T = tableGeo(n);
    return `<span class="t-label rowlab mine" style="left:${L.XC - 200}px;width:400px;top:${T.y - 4}px">${n ? 'You have played this round' : 'The cards you play this round lie here'}</span>${list.map((c, i) => `<div class="tc" style="left:${T.xs[i]}px;top:${T.y + 20}px;width:${Math.round(T.w)}px;height:${Math.round(CH * T.s)}px;--ts:${T.s};z-index:${i + 1}">${K.card(c, S, lastCard(c, n - 1 - i))}</div>`).join('')}`; }
  // the enemy's deck: a small pile at the foot of the enemy's figure. It opens the sheet of the enemy's cards, as the enemy's name does and the key E.
  // An enemy without a deck plays only what it has at hand: the pile then counts those cards.
  function fdeckHtml() { const f = S.fight.foe; if (scripted()) { const l = X.known(S), k = l.filter(c => c.id).length; return `<button type="button" class="gv-fdeck" data-do="foedeck" style="right:${L.W - L.fdeck.x - 54}px;top:${L.fdeck.y}px"${K.tip({ h: 'The enemy’s cards', i: 'pile', k: `You know ${k} of ${plural(l.length, 'card')}`, t: ['Opens the cards you have seen this enemy play.', 'This enemy draws from no deck. It plays its cards in an order of its own.'], foot: 'Key: E' })}>${K.back({ scale: .25, n: l.length })}<span class="t-label"><b>${l.length}</b>Cards</span></button>`; }
    const M = !f.list.length && X.mind ? X.mind(f.id) : null, n = M ? M.hand.length : f.list.length;
    return `<button type="button" class="gv-fdeck" data-do="foedeck" style="right:${L.W - L.fdeck.x - 54}px;top:${L.fdeck.y}px"${K.tip({ h: 'The enemy’s cards', i: 'pile', k: `${plural(n, 'card')} ${M ? 'always at hand, and no deck' : 'in the enemy’s deck'}`, t: [M ? 'Opens what you know of the cards the enemy always has at hand.' : 'Opens what you know of the enemy’s cards: the cards the enemy always has at hand, and the cards of the enemy’s deck you have seen.'], foot: 'Key: E' })}>${K.back({ scale: .25, n })}<span class="t-label"><b>${n}</b>${M ? 'Cards' : 'Deck'}</span></button>`; }

  // ---- the foot: the hand, what you can do ----
  // Why a card cannot be played now, with what stops it by name; null when it can be played. Short: it stands above the card.
  function whyNot(c) { const F = S.fight; if (F.done) return ' '; const w = X.refusal(S, c); if (!w) return null; const Kd = X.def(c), T = F.turn, t = F.terms || {}, cost = X.cost(S, c);
    if (t.maxPlays != null && T.played >= t.maxPlays) return `${lawOf('maxPlays')}: no more than ${plural(t.maxPlays, 'card')} a round.`;
    if (Kd.cost == null) return Kd.type === 'burden' ? 'A Burden cannot be played.' : 'This card works from your hand. It is not played.';
    const g = F.hand.find(k => k.uid !== c.uid && (X.def(k).forbids || []).some(x => X.has(Kd, x))); if (g) { const x = (X.def(g).forbids || []).find(x => X.has(Kd, x)); return `${X.def(g).name}, in your hand: no ${K.TRAIT[x] || 'such'} cards while you hold it.`; }
    if (cost != null && cost > T.effort && /costs/.test(w)) { const tax = !T.played && T.tax ? T.tax : 0; return `Costs ${cost} Effort${tax ? ` (${tax} more for your first card this round)` : ''}. You have ${T.effort}.`; }
    return w; }   // what is left is the card's own condition, in the card's words
  function slotHtml(c, i, H) { const F = S.fight, asking = !!F.ask, why = whyNot(c), cost = X.cost(S, c), costly = why && cost != null && cost > F.turn.effort, tags = [];
    if (c.held) tags.push({ html: `<span${K.tip('held')}>Held</span> for ${plural(c.held, 'round')}` }); if (c.blest) tags.push({ html: `<span${K.tip('blessed')}>Blessed</span>${c.blest > 1 ? ` ${c.blest} times` : ''}`, cls: 'blest' }); if (c.hold1 && !c.held) tags.push({ html: 'Stays for next round' });
    if (why && why.trim() && !asking) tags.push({ html: K.esc(why), cls: 'why' });
    // a card whose condition holds right now is lit, whether or not you can pay for it
    let lit = false; try { lit = !F.done && !!X.lit && X.lit(c, S); } catch (e) { lit = false; }
    if (X.covered && X.covered(S, c)) return coveredHtml(c, i, H, asking, why, cost);   // EXPANSION 3B (added line)
    return `<div class="slot${st.sel.includes(c.uid) ? ' sel' : ''}" data-uid="${c.uid}" style="left:${H.xs[i]}px;top:${L.hand.y}px;z-index:${i + 1}">${K.card(c, S, { cls: (asking ? mayPick(c.uid) ? '' : 'dim' : why ? 'dim' + (costly ? ' costly' : '') : 'playable') + (lit && !asking ? ' lit' : '') + (st.fresh[c.uid] ? ' offered' : ''), tag: tags })}</div>`; }
  // EXPANSION 3B (added function): a card the Shroud-Weaver has covered. It lies face down, and only what it costs can be read
  function coveredHtml(c, i, H, asking, why, cost) { return `<div class="slot${st.sel.includes(c.uid) ? ' sel' : ''}" data-uid="${c.uid}" style="left:${H.xs[i]}px;top:${L.hand.y}px;z-index:${i + 1}"><div class="cw covered ${asking ? mayPick(c.uid) ? '' : 'dim' : why ? 'dim' : 'playable'}"${K.tip({ h: 'A covered card', i: 'hidden', t: ['This card is covered until the round ends. You can play it. You see only what it costs.', why && why.trim() && !asking ? 'You cannot play it now.' : null].filter(Boolean) })}><span class="tag">Covered</span><div class="card fF" style="position:relative;width:216px;height:304px">${K.back()}<div class="c-cost"><b>${cost == null ? '–' : cost}</b></div></div></div></div>`; }
  const handVars = H => `--part:${H.part}px;--partl:${H.partl}px;--nudge:${H.nudge}px;--hs:${H.s};--hz:${L.hand.hz}`;
  function handHtml(uids) { const F = S.fight, H = handX(F.hand.length); return `<div class="gv-hand" style="${handVars(H)}">${F.hand.map((c, i) => uids.includes(c.uid) ? slotHtml(c, i, H) : '').join('')}</div>`; }
  function actsHtml() { const F = S.fight, D = X.FOES[F.foe.id] || {}, low = !F.done && X.brokenNow(F.foe), canYield = !low && !!D.yields && !F.pw.noYield && !(F.terms && F.terms.noYield), off = !!F.done || !!F.ask;
    return `<div class="gv-acts${low ? ' low' : ''}" style="left:${L.acts.x}px;top:${L.acts.y}px;width:${L.acts.w}px">${K.btn('End the round<small class="key">Space</small>', { attrs: 'data-do="end"', off })}${K.btn('Steel yourself', { quiet: true, attrs: 'data-do="nerve"', off: off || S.me.nerve < 1 || !F.hand.length })}
      <div class="gv-nerve"><span${K.tip({ h: 'Nerve', i: 'nerve', k: `${V.me.nerve} of ${S.me.nerveMax}`, t: G('nerve') })}>${K.pips(V.me.nerve, S.me.nerveMax, { icon: 'nerve' })}</span></div><div class="t-label">1 ${K.term('nerve', 'Nerve')} · a new hand</div>
      ${low ? brokenActs(off) : ''}${canYield && !F.done ? K.btn('Yield', { quiet: true, attrs: 'data-do="yield"', off }) : ''}</div>`; }
  // While the enemy is broken: Block the way (while it can get away), and let the enemy go. Each button says under its name what it costs or brings.
  function brokenActs(off) { const Q = X.flight(S), R = X.RULES.flight, s = stakes(), G0 = s && s.spare; if (!Q) return ''; const no = Q.now && !Q.held ? X.blocks(S) : null, tip = t => `<span class="tipw"${K.tip(t)}>`;
    const way = Q.now && !Q.held ? tip({ h: 'Block the way', i: 'leave', k: `Costs ${R.cost} Effort, once a round`, t: [`The chance of the enemy to get away when this round ends falls by ${R.block}%, never below ${R.least}%.`, no], foot: 'Key: B' }) + K.btn(`Block the way<small class="key">${F1(no) || `${R.cost} Effort · chance −${R.block}%`}</small>`, { quiet: true, attrs: 'data-do="block"', off: off || !!no }) + '</span>' : '';
    return way + tip({ h: 'Let the enemy go', i: 'flag', k: 'The fight ends at once', t: ['You win the fight, and the enemy’s cards of this round do not take effect.', G0 ? G0.text + '.' : null, S.map ? 'The enemy pays no coin and leaves no trophy, but it never comes back.' : 'The enemy pays no coin and leaves no trophy.'], rows: endRows(s) }) + K.btn(`Let the enemy go${G0 ? `<small class="key">${plainOf(G0.short)}</small>` : ''}`, { quiet: true, attrs: 'data-do="letgo"', off }) + '</span>'; }
  const F1 = why => !why ? '' : /blocked/.test(why) ? 'Done this round' : /Effort/.test(why) ? `Costs ${X.RULES.flight.cost} Effort` : '';
  // a question a card asks (F.ask, do: 'pick') has answers in words, cards of your hand, or cards of a pile: buttons, the hand itself, or a sheet of cards
  const mayPick = uid => { const A = S.fight.ask; return !A || A.do !== 'pick' || A.opts.some(o => o.hand && o.uid === uid); }, sheetAsk = () => { const A = S.fight.ask; return !!A && A.do === 'pick' && !!A.opts[0].id; };
  function askHtml() { const A = S.fight.ask; if (!A || S.fight.done || sheetAsk()) return ''; const k = st.sel.length;
    // Nothing else can be done until it is answered, and the screen says so: the field lies under a veil, the cards that can be chosen stand in gold, and the
    // question stands large between the two, in the ground under the round's sum. One mark for each card asked for: hollow, then filled. A chosen card says what becomes of it.
    const inHand = A.do !== 'pick' || !!A.opts[0].hand, y0 = L.sum.y + (L.tight ? 62 : 70) + 8, y1 = (inHand ? L.effort.y : L.htop) - 8, box = (t, more) => `<div class="gv-hush${inHand ? '' : ' all'}" style="height:${inHand ? L.htop : L.H}px"></div><div class="gv-ask" style="top:${Math.round((y0 + y1) / 2)}px"><b>${K.esc(t)}</b>${more}</div>`;
    if (!inHand) return box(A.say && A.say !== 'Choose one' ? A.say : X.def(A.card).name, A.opts.map(o => K.btn(K.esc(String(o.label).replace(/\[(\d+)\]/g, '$1')), { attrs: `data-do="pick:${o.uid}"` })).join(''));
    return box(A.do === 'pick' ? A.say : `Choose ${plural(A.n, 'card')} to discard`, `<span class="cnt">${Array.from({ length: A.n }, (_, i) => `<i${i < k ? ' class="on"' : ''}></i>`).join('')}</span>${K.btn(`${A.do === 'pick' ? A.button || 'Choose' : 'Discard'}<small class="key">Space</small>`, { attrs: 'data-do="choose"', off: k !== A.n })}`); }
  const askWord = () => { const A = S.fight.ask; return !A ? '' : A.do === 'pick' ? A.button || 'Chosen' : 'Discard'; };

  // ------------------------------------------------------------------------------------------------ sheets over the fight
  const grouped = list => { const m = new Map(); for (const c of list) { const k = c.id + (c.up ? '+' : '') + (c.ed || ''); if (!m.has(k)) m.set(k, { c: { id: c.id, up: c.up, ed: c.ed }, n: 0 }); m.get(k).n++; }
    return [...m.values()].sort((a, b) => ORDER.indexOf(X.def(a.c).type) - ORDER.indexOf(X.def(b.c).type) || X.def(a.c).name.localeCompare(X.def(b.c).name)); };
  const grid = (list, side) => list.length ? `<div class="kit-grid">${grouped(list).map(g => K.card(g.c, S, { side, tag: g.n > 1 ? { html: '×' + g.n, cls: 'count' } : null })).join('')}</div>` : '<div class="empty">No cards here.</div>';
  function overHtml() { const F = S.fight, f = F.foe, D = X.FOES[f.id] || {}, w = `width:${Math.min(L.W - 120, 6 * CW + 5 * 14 + 70)}px`;
    switch (st.over) {
      case 'draw': return K.sheet({ title: `Your draw pile · ${plural(F.draw.length, 'card')}`, sub: 'Shown in no order', body: grid(F.draw), style: w });
      case 'discard': return K.sheet({ title: `Your discard pile · ${plural(F.discard.length, 'card')}`, sub: 'Shuffled into the draw pile when the draw pile is empty. Cards you have played this round stay here until the round ends', body: grid(F.discard) + (F.spent.length ? `<h4 class="part">Set aside until the fight ends · ${F.spent.length}</h4>${grid(F.spent)}` : ''), style: w });
      case 'foedeck': { const known = X.known(S), n = known.reduce((s, k) => s + k.n, 0), blind = known.filter(k => !k.id).reduce((s, k) => s + k.n, 0), H = mindOf(), seen = known.filter(k => k.id), small = (html, tag) => `<div class="smc">${html}${tag ? `<span class="smt">${tag}</span>` : ''}</div>`, unseen = tag => `<div class="smc">${K.back({ scale: PS })}<span class="smt">${tag}</span></div>`;
        if (scripted()) return K.sheet({ title: `${f.name} · the enemy’s cards`, sub: `You know ${seen.length} of ${plural(known.length, 'card')}`, style: w, body: `<p class="say">This enemy draws from no deck. It plays its cards in an order of its own. ${blind ? 'A card is shown here once the enemy has played it.' : 'You know every card it plays.'}</p>${S.met && S.met[f.id] && D.habit ? `<p class="say">${K.rich(D.habit, { tips: false })}</p>` : ''}<div class="smalls">${seen.map(k => small(K.card(k.id, S, { side: 'foe' }), f.shown.some(c => c.id === k.id) ? 'Played this round' : '')).join('')}${blind ? unseen(`${plural(blind, 'card')} not seen yet`) : ''}</div>` });
        const atHand = H ? `<h4 class="part first">Always at hand · ${num(H.known.length)}</h4><p class="say">${K.esc(H.lines[0])}</p><div class="smalls">${H.known.map(id => id ? small(K.card(id, S, { side: 'foe' }), id === H.now ? 'Played this round' : '') : unseen('Not seen yet')).join('')}</div><div class="mind">${H.lines.slice(1).map(l => `<p>${K.rich(l, { tips: false })}</p>`).join('')}</div>` : '';
        return K.sheet({ title: `${f.name} · the enemy’s cards`, sub: 'What you know of the enemy’s cards', style: w, body: `${atHand}${!n && H ? '' : `<h4 class="part${H ? '' : ' first'}">The enemy’s deck · ${num(n)} ${n === 1 ? 'card' : 'cards'}</h4><p class="say">${H ? 'Each round the enemy draws from this deck at random.' : 'Each round the enemy draws the cards of the round from this deck at random.'} ${blind ? `You have seen ${plural(seen.reduce((s0, k) => s0 + k.n, 0), 'card')} of it. A card is shown here once the enemy has played it.` : 'You know every card in this deck.'}</p><div class="smalls">${seen.map(k => small(K.card(k.id, S, { side: 'foe' }), k.n > 1 ? '×' + k.n : '')).join('')}${blind ? unseen(`${plural(blind, 'card')} not seen yet`) : ''}</div>`}` }); }
      case 'pick': return K.sheet({ title: K.esc(F.ask.say), sub: X.def(F.ask.card).name, close: false, style: w, body: `<div class="kit-grid">${F.ask.opts.map(o => `<div class="gb" data-do="pick:${o.uid}" style="cursor:pointer">${K.card({ id: o.id, up: o.up }, S, Object.assign({ cls: 'playable' }, X.CARDS[o.id] && X.CARDS[o.id].enemy ? { side: 'foe' } : null))}</div>`).join('')}</div>` });
      case 'yield': return K.sheet({ title: 'Yield?', close: false, body: `<div class="yieldp"><p>You give up the fight to ${K.esc(f.name)}. What yielding costs you:</p><p class="price">${K.esc(D.yields || '')}</p></div>`, foot: K.btn('Yield', { attrs: 'data-do="yes"' }) + K.btn('Fight on', { quiet: true, attrs: 'data-close="1"' }) });
      case 'end': { const how = F.done, name = K.esc(f.called || f.name), lost = how === 'dead' || how === 'yield', T = { slain: ['You win', name, `${f.name} ${is()} slain.`], broke: F.spared ? ['You win', name, F.spared.own ? `${f.name} ${f.plural ? 'go' : 'goes'}, and you let it happen.` : `You let ${low1(f.name)} go.`] : ['You win', name, `${f.name} ${has()} got away.`], yield: ['Given up', 'You yield', D.yields || 'The fight is over.'], dead: ['The end', 'You are dead', `${f.name} killed you.`], left: F.through ? ['Through the door', name, 'You leave the fight by the door. Nobody won.'] : ['Unfinished', name, `${f.name} ${has()} left the fight. Nobody won.`] }[how] || ['Over', 'The fight is over', ''];
        const tally = [K.val('hourglass', F.round, { label: F.round === 1 ? 'round' : 'rounds', tip: null }), K.val('body', `${Math.max(0, S.me.body)} / ${S.me.max}`, { label: 'Health', tip: 'health' })]; if (st.wounds) tally.push(K.val('wound', st.wounds, { label: st.wounds === 1 ? 'Wound added to your deck' : 'Wounds added to your deck', tip: 'wound' })); if (f.took) tally.push(K.val('coin', f.took, { label: 'coin taken from you', tip: 'coin' }));
        return K.sheet({ close: false, body: `<div class="endp${lost ? ' lost' : ''}"><div class="t-label">${T[0]}</div><h3>${T[1]}</h3><p>${K.esc(T[2])}</p><div class="tally">${tally.join('')}</div></div>`, foot: K.btn(how === 'dead' ? 'So it ends' : 'Go on', { attrs: 'data-do="leave"' }) }); }
    } return ''; }
  function renderOver() { if (S.fight.done && !st.busy) st.over = 'end'; else if (sheetAsk() && !st.busy) st.over = 'pick'; over.style.cssText = `width:${L.W}px;height:${L.H}px;pointer-events:${st.over ? 'auto' : 'none'}`; over.innerHTML = st.over ? overHtml() : ''; voiceBox(); }

  // ------------------------------------------------------------------------------------------------ drawing the screen
  // With no argument the screen is the state. During an action it is given the numbers to show instead.
  function render(pre) { const F = S.fight; if (st.drag) endDrag(false, true); st.hov = null; st.lift = 0; V = pre || snap(); st.peak.n = st.peak.round === V.round ? st.peak.n : 0; L = layout(); st.P = F.done ? null : X.forecast(S); if (!F.ask) st.sel = [];
    K.scaled(gv, { w: L.W, h: L.H, z: L.z }); gv.classList.toggle('fast', st.fast); gv.classList.toggle('asking', !!F.ask); gv.classList.toggle('askhand', !!F.ask && !sheetAsk() && (F.ask.do !== 'pick' || !!F.ask.opts[0].hand)); gv.style.setProperty('--chosen', JSON.stringify(askWord()));
    drop.style.cssText = `left:12px;top:50px;width:${L.W - 24}px;height:${L.htop - 58}px`;
    const bh = bgHtml(); if (st.bg !== bh) back.innerHTML = st.bg = bh;   // the ground is kept from one render to the next
    main.innerHTML = topHtml() + meHtml() + foeHtml() + fdeckHtml() + foeCardsHtml(V.noFoe) + sumHtml() + effortHtml() + pilesHtml() + playedHtml() + handHtml(V.hand) + actsHtml() + askHtml();
    fitMarks(q('.gv-me .marks')); fitMarks(q('.gv-foe .marks')); fitTop(); fitFx();
    for (const nm of qa('.gv-side .t-name')) if (nm.scrollWidth > nm.clientWidth + 1) { nm.style.letterSpacing = '.06em'; nm.style.fontSize = Math.max(11.5, Math.floor(155 * nm.clientWidth / nm.scrollWidth) / 10) + 'px'; }   // a name longer than its place is set smaller
    renderOver(); }
  // Where the head bar is too narrow for all it holds, it says less, step by step: first the note beside a count goes (f1); then each rule is its sign and what it does, without a name, in one row (mid) and then in two (two); then in smaller letters (small); then the
  // law and its lord go by their signs (f4); and what still has no place is folded into one last plate, which tells all of it. Everything stays under the pointer.
  function fitTop() { const top = q('.gv-top.lawtop'), law = top && top.querySelector('.gv-law'); if (!law) return; const rls = law.querySelector('.rls'), fits = () => top.scrollWidth <= top.clientWidth + 1 && law.scrollWidth <= law.clientWidth + 1 && !(rls && (rls.scrollHeight > rls.clientHeight + 2 || rls.scrollWidth > rls.clientWidth + 1));
    for (const c of ['f1', 'mid', 'two', 'small', 'f4']) { if (fits()) return; law.classList.add(c); if (c === 'mid') top.classList.add('wide'); if (c === 'two') law.classList.remove('mid'); } if (!rls || fits()) return;
    const more = doc.createElement('span'), gone = []; more.className = 'rl more'; rls.append(' ', more); while (!fits() && rls.children.length > 2) { const n = rls.children[rls.children.length - 2], t = JSON.parse(n.getAttribute('data-tip') || '{}'); gone.unshift(t); n.remove(); more.innerHTML = `<span class="rt"><span>+ ${gone.length}</span></span>`; more.setAttribute('data-tip', JSON.stringify({ h: 'Also in this fight', i: 'law', t: gone.flatMap(x => [`**${x.h}**`].concat(x.t || [])) })); } }
  function updSide(a) { if (a === 'foe' && !S.fight.done && S.fight.round === V.round) V.foe.flight = X.flight(S); const v = V[a], box = q(a === 'me' ? '.gv-me' : '.gv-foe'); if (!box) return; const p = clamp(100 * v.body / Math.max(1, v.max), 0, 100) + '%', b = box.querySelector('.bar'), mk = box.querySelector('.marks');
    b.querySelector('i').style.width = p; b.querySelector('s').style.width = p; box.querySelector('.bnum').textContent = `${Math.max(0, v.body)} / ${v.max}`; mk.innerHTML = marksHtml(a, v); fitMarks(mk);
    if (a === 'foe') { const em = b.querySelector('em'), m = breakAt(v), bat = box.querySelector('.bat'); if (em) em.style.left = clamp(100 * m / v.max, 0, 100) + '%'; if (bat) bat.textContent = m; { const lab = em && em.querySelector('.lab'), w = wavering(v, m); if (lab && w !== !!lab.querySelector('.wav')) lab.innerHTML = breakLab(v, m, L.foeInfo.w - (L.foeInfo.w * m / Math.max(1, v.max) + (w ? 76 : 96)) - (34 + 22 * `${v.max}`.length) < 0); } if (S.fight.foe.band) swap('.gv-band', bandHtml(v));
      qa('.spoil').forEach(n => { const c = S.fight.foe.shown.find(k => k.uid === +n.dataset.suid); if (c) n.outerHTML = spoilHtml(c, X.def(c)); }); }
    const tk = q(GRD(a)), n = tk && tk.querySelector('b > .n'); if (n) { const g = Math.max(0, v.guard); tk.classList.toggle('quiet', !(g || (a === 'me' && stanceGuard()))); if (a === 'foe') tk.classList.toggle('up', g > 0); n.innerHTML = g + (a === 'me' ? stancePlus() : ''); } }
  const swap = (sel, html) => { const n = q(sel); if (n) n.outerHTML = html; else if (html) main.insertAdjacentHTML('beforeend', html); if (sel === '.gv-sum') fitFx(); };
  // The plates of the round end above the row of your Effort: where they are many they are drawn lower, and then as a sign and a number, without the word
  // The plates of the round's effects: where one is wider than its column it is set closer, then its words run over two lines; where they are taller than their room they are set lower, then only numbers and signs stand there.
  function fitFx() { for (const b of qa('.gv-sum .fxs')) { for (const c of ['slim', 'fold']) if ([...b.children].some(e => e.offsetWidth > b.clientWidth + 1)) b.classList.add(c); for (const c of ['low', 'bare']) if (L.sum.y + b.offsetTop + b.offsetHeight > L.effort.y - 20) b.classList.add(c); } }
  const updPiles = () => { for (const n of qa('.gv-draw, .gv-disc, .gv-deckn')) n.remove(); main.insertAdjacentHTML('beforeend', pilesHtml()); };
  function bump(sel, n) { const el = q(sel), fig = sel.includes('gv-fig'); if (!el || !lets(fig ? 'shake' : 'pulse')) return; el.classList.remove('bump', 'hurt');
    if (fig) el.style.setProperty('--amp', clamp(4 + (n || 4) * .9, 5, 17).toFixed(1) + 'px');   // a blow jolts the picture in its frame by more, the more Health it costs
    void el.offsetWidth; el.classList.add(fig ? 'hurt' : 'bump');
    if (fig) { clearTimeout(el.hurtT); el.hurtT = setTimeout(() => el.classList.remove('hurt'), 420); } }   // taken off again: left on, a redrawn figure would jolt once more
  function layHand() { const F = S.fight, H = handX(F.hand.length), box = q('.gv-hand'); if (box) box.style.cssText = handVars(H);
    qa('.slot').forEach(n => { const i = F.hand.findIndex(k => k.uid === +n.dataset.uid); if (i < 0) n.remove(); else { n.style.left = H.xs[i] + 'px'; n.style.zIndex = i + 1; } }); return H; }

  // ------------------------------------------------------------------------------------------------ what moves
  // One run of animation. A click or a key ends it early: waits fall through, running animations jump to their end.
  // What plays keeps to a clock of its own: each wait ends at the time it was meant to end, so a slow frame is made up for in the next step
  // and a sequence takes as long as it was written to take.
  function Runner() { const R = { skip: false, anims: new Set(), waits: new Set(), t: now() };
    R.wait = ms => { if (R.skip || ms <= 0) return Promise.resolve(); R.t = Math.max(R.t, now() - 90) + ms; const d = R.t - now(); if (d < 2) return Promise.resolve();
      return new Promise(res => { const w = { res }; w.id = setTimeout(() => { R.waits.delete(w); res(); }, d); R.waits.add(w); }); };
    R.anim = (node, frames, opt) => { if (!node || !node.animate) return Promise.resolve(); const a = node.animate(frames, Object.assign({ duration: 220, easing: EASE, fill: 'forwards' }, opt, R.skip || !(lets('fly') || (opt && opt.stays)) ? { duration: 0, delay: 0 } : null)); R.anims.add(a); return a.finished.then(() => { R.anims.delete(a); }, () => { R.anims.delete(a); }); };
    R.run = (node, frames, opt) => { R.anim(node, frames, opt); return R.wait(lets('fly') ? ((opt && opt.duration) || 220) + ((opt && opt.delay) || 0) : 40); };   // an animation the sequence waits for
    R.stop = () => { R.skip = true; R.waits.forEach(w => { clearTimeout(w.id); w.res(); }); R.waits.clear(); R.anims.forEach(a => { try { a.finish(); } catch (e) { /* an endless or removed animation */ } }); st.live.forEach(a => { try { a.finish(); } catch (e) { /* gone */ } }); };
    return R; }
  async function flow(fn, turning) { if (st.busy) return; st.busy = true; st.over = null; gv.classList.add('busy'); gv.classList.toggle('turning', !!turning); K.tip.off = true; const R = st.run = Runner();
    try { await fn(R); } catch (e) { if (root.console) root.console.error(e); }
    fx.querySelectorAll('.fly:not(.late)').forEach(n => n.remove()); st.run = null; st.busy = false; gv.classList.remove('busy', 'turning'); K.tip.off = false; if (gv.isConnected) render();
    const go = st.next; st.next = null; if (go && gv.isConnected && !S.fight.done && !S.fight.ask && !st.over && !st.paused) go(); }
  const midOf = n => { const r = rect(n); return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; };
  // the colour of its kind passes over a card of the enemy that answers an attack of yours
  function flash(n, type) { if (!n || !lets('flash') || st.fast || (st.run && st.run.skip)) return; const d = doc.createElement('i'); d.className = 'fc-flash'; d.style.background = KC[type] || KC.trick; n.appendChild(d);
    const a = d.animate([{ opacity: 0 }, { opacity: .5, offset: .3 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' }); st.live.add(a); a.onfinish = a.oncancel = () => { d.remove(); st.live.delete(a); }; }
  // What a card does is played out on the battlefield (fight-fx.js): from the card to the frame of the one it is meant for, never within a picture.
  // Nothing waits for its end: it goes on while the next card is played.
  const strokes = root.FightFx && !still ? root.FightFx.field({ doc, layer: fx, size: () => ({ W: L.W, H: L.H, k: L.z * (root.devicePixelRatio || 1) }), box: who => { const f = L && L[who]; return f ? { x: f.x, y: f.y, w: f.w, h: f.h + (f.painted ? 36 : 0) } : null; } }) : null;
  // The player decides which of all these play (ui/anims.js, the list in the menu): what is turned off there is left out here, one by one.
  const lets = id => !root.Anims || root.Anims.on(id);
  function stroke(style, who, q, name) { if (!strokes || st.fast || (st.run && st.run.skip) || !lets(style)) return; if (strokes.play(style, who, Object.assign({}, q, { edge: lets('edge'), rich: lets('rich'), stop: lets('stop') })) && root.Anims) root.Anims.shown(style, name); }
  // What is heard of it (sound.js). Nothing waits for a sound either.
  function hear(e, c) { const Q = root.GameSound; if (!Q || st.fast || (st.run && st.run.skip)) return; Q.fight(e, c); }
  // what an enemy's card sends to the one it changes, and where it lands (1: on the shield, 0: on the figure)
  const LOSE_STROKE = { counter: 'cut', doom: 'doom', punish: 'cut', line: 'pikes', caltrops: 'strew' };   // Health lost to something other than a blow
  // Which stroke belongs to a card: data/strokes.js. styleOf: its hit; the stroke of the card itself is shown once by showOwn.
  const KINDS = root.Strokes, styleOf = D => root.FightFx ? root.FightFx.styleOf(D) : 'cut', toolOf = (D, k) => KINDS ? KINDS.tool(D, k) : null, defends = D => { const k = D && KINDS ? KINDS.of(D) : null; return k && KINDS.own(D) && (D.type === 'guard' || KINDS.KINDS[k].sort === 'defence') ? k : null; };   // defends: the stroke in which a card raises Guard
  // What a card itself is, shown once before its first effect: a Guard card its defence, a trick what is done in it, a curse its spell. It shows at the frame of
  // the one it is meant for. A card that strikes shows it with each hit instead.
  async function showOwn(c, strikes) { const D = c.def; c.did = false; if (!D || !KINDS || !strokes || (defends(D) && !(root.Anims && lets(KINDS.of(D))))) return; const k = KINDS.of(D), blow = KINDS.strikes(k), own = KINDS.own(D), who = own ? c.actor : other(c.actor);
    if (blow && (strikes || (!own && KINDS.hits(D)))) return; c.did = true; const Q = root.GameSound; if (Q && !st.fast && !(st.run && st.run.skip)) Q.play(Q.STROKE[k] || k);
    stroke(k, who, { tier: rank(c), from: c.card ? rect(c.card) : null, soft: own, tool: toolOf(D, k) }, D.name); if (blow && !own) await c.R.wait(90 * (c.q || 1)); }
  // ONE CARD, ONE ANIMATION. A card that strikes shows its blows, any other what it is, and nothing it does beside that sets off another: its numbers change
  // where they stand, and that is all. Guard gained shows no animation on either side, and no words or numbers lift off anything (the user's rule).
  const aside = (c, style, who, q) => { if (c.did) return; c.did = true; stroke(style, who, q, c.def && c.def.name); };
  // how rare the acting card is; an enemy's Signature card counts as rare, that of a boss as legendary
  function rank(c) { const D = c && c.def; if (!D) return 0; if (D.tier != null) return D.tier; const f = X.FOES[S.fight.foe.id] || {}; return f.signature && f.signature === D.id ? (f.role === 'boss' ? 3 : 2) : 0; }
  // something carried across the table: a holder in the layer above everything, placed by its top left corner
  const tf = p => `translate(${p.x}px, ${p.y}px) scale(${p.s == null ? 1 : p.s})`;
  function carrier(what, p) { const d = doc.createElement('div'); d.className = 'fly'; d.style.transformOrigin = '0 0'; d.style.transform = tf(p); if (typeof what === 'string') d.innerHTML = what; else { what.style.transform = ''; what.style.transition = ''; d.appendChild(what); } fx.appendChild(d); return d; }
  const pileSpot = (sel, s) => { const n = q(sel + ' .kit-back'), r = n ? rect(n) : { x: 0, y: 0, w: 54, h: 76 }; return { x: r.x + r.w / 2 - CW * s / 2, y: r.y + r.h / 2 - CH * s / 2, s }; };
  function say(line) { if (!line || st.fast) return; const d = doc.createElement('div'); d.className = 'gv-say'; d.textContent = line; d.style.right = L.W - L.foe.x + 14 + 'px'; d.style.top = L.foe.y + 30 + 'px'; fx.appendChild(d);
    const a = d.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none', offset: .08 }, { opacity: 1, transform: 'none', offset: .88 }, { opacity: 0, transform: 'none' }], { duration: 3600 }); a.onfinish = a.oncancel = () => d.remove(); }
  // ---- voice lines: the line that stands now (S.fight.voice.now, chosen by the rules) in a box beside the one who says it ----
  // The box takes no clicks and lies over nothing that is read or pressed. It always stands beside the speaker's picture, towards the
  // middle, never above the picture or across it: in the first free spot from the picture's head down. In a round so full that there is none it lies on the
  // enemy's pile or on the small cards of next round, at the very last on the foot of the nearest card, never on a number of the sum. It goes by itself after a few seconds
  // (SAY), which frees the ground again. While an action plays out it is hidden (the style
  // sheet does that, from .busy); what stands after the action shows when the screen is drawn again. A line in stars is a sound, not speech.
  // Over the sheet that ends the fight it stays readable: it lies above the veil, beside the sheet.
  const vox = doc.createElement('div'); vox.className = 'gv-vox'; gv.appendChild(vox);
  // A line lets every click through to what lies below it, so it is asked by place, not by hover, whether the pointer is on it: a line under the pointer stays.
  const on = { x: -1, y: -1 }, held = () => { const d = vox.firstChild, r = d && d.getBoundingClientRect(); return !!r && on.x >= r.left && on.x <= r.right && on.y >= r.top && on.y <= r.bottom; };
  gv.addEventListener('pointermove', e => { on.x = e.clientX; on.y = e.clientY; }, { passive: true }); gv.addEventListener('pointerleave', () => { on.x = on.y = -1; });
  const SAY = { widths: [300, 250, 210, 176, 148], step: 8, least: 4000, each: 60, most: 8500 };   // ms a line stands: `each` for a letter
  // A line that has a recording (ui/voices.js) is spoken from the moment it can be read. The box follows the voice: the line that is being spoken stands until it has been said, also when the
  // rules have none any more, and a newer one that waits for its turn shows when its turn comes. A newer line that is not spoken shows at once, and the older one is heard to its end.
  const WEIGHTY = new Set(['breaks', 'dies', 'wins', 'low', 'letgo', 'yield', 'fled']), heard = n => root.GameVoice && n && S.fight ? root.GameVoice.state(n.who === 'me' ? 'hero/' + S.me.hero : 'foe/' + S.fight.foe.id, n.text) : '';
  function voiceNow() { const F = S.fight, n = VOICE.on && F.voice && F.voice.now || null, V = root.GameVoice; if (!V) return n; clearTimeout(st.vhold);
    if (n && st.vsaid !== n && !(st.busy && st.over !== 'end')) { st.vsaid = n; V.say(n.who === 'me' ? 'hero/' + S.me.hero : 'foe/' + F.foe.id, n.text, F.voice.n < 2 || WEIGHTY.has(n.why) ? 'weighty' : ''); }
    const old = st.vshown; if (old && old !== n && VOICE.on && heard(old) === 'spoken' && (!n || st.vsaid !== n || heard(n) === 'waits')) { st.vhold = setTimeout(() => { if (S.fight && !st.left) voiceBox(); }, 150); return old; }
    if (!n || st.vsaid === n) st.vshown = n; return n; }
  function voiceBox() { const n = voiceNow(), top = st.over === 'end'; if (!n || !L || st.vgone === n) { if (st.vox) { vox.innerHTML = ''; st.vox = ''; } return; }
    // over a sheet the last word stands as long as the sheet does; else it goes by itself, counted from the moment it can be read
    if (!top && !st.busy && st.vfor !== n) { st.vfor = n; clearTimeout(st.vtime); st.vtime = setTimeout(function end() { if (held() || heard(n)) { st.vtime = setTimeout(end, 600); return; } const d = vox.firstChild; st.vgone = n; if (d && d.classList) d.classList.add('gone'); setTimeout(() => { if (st.vgone === n && S.fight && S.fight.voice && (S.fight.voice.now === n || st.vshown === n)) { vox.innerHTML = ''; st.vox = ''; } }, 700); }, clamp(1500 + SAY.each * n.text.length, SAY.least, SAY.most)); }
    const me = n.who === 'me', fig = L[n.who], none = !!(V && V.noFoe), R = foeRow(none), Ah = none ? null : foreGeo(R), sheet = top ? over.querySelector('.kit-sheet') : null, plates = me ? q('.gv-plates') : null;
    const key = [n.who, n.text, top, L.W, L.H, R.left, R.right, R.tail, R.fs, Ah && Ah.x, Ah && Ah.w, plates && plates.childElementCount, main.querySelectorAll('.gv-sum *').length].join('|'); vox.classList.toggle('top', top); if (key === st.vox) return; st.vox = key;
    const sound = /^\*.*\*$/.test(n.text), text = sound ? n.text.slice(1, -1) : '“' + n.text + '”', put = w => { vox.innerHTML = `<div class="gv-voice ${n.who}${sound ? ' snd' : ''}" style="max-width:${w}px">${K.esc(text)}</div>`; if (root.Sources) root.Sources.mark(vox); return vox.firstChild; };
    // Words set in two lines or more are shared out evenly between them (text-wrap: balance), and are then narrower than the box was allowed to be: the box closes round its longest line
    const snug = d => { const g = doc.createRange(); g.selectNodeContents(d); const l = [...g.getClientRects()]; if (l.length < 2) return; const k = d.offsetWidth / (d.getBoundingClientRect().width || 1), h = d.offsetHeight, w = Math.ceil((Math.max(...l.map(q => q.right)) - Math.min(...l.map(q => q.left))) * k), c = root.getComputedStyle(d), W = w + Math.ceil(parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) + parseFloat(c.borderLeftWidth) + parseFloat(c.borderRightWidth)) + 1;
      if (W < d.offsetWidth) { d.style.width = W + 'px'; if (d.offsetHeight !== h) d.style.width = ''; } };
    // what it must not lie on. `now`: never. `soft`: only when there is no free spot beside the picture: first the enemy's pile, then the small cards of next round
    const all = sel => [...gv.querySelectorAll(sel)].filter(x => !x.children.length || x.matches('.tk, .war')).map(rect).filter(r => r.w > 1 && r.h > 1), t = L.cards.top - 26, tall = k => CH * k + 34;
    const row = sheet ? [] : R.items.map(it => ({ x: it.x, y: t, w: it.w, h: tall(R.fs) })), now = sheet ? [rect(sheet)] : [...all('.gv-side *'), ...all('.gv-sum *'), ...all('.gv-top *'), ...[...gv.querySelectorAll('.gv-plates .gv-form')].map(rect) /* WOLFSKIN B: your form is read and pressed in every round, so your own line stands below its plate */];
    const pile = sheet ? [] : all('.gv-fdeck *'), next = sheet ? [] : [...R.preps.map(it => ({ x: it.px, y: t, w: it.bw, h: tall(it.pw / CW) })), ...all('.gv-foecards .spoil'), ...all('.gv-foecards .spoil *'), ...(Ah ? [{ x: Ah.x, y: t, w: Ah.w, h: Ah.h + 34 }] : []), ...(plates ? all('.gv-plates .btn.rel') : [])];
    const edge = me ? Math.round(Math.max(fig.x + fig.w, fig.field.x + fig.field.w)) + 16 : Math.round(Math.min(fig.x, fig.field.x)) - 16, froms = [edge];   // always at your own picture, for the moment it stands also over the plates of your Rite and your Ally: beside the plates it would seem to be the Ally who speaks
    const sizes = []; for (const w of SAY.widths) { const d = put(w); snug(d); const z = { m: w, w: Math.ceil(rect(d).w) + 1, h: d.offsetHeight }; if (!sizes.some(o => o.w === z.w)) sizes.push(z); }
    const y0 = Math.max(6, Math.min(fig.y + 24, L.cards.top + 4)), y1 = L.feet, gap = 8; let best = null;
    for (const bars of [[now, row, pile, next], [now, row, next], [now, row], [now]]) { const no = bars.flat(), low = !bars.includes(row) && !sheet; for (const z of sizes) froms.forEach((x, k) => { const l = me ? x : x - z.w; for (let y = y0; y + z.h <= y1; y += SAY.step) { if (l < 6 || l + z.w > L.W - 6 || no.some(r => r.x < l + z.w + gap && l < r.x + r.w + gap && r.y < y + z.h + gap && y < r.y + r.h + gap)) continue; const cost = (low ? y0 - y : y - y0) + .4 * z.h + 60 * k; if (!best || cost < best.cost) best = { cost, z, l, y }; if (!low) break; } }); if (best) break; }
    if (!best) { vox.innerHTML = ''; return; } const d = put(best.z.m); d.style.width = best.z.w + 'px'; d.style.left = best.l + 'px'; d.style.top = Math.round(best.y) + 'px'; }
  // A broken enemy (fight.js, A BROKEN ENEMY). Block the way: the chance on the plate falls at once. Let the enemy go: the fight ends at once.
  function blockWay() { if (st.busy || st.over || st.paused || !X.block(S)) return; const ev = S.fight.ev.slice(); hear(ev.find(e => e.t === 'block') || {}); render(); bump('.gv-effort'); bump('.gv-foe .mk.flight'); }
  function letGo() { if (st.busy || st.over || st.paused || !X.letGo(S)) return; K.tip.hide(); if (st.fast) return render(); flow(async R => { renderOver(); await fall(R, 'broke'); }); }

  // one event of the engine, shown. c: who is acting, the card that acts, the runner.
  const deedOf = (k, other) => { const D = k && X.CARDS[k.id]; return D && KINDS && (KINDS.strikes(KINDS.of(D)) || KINDS.HIT_BY_ID[D.id]) ? styleOf(D) : other; };   // the stroke of what stands on your side, if its card has one that strikes
  async function step(e, c) { const R = c.R, sg = K.signed, ic = K.icon, wait = ms => R.wait(ms * (c.q || 1)), fcard = c.actor === 'foe' && c.card ? c.card : null;
    const gk = e.t === 'guard' && c.actor === e.who ? defends(c.def) : null; if (e.t !== 'hit') hear(e, { tier: rank(c), actor: c.actor, style: gk });
    switch (e.t) {
      case 'hit': { const t = other(e.who);
        // the blow goes from the card over the battlefield to the frame of the one it is meant for (fight-fx.js); what it costs shows when it lands
        const blocked = !!e.guard && !e.body, src = c.card || (c.plate && q(c.plate)), more = !!src && c.struck === src, ms = Math.round((more ? 85 : fcard ? 125 : 105) * (c.q || 1)); c.struck = src; c.more = more; const hk = c.card ? styleOf(c.def) : c.hint || 'cut'; hear(e, { style: hk, tier: rank(c), ms }); c.did = true; stroke(hk, t, { tier: rank(c), blocked, ms, from: src ? rect(src) : null, tool: c.card ? toolOf(c.def, hk) : null }, c.def && c.def.name);
        if (c.card && !fcard && lets('push')) { R.anim(c.card, [{ translate: '0 0' }, { translate: e.who === 'me' ? '34px -8px' : '-44px 16px' }, { translate: '0 0' }], { duration: 200, easing: 'ease-out', fill: 'none', stays: true }); }
        await R.wait(ms);
        if (e.guard) { V[t].guard -= e.guard; bump(GRD(t)); }
        updSide(t); await wait(e.body ? (more ? 10 : 40) : more ? 60 : 110); break; }
      case 'lose': { const w = e.why; V[e.who].body -= e.n; if (e.who === 'foe') V.foe.lostNow += e.n;
        // a card of the enemy that answers your attack shows that it does
        if (w === 'counter' && e.who === 'me' && !hidden()) { const k = S.fight.foe.shown.find(x => X.def(x).counter && !x.gone), n = k && q(`.fc[data-fuid="${k.uid}"]`); if (n) flash(n, 'attack'); stroke(k ? styleOf(X.def(k)) : 'cut', 'me', { from: n ? rect(n) : null, ms: 110 }); await R.wait(110); }
        else if (LOSE_STROKE[w]) stroke(LOSE_STROKE[w], e.who, { ms: 60 });
        bump('.gv-fig-' + e.who, e.n); updSide(e.who); await wait(c.more ? 80 : 150); break; }
      case 'spared': V.me.body = 1; updSide('me'); await wait(160); break;
      case 'stead': V.me.body = e.n; updSide('me'); await wait(420); break;   // EXPANSION 4D (added line): somebody has died in your place
      case 'guard': V[e.who].guard += e.n; updSide(e.who); bump(GRD(e.who)); await wait(130); break;
      case 'broken': V[e.who].guard = Math.max(0, V[e.who].guard - e.n); updSide(e.who); await wait(130); break;
      case 'heal': V[e.who].body = Math.min(V[e.who].max, V[e.who].body + e.n); updSide(e.who); if (e.n) aside(c, 'heal', e.who, { tier: rank(c) }); await wait(140); break;
      case 'hex': { const v = V[e.who], was = v.hex; v.hex = c.times ? e.n : was + e.n; if (v.hex > was) aside(c, 'curse', e.who, { tier: rank(c) }); updSide(e.who); await wait(110); break; }
      case 'bleed': { const v = V[e.who], was = v.bleed; v.bleed = e.n; if (e.n > was) aside(c, 'bleed', e.who, { tier: rank(c) }); updSide(e.who); await wait(110); break; }
      case 'fear': aside(c, 'fear', 'foe', { tier: rank(c) }); V.foe.fear += e.n; updSide('foe'); await wait(110); break;
      case 'weak': aside(c, 'weaken', e.who); V[e.who].weak = Math.max(V[e.who].weak, e.n); updSide(e.who); await wait(110); break;
      case 'immune': break;
      case 'cut': aside(c, 'weaken', 'foe'); updSide('foe'); await wait(120); break;
      case 'stronger': aside(c, 'stronger', 'foe'); updSide('foe'); await wait(160); break;
      case 'effort': V.me.effort = Math.max(0, V.me.effort + e.n); swap('.gv-effort', effortHtml()); bump('.gv-effort'); await wait(120); break;
      case 'nerve': V.me.nerve = clamp(V.me.nerve + e.n, 0, S.me.nerveMax); swap('.gv-acts', actsHtml()); await wait(120); break;
      case 'coin': break;
      case 'doom': aside(c, 'doom', other(c.actor), { tier: rank(c) }); updSide(other(c.actor)); await wait(130); break;
      case 'power': updSide('me'); updSide('foe'); break;
      case 'stall': V.foe.stalled = true; swap('.gv-foecards', foeCardsHtml(false)); updSide('foe'); await wait(150); break;
      case 'spoiled': { swap('.gv-foecards', foeCardsHtml(false)); await wait(170); break; }
      case 'gone': case 'mended': layHand(); await wait(100); break;
      case 'oathbroken': break;
      case 'burden': { V.discard++; const B = X.CARDS[e.id]; if (B) { const p = fcard ? midOf(fcard) : beside(), g = carrier(K.card({ id: e.id }, S, { tips: false }), { x: p.x - CW * .2, y: p.y - CH * .2, s: .4 });           R.anim(g, [{ transform: tf({ x: p.x - CW * .2, y: p.y - CH * .2, s: .4 }), opacity: 0 }, { transform: tf({ x: p.x - CW * .2, y: p.y - CH * .2 - 14, s: .4 }), opacity: 1, offset: .25 }, { transform: tf(pileSpot('.gv-disc', .25)), opacity: .2 }], { duration: 520 }).then(() => { g.remove(); updPiles(); bump('.gv-disc'); }); } await wait(230); break; }
      case 'draw': { V.draw = Math.max(0, V.draw - 1); const F = S.fight, i = F.hand.findIndex(k => k.uid === e.uid); if (i < 0) break; if (!V.hand.includes(e.uid)) V.hand.push(e.uid); const H = layHand(), box = q('.gv-hand'), tmp = doc.createElement('div'); tmp.innerHTML = slotHtml(F.hand[i], i, H);
        const slot = tmp.firstElementChild, next = qa('.slot').find(n => F.hand.findIndex(k => k.uid === +n.dataset.uid) > i); box.insertBefore(slot, next || null); const from = pileSpot('.gv-draw', .25), dx = from.x + CW * .125 - (H.xs[i] + H.w / 2), dy = from.y + CH * .25 - (L.hand.y + CH);
        R.anim(slot.firstElementChild, [{ transform: `translate(${dx}px, ${dy}px) scale(.25)`, opacity: .2 }, { transform: `translate(0, 0) scale(${H.s})`, opacity: 1 }], { duration: 270, fill: 'none' }); const n = q('.gv-draw .t-label b'); if (n) n.textContent = V.draw; c.drew = true; await wait(62); break; }
      case 'shuffle': { const n = V.discard, a = pileSpot('.gv-disc', .25), b = pileSpot('.gv-draw', .25), k = clamp(n, 3, 7); V.draw += n; V.discard = 0;         for (let i = 0; i < k; i++) { const g = carrier(K.back(), a); R.anim(g, [{ transform: tf(a), opacity: 1 }, { transform: tf({ x: (a.x + b.x) / 2, y: a.y - 64 - i * 7, s: .25 }), opacity: 1 }, { transform: tf(b), opacity: .6 }], { duration: 330, delay: i * 38, easing: 'ease-in-out', fill: 'both' }).then(() => g.remove()); }
        await R.wait(330 + k * 38 - 70); updPiles(); bump('.gv-draw'); await wait(60); break; }
      case 'reveal': { V.noFoe = false; st.P = X.forecast(S); swap('.gv-foecards', foeCardsHtml(false)); swap('.gv-sum', sumHtml()); const fcs = qa('.fc'), d = q('.gv-fdeck .kit-back'), from = d ? rect(d) : null;
        fcs.forEach((n, i) => { const x = parseFloat(n.style.left); R.anim(n, [{ transform: from ? `translate(${from.x + from.w / 2 - x - CW / 2}px, ${from.y + from.h / 2 - L.cards.top - CH / 2}px) scale(.5)` : 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, delay: i * 80, fill: 'backwards' }); });
        updSide('me'); await R.wait(fcs.length ? 200 + 80 * (fcs.length - 1) : 0); break; }
      case 'delayed': st.P = X.forecast(S); swap('.gv-foecards', foeCardsHtml(false)); swap('.gv-sum', sumHtml()); await wait(170); break;   // an attack that comes a round later, or not at all
      // a broken enemy: it breaks, it is steady again, its way is blocked, it stays, a card holds it
      case 'breaks': updSide('foe'); if (!V.noFoe && !fcard && !S.fight.done && S.fight.round === V.round) { st.P = X.forecast(S); swap('.gv-foecards', foeCardsHtml(false)); swap('.gv-sum', sumHtml()); } bump('.gv-fig-foe'); await wait(420); break;
      case 'steady': updSide('foe'); await wait(300); break;
      case 'stays': await wait(260); break;
      case 'away': await wait(320); break;
      case 'held': await wait(200); break;
      case 'grew': stroke('stronger', 'foe'); updSide('foe'); await wait(220); break;
      case 'turned': say(e.line); bump('.gv-fig-foe'); await wait(520); break;
      case 'nothing': break;
      // EXPANSION 3B (added lines): a card held for the rent and given back, an enemy that gets up again, a voice that falls silent, a blow somebody else takes
      case 'rent': V.discard = Math.max(0, V.discard - 1); updPiles(); updSide('foe'); await wait(200); break;
      case 'rentback': V.discard += e.n; updPiles(); updSide('foe'); await wait(200); break;
      case 'upagain': V.foe.body = e.n; bump('.gv-fig-foe'); updSide('foe'); await wait(420); break;
      case 'silent': case 'learnt': st.P = X.forecast(S); swap('.gv-foecards', foeCardsHtml(false)); swap('.gv-sum', sumHtml()); updSide('foe'); await wait(200); break;
      case 'blowtaken': updSide('me'); await wait(160); break;
      case 'goad': st.P = X.forecast(S); swap('.gv-foecards', foeCardsHtml(false)); swap('.gv-sum', sumHtml()); await wait(170); break;   // one of the enemy's cards gave way to an attack
      case 'discarded': { const B = X.CARDS[e.id]; V.discard++; layHand(); updPiles(); await wait(150); break; }
      case 'oathmended': break;
      case 'stance': bump('.fxc.stance'); await wait(240); break;
      default: break; } }
  // a run of events that needs no card of its own: the start of a round, a new hand
  async function deal(R, ev) { const list = ev.slice(), r = list.findIndex(e => e.t === 'reveal'); let a = r; while (a > 0 && list[a - 1].t === 'guard' && list[a - 1].who === 'foe') a--; if (r > a) list.splice(a, 0, list.splice(r, 1)[0]);   // the enemy's cards are shown before their Guard stands
    const c = { R, actor: 'me', card: null, deal: true }; for (const e of list) { if (e.t === 'end') break; await step(e, c); } if (c.drew) await R.wait(160); }
  async function fall(R, how) { const who = how === 'dead' ? 'me' : how === 'yield' ? null : 'foe'; if (who) { const n = q('.gv-fig-' + who), dies = how === 'slain' || how === 'dead'; if (n) { n.classList.add(dies ? 'down' : 'fled'); } } if (root.GameSound && !st.fast) root.GameSound.fall(how, how === 'broke' && !!(S.fight.escaped || S.fight.spared)); await R.wait(who ? 560 : 120); }
  const fxOf = Kd => JSON.stringify(Kd.fx || []);
  function note(ev) { let fresh = false; for (const e of ev) { if (e.t === 'burden' && e.id === 'wound' && e.lasting) st.wounds++;
      if (e.t === 'spoiled') { const c = S.fight.foe.shown.find(k => k.id === e.id && k.gone && !st.spoiled[k.uid]); if (c) st.spoiled[c.uid] = true; }
      if (e.t === 'draw') { const c = S.fight.hand.find(k => k.uid === e.uid); if (c && X.def(c).tier >= 3 && X.def(c).type !== 'burden') { st.fresh[c.uid] = true; fresh = true; } } }
    if (fresh) st.timers.push(setTimeout(() => { st.fresh = {}; qa('.slot > .cw.offered').forEach(n => n.classList.remove('offered')); }, 3200)); }

  // ------------------------------------------------------------------------------------------------ what the player does
  const slotOf = uid => q(`.slot[data-uid="${uid}"]`);
  // A card that cannot be played says why, at the card: the note above it shows and the card shakes.
  function refuse(uid) { const slot = slotOf(uid); if (!slot || !slot.querySelector('.tag.why')) return; slot.classList.remove('no'); void slot.offsetWidth; slot.classList.add('no'); st.timers.push(setTimeout(() => { if (slot.isConnected) slot.classList.remove('no'); }, 2300)); }
  function landSpot() { const R = foeRow(V.noFoe), s = L.fs; if (L.lay === 'c') { const n = Math.max(1, st.played.length), T = tableGeo(n); return { x: T.xs[n - 1], y: L.cards.top + T.y + 20, s: T.s, table: true }; }
    return { x: Math.round(clamp(R.left - CW * s - 36, L.zone.l, L.XC - CW * s / 2)), y: L.cards.top + 14, s }; }
  // pal: { i, c, slot }, a card of the one who walks with you (F.friend): it begins at their plate, costs no Effort, and goes back to them
  function playCard(uid, pal) { const F = S.fight; if (st.busy || F.done || st.over || st.paused) return; const c = pal ? pal.c : F.hand.find(k => k.uid === uid); if (!c) return;
    if (F.ask) { if (pal) return; if (!mayPick(uid)) return; const i = st.sel.indexOf(uid); if (i >= 0) st.sel.splice(i, 1); else { if (st.sel.length >= F.ask.n) st.sel.shift(); st.sel.push(uid); } qa('.slot').forEach(n => n.classList.toggle('sel', st.sel.includes(+n.dataset.uid))); qa('.gv-hush').forEach(n => n.remove()); swap('.gv-ask', askHtml()); return; }
    const slot = pal ? pal.slot : slotOf(uid); if (!pal && X.refusal(S, c)) return refuse(uid);
    const Kd = X.def(c), cost = pal ? 0 : X.cost(S, c), cw = slot && slot.firstElementChild, r0 = cw ? rect(cw) : null, V0 = snap(), cut0 = F.turn.cut || 0, ncut0 = F.nx.cut || 0, shown0 = foeNow(), hid = hidden();
    wouldOff(); if (pal) X.friendPlay(S, pal.i); else X.play(S, uid); const ev = S.fight.ev.slice(), lit = S.fight.litany; st.played.push({ id: Kd.other ? Kd.id : c.id /* WOLFSKIN: the side that was up when it was played */, up: c.up, ed: c.ed }); note(ev);
    if (!S.fight.done) { const T = S.fight.turn, N = S.fight.nx; if ((T.cut || 0) > cut0) st.cuts.push({ name: Kd.name, n: T.cut - cut0 }); if ((N.cut || 0) > ncut0) st.cutsNext.push({ name: Kd.name, n: N.cut - ncut0 }); }
    if (st.fast || !cw) return render();
    hear({ t: 'play' }); flow(async R => { V = V0; V.me.effort = Math.max(0, V.me.effort - cost); V.hand = V.hand.filter(u => u !== uid); swap('.gv-effort', effortHtml());
      // the card leaves the hand, flies to the middle and lands
      const from = { x: r0.x, y: r0.y, s: r0.w / CW }, land = landSpot(), g = carrier(cw, from); cw.classList.remove('playable', 'lit'); slot.remove(); layHand();
      await R.run(g, [{ transform: tf(from) }, { transform: tf({ x: land.x - CW * land.s * .06, y: land.y - CH * land.s * .06 - 10, s: land.s * 1.12 }), offset: .72, easing: 'ease-in' }, { transform: tf(land) }], { duration: 220 });
      if (lit !== V.litany) { V.litany = lit; const mk = q('.gv-me .marks'); if (mk) { mk.innerHTML = marksHtml('me', V.me); fitMarks(mk); } bump('.gv-lit'); }
      // what it does
      const c2 = { R, actor: 'me', card: g, def: Kd, times: /"hexTimes"/.test(fxOf(Kd)) }; let ended = null;
      const cutAt = byCard() ? ev.findIndex(e => e.t === 'foeplay') : -1, mine = cutAt < 0 ? ev : ev.slice(0, cutAt), theirs = cutAt < 0 ? [] : ev.slice(cutAt), answer = async () => { if (!theirs.length || ended) return; const r = await foeActs(R, theirs, shown0, hid); updSide('me'); updSide('foe'); if (r.ended) await fall(R, r.ended); };
      await showOwn(c2, mine.some(e => e.t === 'hit'));
      for (const e of mine) { if (e.t === 'play') continue; if (e.t === 'end') { ended = e.how; break; } await step(e, c2); }
      updSide('me'); updSide('foe'); await R.wait(c2.drew ? 100 : 50);
      // and it goes: to the discard pile, or out of the fight
      const out = pal || X.has(Kd, 'once') || X.has(Kd, 'used'); if (pal) swapPlates(false);
      if (out) { await R.run(g, [{ transform: tf(land), opacity: 1 }, { transform: tf({ x: land.x, y: land.y - 34, s: land.s }), opacity: 0 }], { duration: 210, easing: 'ease-in' }); }
      else if (ended || R.skip) g.remove();
      else if (land.table) { g.remove(); swap('.gv-foecards', foeCardsHtml(V.noFoe)); }   // on the table the card stays where it landed, until the round ends
      else { g.classList.add('late'); const a = g.animate([{ transform: tf(land), opacity: 1 }, { transform: tf(pileSpot('.gv-disc', .25)), opacity: .25 }], { duration: 230, easing: 'ease-in', fill: 'forwards' }), gone = () => { g.remove(); bump('.gv-disc'); }; a.finished.then(gone, gone); return answer(); }
      if (g.isConnected && out) g.remove(); if (ended) return fall(R, ended); await answer(); }); }
  // The enemy's cards happen. Each card that has something to do comes forward in the colour of its kind, what it does goes from the card to where
  // it lands (step), and the card goes to the enemy's pile; then the next. A click or Space ends the showing at once (R.stop): what is
  // shown afterwards is the state the rules computed before any of this began. In a round played card by card a card goes back to its place and is dimmed.
  const byCard = () => !!((S.fight.terms || {}).exchange), foeNow = () => S.fight.foe.shown.map(c => ({ uid: c.uid, id: c.id, gone: !!c.gone, acted: !!c.acted }));
  async function foeActs(R, A, shown0, hid) { const one = byCard(), fcs = qa('.fc'), used = {}, quick = one ? 1 : [1, 1, .74, .58][Math.min(3, shown0.filter(k => !k.gone).length)], c = { R, actor: 'me', card: null, q: quick }; let cur = null, ended = null, acted = 0;
    const FWD = 'translate(-52px, 30px) scale(1.1)', pile = q('.gv-fdeck .kit-back'), fd = pile ? rect(pile) : null;
    const retire = async (n, from) => { n.classList.remove('acting'); if (one) { if (from) await R.run(n, [{ transform: from, opacity: 1 }, { transform: 'none', opacity: .5 }], { duration: 170, easing: 'ease-in' }); n.classList.add('done'); const l = n.querySelector('.xnext'); if (l) l.remove(); V.acted.push(+n.dataset.fuid); return; } n.classList.add('gone'); const x = parseFloat(n.style.left), s = parseFloat(n.parentNode.style.getPropertyValue('--fs')) || L.fs;
      await R.run(n, [{ transform: from || 'none', opacity: 1 }, { transform: fd ? `translate(${fd.x + fd.w / 2 - x - CW * s / 2}px, ${fd.y + fd.h / 2 - L.cards.top - CH * s / 2}px) scale(.22)` : 'translate(46px, -12px) scale(.9)', opacity: 0 }], { duration: 190 * quick, easing: 'ease-in' }); if (fd) bump('.gv-fdeck'); };
    // what happens once the enemy's cards are done: the Wound of a heavy round, Hex, a Doom that falls due, what your own cards answer with
    const after = e => (e.t === 'burden' && e.lasting) || (e.t === 'lose' && ['hex', 'doom', 'punish', 'line'].includes(e.why)) || e.t === 'turned';
    const strikes = i => { for (let j = i + 1; j < A.length && A[j].t !== 'foeplay' && !after(A[j]); j++) if (A[j].t === 'hit') return true; return false; };   // does the card at i hit
    for (const e of A) { if (e.t === 'end') { ended = e.how; break; }
      if (cur && after(e)) { await retire(cur, FWD); cur = c.card = null; c.def = null; c.did = false; }
      if (e.t === 'foeplay') { hear(e); if (cur) await retire(cur, FWD); const i = shown0.findIndex((k, j) => !used[j] && !k.gone && !k.acted && k.id === e.id), D = X.CARDS[e.id]; used[i] = true; cur = fcs[i] || null; c.actor = 'foe'; c.card = cur; c.def = D; c.did = false; c.times = D ? /"hexTimes"/.test(fxOf(D)) : false;
        // a card that only raises Guard did so when the round began: it has nothing left to do and goes
        if (cur && !one && !hid && !cur.querySelector('.x3-veil') /* EXPANSION 3A */ && D && !(D.fx || []).some(x => x[0] !== 'guard')) { await retire(cur); cur = c.card = null; continue; }
        const hid0 = hid; if (cur && cur.querySelector('.x3-veil')) hid = true;   // EXPANSION 3A: a hidden card is turned over when it is played
        if (cur) { acted++; cur.style.zIndex = 70; cur.style.setProperty('--kc', KC[D && D.type] || KC.attack); cur.classList.add('acting'); if (hid) { await R.run(cur, [{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: 90, easing: 'ease-in' }); cur.innerHTML = K.card({ id: e.id }, S, { side: 'foe', tips: false }); }
          await R.run(cur, [{ transform: hid ? 'scaleX(0)' : 'none' }, { transform: FWD }], { duration: 200 * quick }); await R.wait(70 * quick); if (one || !defends(D)) await showOwn(c, strikes(A.indexOf(e))); } hid = hid0; continue; }   // its Guard, and the stroke of it, came when the round began
      await step(e, c); }
    if (cur) await retire(cur, FWD); return { ended, acted }; }
  function endRound() { const F = S.fight; if (st.busy || F.done || F.ask || st.over || st.paused) return; const V0 = snap(), shown0 = foeNow(), hand0 = F.hand.map(c => c.uid), hid = hidden();
    X.endRound(S); const ev = S.fight.ev.slice(); note(ev); st.cuts = st.cutsNext.map(c => ({ name: `${c.name}, played last round`, n: c.n })); st.cutsNext = []; if (st.fast) { st.played = []; return render(); }
    flow(async R => { V = V0; const r = ev.findIndex(e => e.t === 'reveal'); let b = r < 0 ? ev.length : r; while (b > 0 && ev[b - 1].t === 'guard' && ev[b - 1].who === 'foe') b--; if (b > 0 && ev[b - 1].t === 'burden' && !ev[b - 1].lasting && ev[b - 1].id === 'weariness') b--;
      const A = ev.slice(0, b), B = ev.slice(b), fcs = qa('.fc'), { ended, acted } = await foeActs(R, A, shown0, hid); if (ended) return fall(R, ended);
      await R.wait(!acted && !V.foe.stalled && !shown0.some(k => k.acted) ? 260 : 80);   // nothing came forward: a short stop, so that the round is not over unseen
      // the table is cleared: what is left of the hand goes to the discard pile, the enemy's cards go back
      const keep = S.fight.hand.map(k => k.uid), leave = hand0.filter(u => !keep.includes(u)), to = pileSpot('.gv-disc', .25);
      leave.forEach((u, i) => { const s = slotOf(u), cw = s && s.firstElementChild; if (!cw) return; const r0 = rect(cw), from = { x: r0.x, y: r0.y, s: r0.w / CW }, g = carrier(cw, from); s.remove(); R.anim(g, [{ transform: tf(from), opacity: 1 }, { transform: tf(to), opacity: .2 }], { duration: 210, delay: i * 22, easing: 'ease-in', fill: 'both' }).then(() => g.remove()); });
      fcs.forEach(n => { if (!n.classList.contains('gone')) R.anim(n, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate(46px, -12px) scale(.9)' }], { duration: 220, easing: 'ease-in' }); }); qa('.prep, .ahead').forEach(n => R.anim(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 }));
      await R.wait(200 + leave.length * 22); st.played = [];
      // the next round
      if (S.fight.done) return fall(R, S.fight.done);
      render(rewind(B)); await deal(R, B); }, true); }
  function nerve() { const F = S.fight; if (st.busy || F.done || F.ask || st.over || st.paused || S.me.nerve < 1 || !F.hand.length) return; const hand0 = F.hand.map(c => c.uid);
    if (!X.nerve(S)) return; const ev = S.fight.ev.slice(); note(ev); if (st.fast) return render();
    flow(async R => { const to = pileSpot('.gv-disc', .25); swap('.gv-acts', actsHtml());       hand0.forEach((u, i) => { const s = slotOf(u), cw = s && s.firstElementChild; if (!cw) return; const r0 = rect(cw), from = { x: r0.x, y: r0.y, s: r0.w / CW }, g = carrier(cw, from); s.remove(); R.anim(g, [{ transform: tf(from), opacity: 1 }, { transform: tf(to), opacity: .2 }], { duration: 240, delay: i * 30, easing: 'ease-in', fill: 'both' }).then(() => g.remove()); });
      await R.wait(250 + hand0.length * 30); render(rewind(ev)); await deal(R, ev); if (S.fight.done) await fall(R, S.fight.done); }); }
  // an answer to a card's question: what it does is shown as the card's own effects are
  function pick(uid) { const F = S.fight; if (st.busy || !F.ask || F.ask.do !== 'pick') return; const V0 = snap(), cut0 = F.turn.cut || 0, Kd = X.def(F.ask.card), shown0 = foeNow(), hid = hidden(); if (!X.choose(S, [uid])) return; st.sel = []; st.over = null; const ev = S.fight.ev.slice(); note(ev);
    if (!S.fight.done && (S.fight.turn.cut || 0) > cut0) st.cuts.push({ name: Kd.name, n: S.fight.turn.cut - cut0 }); if (st.fast) return render();
    flow(async R => { V = V0; qa('.gv-ask, .gv-hush').forEach(n => n.remove()); gv.classList.remove('askhand'); renderOver(); layHand(); const c = { R, actor: 'me', card: null, hint: styleOf(Kd) }; let ended = null; const cutAt = byCard() ? ev.findIndex(e => e.t === 'foeplay') : -1; for (const e of cutAt < 0 ? ev : ev.slice(0, cutAt)) { if (e.t === 'end') { ended = e.how; break; } await step(e, c); } updSide('me'); updSide('foe'); await R.wait(c.drew ? 100 : 50); if (!ended && cutAt >= 0) { ended = (await foeActs(R, ev.slice(cutAt), shown0, hid)).ended; updSide('me'); updSide('foe'); } if (ended) await fall(R, ended); }); }
  function choose() { const F = S.fight; if (st.busy || !F.ask || st.sel.length !== F.ask.n) return; if (F.ask.do === 'pick') return pick(st.sel[0]); const uids = st.sel.slice(); if (!X.choose(S, uids)) return; st.sel = []; if (st.fast) return render();
    flow(async R => { const to = pileSpot('.gv-disc', .25); qa('.gv-ask, .gv-hush').forEach(n => n.remove()); gv.classList.remove('askhand');
      uids.forEach((u, i) => { const s = slotOf(u), cw = s && s.firstElementChild; if (!cw) return; const r0 = rect(cw), from = { x: r0.x, y: r0.y, s: r0.w / CW }, g = carrier(cw, from); s.remove(); R.anim(g, [{ transform: tf(from), opacity: 1 }, { transform: tf(to), opacity: .2 }], { duration: 240, delay: i * 30, easing: 'ease-in', fill: 'both' }).then(() => g.remove()); });
      layHand(); await R.wait(260 + uids.length * 30); }); }
  function giveUp() { if (st.busy || !X.yieldNow(S)) { st.over = null; return renderOver(); } st.over = null; render(); }
  function leave() { if (st.left) return; st.left = true; const how = S.fight.done; destroy(); if (o.onEnd) o.onEnd(how); }
  function character() { if (!o.onCharacter || st.busy || st.paused) return; if (st.drag) endDrag(false, true); K.tip.hide(); o.onCharacter(); }
  function act(what) { if (/^pick:/.test(what)) return pick(+what.slice(5)); switch (what) { case 'end': return endRound(); case 'nerve': return nerve(); case 'choose': return choose(); case 'yes': return giveUp(); case 'leave': return leave(); case 'character': return character();
      case 'letgo': return letGo(); case 'block': return blockWay();
      case 'yield': case 'draw': case 'discard': case 'foedeck': if (!st.busy) { st.over = what; K.tip.hide(); renderOver(); } } }

  // ------------------------------------------------------------------------------------------------ a card carried to the field
  // A card is played by a click, or by carrying it from the hand onto the field and letting go there. While it is carried the field shows that
  // it takes the card; let go anywhere else and the card goes back to its place. A card that cannot be played can be lifted, but the field
  // refuses it: it goes back and says why. Only the card's transform changes while it moves: one write a frame, no layout.
  function startDrag(e, slot) { const uid = +slot.dataset.uid, c = S.fight.hand.find(k => k.uid === uid), cw = slot.firstElementChild; if (!c || !cw) return;
    st.drag = { uid, slot, cw, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false, over: false, raf: 0, id: e.pointerId, can: !X.refusal(S, c), name: X.def(c).name };
    root.addEventListener('pointermove', onMove, true); root.addEventListener('pointerup', onUp, true); root.addEventListener('pointercancel', onCancel, true); }
  function lift() { const d = st.drag, m = /matrix\(([^)]+)\)/.exec(root.getComputedStyle(d.cw).transform || ''), p = m ? m[1].split(',').map(Number) : [1, 0, 0, 1, 0, 0]; d.s = p[0] || 1; d.tx = p[4] || 0; d.ty = p[5] || 0; d.on = true; d.b = gv.getBoundingClientRect();
    K.tip.off = true; gv.classList.add('dragging'); d.slot.classList.add('drag'); d.cw.style.transition = 'none'; d.cw.style.transform = `translate(${d.tx}px, ${d.ty}px) scale(${d.s})`; drop.classList.toggle('cant', !d.can); drop.classList.remove('over');
    drop.children[0].textContent = `Let go here to play ${d.name}`; drop.children[1].textContent = `${d.name} cannot be played now`; }
  // Let go here, the card is played. x, y: the place on the screen's own scale; dy: how far it was carried, up is less than 0
  const onField = (x, y, dy) => y < L.htop + 24 && y > 0 && x > 0 && x < L.W && dy < -44;
  function moveDrag() { const d = st.drag; if (!d) return; d.raf = 0; const dx = (d.x - d.x0) / L.z, dy = (d.y - d.y0) / L.z; d.cw.style.transform = `translate(${d.tx + dx}px, ${d.ty + dy}px) scale(${d.s})`;
    const y = (d.y - d.b.top) / L.z, x = (d.x - d.b.left) / L.z, over = onField(x, y, dy); if (over !== d.over) { d.over = over; drop.classList.toggle('over', over); } }
  const onMove = e => { const d = st.drag; if (!d || e.pointerId !== d.id) return; d.x = e.clientX; d.y = e.clientY; if (!d.on) { if (Math.hypot(d.x - d.x0, d.y - d.y0) < 7) return; lift(); } e.preventDefault(); if (!d.raf) d.raf = root.requestAnimationFrame(moveDrag); };
  const onUp = e => { const d = st.drag; if (!d || e.pointerId !== d.id) return; if (d.on) { if (d.raf) { root.cancelAnimationFrame(d.raf); moveDrag(); } st.dragged = now(); } endDrag(d.on && d.over); if (d.tap && !d.on) { st.swallow = now(); playCard(d.uid); } };
  const onCancel = e => { const d = st.drag; if (d && e.pointerId === d.id) endDrag(false); };
  // play: it was let go over the field. at_once: without the way back (the screen is about to be drawn again).
  function endDrag(play, at_once) { const d = st.drag; if (!d) return; st.drag = null; root.removeEventListener('pointermove', onMove, true); root.removeEventListener('pointerup', onUp, true); root.removeEventListener('pointercancel', onCancel, true); if (d.raf) root.cancelAnimationFrame(d.raf);
    if (!d.on) return; gv.classList.remove('dragging'); drop.classList.remove('over'); K.tip.off = st.busy;
    const home = () => { d.cw.style.transition = ''; d.cw.style.transform = ''; d.slot.classList.remove('drag', 'back'); };
    if (at_once || !d.cw.isConnected) return home();
    if (play && d.can && !st.busy && !st.paused) { d.slot.classList.remove('drag'); return playCard(d.uid); }   // it flies on from where it was let go
    d.slot.classList.add('back'); d.cw.style.transition = `transform .2s ${EASE}`; d.cw.style.transform = ''; st.timers.push(setTimeout(() => { home(); if (play && !d.can && gv.isConnected && !st.busy) refuse(d.uid); }, 210)); }

  // ------------------------------------------------------------------------------------------------ listening
  // A press while something plays skips it. While your own card is flying the press also counts: the next card is played or picked up, the round
  // ends. While the enemy plays it only skips, so that no round ends by accident. The click that belongs to the press does nothing else. The
  // second press of a double click only skips as well: the card beside the one just played has slid under the pointer by then.
  const own = () => !gv.classList.contains('turning') && !S.fight.done;
  // A quick hand has let go again before the flight was over: that was a click, or a card thrown onto the field, and both play the card.
  function press(e, uid) { let up = null; const seen = v => { if (v.pointerId === e.pointerId) { up = v; root.removeEventListener('pointerup', seen, true); } }; root.addEventListener('pointerup', seen, true);
    st.next = () => { root.removeEventListener('pointerup', seen, true); if (up) { const b = gv.getBoundingClientRect(); if (Math.hypot(up.clientX - e.clientX, up.clientY - e.clientY) < 12 || onField((up.clientX - b.left) / L.z, (up.clientY - b.top) / L.z, (up.clientY - e.clientY) / L.z)) playCard(uid); return; } const s = slotOf(uid); if (s) { startDrag(e, s); if (st.drag) st.drag.tap = true; } }; }
  const onDown = e => { if (st.paused) return; const was = st.down, twice = was && now() - was.t < 320 && Math.hypot(e.clientX - was.x, e.clientY - was.y) < 10; st.down = { t: now(), x: e.clientX, y: e.clientY };
    if (st.busy && st.run) { st.swallow = now(); st.next = null; if (own() && !twice && e.button === 0) { const s = e.target.closest('.slot'), d = e.target.closest('[data-do]'), what = d && !d.disabled && d.dataset.do; if (s) press(e, +s.dataset.uid); else if (what) st.next = () => act(what); }
      st.run.stop(); e.preventDefault(); e.stopPropagation(); return; } st.swallow = 0;
    const s = e.target.closest && e.target.closest('.slot'); if (s && e.button === 0 && !st.drag && !st.over && !S.fight.done && !S.fight.ask && main.contains(s)) startDrag(e, s); };
  const onClick = e => { if (st.paused) return; if (st.swallow) { const late = now() - st.swallow > 700; st.swallow = 0; if (!late) { e.preventDefault(); e.stopPropagation(); return; } } if (st.dragged) { const late = now() - st.dragged > 500; st.dragged = 0; if (!late) { e.preventDefault(); e.stopPropagation(); return; } }
    if (st.busy) return; const t = e.target, d = t.closest('[data-do]'); if (d) { if (!d.disabled) act(d.dataset.do); return; }
    if (st.over) { const cl = t.closest('[data-close]'); if (cl && st.over !== 'end' && (cl.dataset.close !== 'veil' || t === cl)) { st.over = null; renderOver(); } return; } const s = t.closest('.slot'); if (s) playCard(+s.dataset.uid); };
  const onKey = e => { if (!gv.isConnected || covered() || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return;
    if (st.drag && st.drag.on) { if (e.key === 'Escape') endDrag(false); e.preventDefault(); return; }
    if (st.busy) { const skip = e.key === ' ' || e.key === 'Enter' || e.key === 'Escape', c = own() && /^[1-9]$/.test(e.key) && S.fight.hand[+e.key - 1]; if (!st.run || !(skip || c)) return; e.preventDefault(); if (e.repeat) return;
      st.next = c ? () => playCard(c.uid) : e.key === ' ' && own() ? endRound : null; st.run.stop(); return; }
    if (st.over) { if ((e.key === 'Escape' || (st.over === 'foedeck' && (e.key === 'e' || e.key === 'E'))) && st.over !== 'end') { st.over = null; renderOver(); } return; }
    if (/^[1-9]$/.test(e.key)) { const c = S.fight.hand[+e.key - 1]; if (c) playCard(c.uid); } else if (S.fight.ask && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) choose(); } else if (e.key === ' ' && !e.repeat) { e.preventDefault(); endRound(); } else if (e.key === 'e' || e.key === 'E') { e.preventDefault(); act('foedeck'); } else if (e.key === 'n' || e.key === 'N') nerve(); else if (e.key === 'b' || e.key === 'B') blockWay(); else if ((e.key === 'c' || e.key === 'C') && o.onCharacter) { e.preventDefault(); character(); } };
  let sizing = 0; const onSize = () => { clearTimeout(sizing); sizing = setTimeout(() => { if (!gv.isConnected) return; if (st.busy && st.run) st.run.stop(); else render(); }, 90); };
  // What the pointer is on lights what belongs to it: a Wind-up card and the card it prepares light each other, and a plate beside the sum
  // lights the card it comes from. A card of the hand that rises under the Effort lifts the Effort above itself (and above its note).
  const lightOff = () => { for (const n of qa('.fc.on, .prep.on')) n.classList.remove('on'); };
  function liftEffort(slot) { const ef = q('.gv-effort'); let lift = 0;
    if (ef && slot && !st.busy && !st.drag && !S.fight.ask && !S.fight.done) { const x = parseFloat(slot.style.left) + slot.offsetWidth / 2; const off = x - L.effort.cx, half = CW * L.hand.hz / 2 + 6 + ef.offsetWidth / 2; if (off < half && off > -half - 92) { const why = slot.querySelector('.tag.why'); lift = L.lift + (why && why.offsetHeight ? Math.round(why.offsetHeight * L.hand.hz) + 16 : 0); } }
    st.lift = lift; if (ef) { ef.style.setProperty('--lift', lift + 'px'); ef.classList.toggle('up', lift > 0); } }
  // A card of the hand under the pointer shows what it would do to the enemy at once, were it played now: the part of the enemy's Health that
  // would go is marked on the bar, with its number, and the enemy's Guard in the middle row shows what would be left of it. Nothing is drawn anew.
  function wouldOff() { for (const n of qa('.gv-side .bar > b.would')) n.remove(); for (const n of qa('.gv-side .lose.would, .gv-sum .tk.fgrd.would')) { n.classList.remove('would'); const t = n.classList.contains('tk') ? n.querySelector('.n') : n; if (t && n.dataset.was != null) t.innerHTML = n.dataset.was; delete n.dataset.was; } }
  function would(slot) { wouldOff(); const F = S.fight; if (!slot || st.busy || !F || F.done || F.ask || !X.previewPlay) return; if (slot.querySelector && (slot.matches('.covered') || slot.querySelector('.covered'))) return; const c = slot.dataset.uid ? slot : slot.querySelector('[data-uid]'), k = c && F.hand.find(h => String(h.uid) === c.dataset.uid), w = k && X.previewPlay(S, k.uid); if (!w) return;
    const lost = w.body[0] - w.body[1], bar = q('.gv-foe .bar'), ls = q('.gv-foe .barnum .lose'), max = Math.max(1, V.foe.max), pc = n => Math.max(0, Math.min(100, 100 * n / max));
    if (lost > 0 && bar) { bar.insertAdjacentHTML('beforeend', `<b class="would" style="left:${pc(w.body[1])}%;width:${pc(lost)}%"></b>`); if (ls) { ls.dataset.was = ls.innerHTML; ls.innerHTML = num('−' + lost) + (w.body[1] <= 0 ? ' slain' : w.breaks ? ' breaks' : ''); ls.classList.add('would'); } }
    if (w.guard[0] !== w.guard[1]) { const g = q('.gv-sum .tk.fgrd'), n = g && g.querySelector('.n'); if (n) { g.dataset.was = n.innerHTML; n.textContent = w.guard[1]; g.classList.add('would'); } }
    // and what the card would cost you at once: its own price in Health, and what the enemy's Counter takes for each hit
    const mine = w.me ? w.me[0] - w.me[1] : 0, mbar = q('.gv-me .bar'), mls = q('.gv-me .barnum .lose'), mmax = Math.max(1, V.me.max), mp = n => Math.max(0, Math.min(100, 100 * n / mmax));
    // (the bar already shows, at its right end, what the round would take if it ended now: the card's price is marked to the left of that part, in the Health you would still have)
    const fl = st.P && !hidden() && !byCard() ? Math.min(V.me.body, st.P.taken || 0) : 0, m0 = Math.max(0, w.me[1] - fl), m1 = Math.max(m0, Math.max(0, w.me[0] - fl));
    if (mine > 0 && mbar) { mbar.insertAdjacentHTML('beforeend', `<b class="would" style="left:${mp(m1 > m0 ? m0 : w.me[1])}%;width:${mp(m1 > m0 ? m1 - m0 : mine)}%"></b>`); if (mls) { mls.dataset.was = mls.innerHTML; mls.innerHTML = num('−' + mine) + (w.me[1] <= 0 ? ' kills you' : w.counter >= mine ? ' Counter' : ' at once'); mls.classList.add('would'); } } }
  const onOver = e => { const t = e.target; if (!t || !t.closest) return; const fc = t.closest('.fc.wind'), pr = t.closest('.prep'), ch = t.closest('.fxc[data-fxuid]'), sl = t.closest('.slot'), on = (sel) => { const n = q(sel); if (n) n.classList.add('on'); };
    lightOff(); if (fc) on(`.prep[data-puid="${fc.dataset.fuid}"]`); if (pr) on(`.fc[data-fuid="${pr.dataset.puid}"]`); if (ch) on(`.fc[data-fuid="${ch.dataset.fxuid}"]`);
    if (sl !== st.hov) { st.hov = sl; liftEffort(sl); would(sl); } };
  const onOut = e => { if (!e.relatedTarget || !main.contains(e.relatedTarget)) { lightOff(); if (st.hov) { st.hov = null; liftEffort(null); would(null); } } };
  const onDragStart = e => e.preventDefault();   // the browser's own dragging of pictures and text has no place here
  gv.addEventListener('pointerdown', onDown, true); gv.addEventListener('click', onClick, true); gv.addEventListener('dragstart', onDragStart); main.addEventListener('mouseover', onOver); main.addEventListener('mouseout', onOut); doc.addEventListener('keydown', onKey); root.addEventListener('resize', onSize);
  // The page has laid something of its own over the fight (pause(true)), or taken it away again (pause(false)): a paused fight takes no keys and no clicks.
  // ==== RITES AND ALLIES ON THE FIELD (The Stone Rite; the rules are in fight.js under "RITES AND ALLIES") ======================================
  // What stands on the field beside you has plates of its own, beside your figure and level with the enemy's cards: your Rite, and under it your
  // Ally. A plate says everything without the pointer: the name, what it does each round, how far it is from Ripe, what releasing it would do
  // now, and what this round would do to it as the round stands. The Rite is released with the button on its plate or with R: that is no card.
  // The enemy's row keeps clear of the plates. An Ally of the enemy and a Rite of the enemy are cards of the enemy's row: the tag of the card
  // carries the Health or the rounds left, and the meter under the card of next round says what ends it.
  const fieldOf = () => { try { return X.field ? X.field(S) : null; } catch (e) { return null; } };
  const sayFx = t => K.rich(String(t || ''), { tips: false }), fieldDef = k => X.def({ id: k.id, up: k.up });
  const plateGeo = Lg => { const x = Math.round(Math.max(Lg.me.x + Lg.me.w, Lg.me.field.x + Lg.me.field.w)) + 14, w = Lg.W < 1700 ? 262 : 286; const free = Lg.XC - 187 >= x + w + 14, low = Math.max(Lg.sum.y - 12, free ? Lg.nameY + 15 : 0);   // down to your Health bar, where the round's sum leaves that ground free
    return { x, y: Lg.cards.top, w, h: low - Lg.cards.top }; };
  { const layout0 = layout; layout = function () { const Lg = layout0(), Fd = fieldOf(); Lg.plates = null; if (Fd && (Fd.rite || Fd.ally || S.fight.friend || formHere() /* WOLFSKIN */)) { Lg.plates = plateGeo(Lg); if (!(Fd.rite || Fd.ally || S.fight.friend)) Lg.plates.w = Lg.W < 1700 ? 206 : 218; Lg.cards.limit = Math.max(Lg.cards.limit, Lg.plates.x + Lg.plates.w + 14); } return Lg; }; }
  const plateRow = (k, t, cls) => t ? `<div class="row${cls ? ' ' + cls : ''}"><span class="t-label k">${k}</span><span class="v">${sayFx(t)}</span></div>` : '';
  // live: the plates stand as the round stands, with what the round would do to them. While something plays they are drawn without that.
  function ritePlate(Fd, live) { const F = S.fight, R = Fd.rite, Kd = fieldDef(R), says = Kd.says || {}, P = live && !hidden() ? st.P : null, fate = P && P.field ? P.field.rite : null, idle = !!F.done || !!F.ask;
    const stones = `<span class="cnt">${Array.from({ length: R.at }, (_, i) => `<i${i < R.n ? ' class="on"' : ''}></i>`).join('')}</span>`;
    const state = R.ripe ? `<b class="ripe"${K.tip('ripe')}>${K.icon('ripe')}Ripe</b>` : `<span class="t-label state"${K.tip('ripe')}>${stones}<span>Ripe in ${num(R.left)} ${R.left === 1 ? 'round' : 'rounds'}</span></span>`;
    const rows = plateRow('Each round', says.each) + (R.ripe ? plateRow('Release now', says.ripe, 'now') : plateRow('Release now', says.released, 'now') + plateRow('When Ripe', says.ripe, 'later'));
    // only what threatens the Rite is said here. When it is Ripe says the line above; why it cannot be released opens from the button
    const fc = fate === 'breaks' ? `<div class="fate bad"${K.tip({ h: 'Your Rite breaks', i: 'rite', k: 'If the round ended now', t: ['An attack of the enemy takes Health from you this round. Your Rite is broken when the round ends: it goes to your discard pile and does nothing.', R.can ? 'You can release it first.' : 'It is not Ripe, and the enemy attacks: it cannot be released this round. It stands if your Guard blocks every attack.'], words: ['rite'] })}>${K.icon('rite')}<span>Breaks when this round ends</span></div>` : '';
    const why = !R.can && !idle ? K.tip({ h: 'Release', i: 'rite', t: 'It is not Ripe, and the enemy attacks this round: it cannot be released now.' }) : '';
    return `<div class="gv-rite law${R.ripe ? ' ripe' : ''}${fate === 'breaks' ? ' breaking' : ''}"><div class="head"><span class="t-label what"${K.tip('rite')}>${K.icon('rite')}Your Rite</span>${state}</div><i class="pic" data-of="${R.id}"></i>
      <div class="t-name${Kd.name.length > 18 ? ' long' : ''}"${K.tip({ card: R.id, up: !!R.up })}>${K.esc(Kd.name)}</div>${rows}${fc}
      <span class="relw"${why}>${K.btn('Release<small class="key">R</small>', { quiet: !R.ripe, cls: 'rel', attrs: 'data-do="release"', off: idle || !R.can })}</span></div>`; }
  function allyPlate(Fd, live) { const A = Fd.ally, Kd = fieldDef(A), says = Kd.says || {}, P = live && !hidden() ? st.P : null, falls = !!(P && P.field && P.field.allyFalls), lose = P && P.field ? Math.min(A.body, P.field.ally || 0) : 0;
    const hp = `<span class="hp"${K.tip({ h: 'Your Ally’s Health', i: 'body', k: `${A.body} of ${A.max}`, t: ['Damage of the enemy’s attacks that your Guard does not block is taken from this Health before yours.', lose ? (falls ? 'If the round ended now, your Ally would fall.' : `If the round ended now, your Ally would lose ${lose} Health.`) : null] })}>${K.icon('body')}<span class="bnum">${A.body} / ${A.max}</span>${lose ? `<small class="lose">${falls ? 'falls' : num('−' + lose)}</small>` : ''}</span>`;
    return `<div class="gv-ally law${falls ? ' breaking' : ''}"><i class="pic" data-of="${A.id}"></i><div class="head"><span class="t-label what"${K.tip('ally')}>${K.icon('ally')}Your Ally</span>${hp}</div>
      <div class="t-name${Kd.name.length > 18 ? ' long' : ''}"${K.tip({ card: A.id, up: !!A.up })}>${K.esc(Kd.name)}</div>${K.bar(A.body, A.max, { me: 1, lose })}${plateRow('Each round', Fd.rite && says.eachRite ? says.eachRite : says.each)}${says.also ? `<div class="row also"><span class="v">${sayFx(says.also)}.</span></div>` : ''}</div>`; }
  // Somebody who walks with you and has cards of their own (S.fight.friend, an Ordeal): their cards stand on their plate, each a button. Under the pointer a card is shown whole.
  function friendPlate(f) { const F = S.fight, left = Math.max(0, f.plays - f.used), done = !!F.done, row = (k, i) => { const Kd = X.def({ id: k.id, up: k.up }), no = X.friendNo(S, i), first = K.lines(String(X.text ? X.text({ id: k.id, up: k.up, uid: -1 }, S) : Kd.text || '').split('\n')[0], { tips: false });
      return `<button type="button" class="palc${no ? ' off' : ''}${k.out ? ' out' : ''}" data-do="friend:${i}"${no || done ? ' aria-disabled="true"' : ''}${K.tip({ card: k.id, up: !!k.up })}><b>${K.esc(Kd.name)}</b>${k.out ? '<i>played</i>' : first ? `<span>${first}</span>` : ''}</button>`; };
    const say = f.rest ? 'plays no card in this fight' : !f.l.length ? null : left ? `may play ${num(left)} ${left === 1 ? 'card' : 'cards'}` : 'has played';
    return `<div class="gv-friend law${left && f.l.length && !f.rest ? '' : ' spent'}"><div class="head"><span class="t-label what">${K.icon('companion')}${K.esc(f.name)}</span>${say ? `<span class="t-label state">${say}</span>` : ''}</div>${f.l.length ? `<div class="palcs">${f.l.map(row).join('')}</div>` : `<div class="row"><span class="v">${K.esc(f.name)} has learned no card yet.</span></div>`}${f.learns ? `<div class="row also"><span class="v">${f.got ? `Learned in this fight: ${K.esc(X.def(f.got).name)}.` : `${K.esc(f.name)} learns the first new ${sayFx('**' + f.of.charAt(0).toUpperCase() + f.of.slice(1) + '**')} card you play.`}</span></div>` : ''}</div>`; }
  const platesHtml = live => { const Fd = fieldOf(); if (!Fd || !(Fd.rite || Fd.ally || S.fight.friend || formHere()) || !L) return ''; const P = L.plates = L.plates || plateGeo(L); return `<div class="gv-plates${P.w < 280 ? ' narrow' : ''}" style="left:${P.x}px;top:${P.y}px;width:${P.w}px">${formHere() ? formPlate(live) : ''}${Fd.rite ? ritePlate(Fd, live) : ''}${Fd.ally ? allyPlate(Fd, live) : ''}${S.fight.friend ? friendPlate(S.fight.friend) : ''}</div>`; };
  // Where the plates are taller than their room they are set closer, then their words run on behind their headings, then what is said of an Ally
  // shortens. What your Rite does each round, and what releasing it does, always stands there: a picture never takes the room of words.
  // Returns whether the enemy's row has to make room for them anew.
  function swapPlates(live) { const old = q('.gv-plates'), html = platesHtml(live); if (old) old.remove(); if (!html) return false; main.insertAdjacentHTML('beforeend', html); const box = q('.gv-plates'), P = L.plates; let moved = false;
    if (L.cards.limit < P.x + P.w + 14) { L.cards.limit = P.x + P.w + 14; moved = true; }
    for (const cls of ['tight', 'flow', 'tiny', 'least']) if (box.offsetHeight > P.h) box.classList.add(cls); fieldPics(box, P);
    if (box.offsetTop + box.offsetHeight > L.sum.y - 8 && L.zone.l < P.x + P.w + 14) { L.zone.l = P.x + P.w + 14; swap('.gv-sum', sumHtml()); fitFx(); }   // the plates of the round's effects keep to the right of them
    return moved; }
  // Your Ally and your Rite stand there with their picture, as large as the room beside the enemy's cards allows: over the plate, or small beside its words. The picture is the first thing to go where the room is short.
  function fieldPics(box, P) { for (const at of [...box.querySelectorAll('.gv-ally .pic'), ...box.querySelectorAll('.gv-rite .pic')]) { const id = at.dataset.of, A = at.parentNode, w = A.clientWidth - 14, free = P.h - box.offsetHeight - 10;
    const put = (cls, W, H) => { A.classList.add(cls); at.innerHTML = K.plate('card', id, W, H); if (at.querySelector('.kit-plate.none') || box.offsetHeight > P.h + 1) { A.classList.remove(cls); at.innerHTML = ''; return false; } K.paint(at); return true; };
    if (A.classList.contains('gv-rite')) { const F = A.querySelector('.fate, .relw'), h = Math.max(74, Math.min(94, F.offsetTop - at.nextElementSibling.offsetTop - 2)); if (!box.classList.contains('tiny')) put('side', Math.round(h * .8), h); }   // under its head, beside its name and what it does
    else if (!(free >= 104 && !box.classList.contains('tiny') && put('over', w, Math.min(free, Math.round(w * .92)))) && !box.classList.contains('tiny')) put('side', 78, 98); } }
  { const render0 = render; render = function (pre) { if (!S.fight) return; render0(pre); if (swapPlates(!st.busy)) swap('.gv-foecards', foeCardsHtml(V.noFoe)); voiceBox(); }; }
  // with an Ally at your side, an attack that takes none of your Health may still have taken the Ally's: the round's sum says so
  // The Guard that your Rite and your Ally give when the round ends stands on your Guard token as "+n", as the Guard of a Stance does: without it the
  // row would not add up (the enemy deals 25, your Guard 0, you lose 21). Counted on a copy of the fight, once for each forecast.
  const fieldMemo = { P: null, n: 0 };
  function fieldGuardNow() { if (fieldMemo.P === st.P) return fieldMemo.n; fieldMemo.P = st.P; fieldMemo.n = 0; const F = S.fight; if (!st.P || F.done || !(F.rite || F.ally) || !X.fieldDeeds) return 0;
    try { const C = X.clone(S); X.fieldDeeds(C); fieldMemo.n = Math.max(0, C.fight.me.guard - F.me.guard); } catch (e) { fieldMemo.n = 0; } return fieldMemo.n; }
  const fieldGuardFrom = () => { const F = S.fight, a = []; if (F.rite) a.push('your Rite'); if (F.ally) a.push('your Ally'); return a.join(' and '); };
  { const sumHtml0 = sumHtml; sumHtml = function () { let h = sumHtml0(); const n = fieldGuardNow();
      if (n) h = h.replace(/(<span class="tk grd)( quiet)?("[^>]*><b>.*?<span class="n">\d+)(?:<i class="stp">\+(\d+)<\/i>)?/, (m, a, quiet, b, st0) => `${a}${b}<i class="stp${st0 ? '' : ' fld'}">+${n + (+st0 || 0)}</i>`);
      return h; }; }
  { const guardTip0 = guardTip; guardTip = function (a) { const T = guardTip0(a), n = a === 'me' ? fieldGuardNow() : 0; if (!n) return T; const g = Math.max(0, S.fight.me.guard);
      return Object.assign({}, T, { rows: (T.rows || []).concat([[`From ${fieldGuardFrom()}, when you end the round`, K.signed(n)]]), sum: ['Your Guard when the enemy’s cards take effect', String(g + n)], t: [G('guard')] }); }; }
  { const stanceGuardTip0 = stanceGuardTip; stanceGuardTip = function (T) { const R = stanceGuardTip0(T), n = fieldGuardNow(), sg = stanceGuard(); return n && sg ? Object.assign({}, R, { sum: [R.sum[0], String(Math.max(0, S.fight.me.guard) + n + sg)] }) : R; }; }
  { const lossTip0 = lossTip; lossTip = function () { const T = lossTip0(), f = st.P && st.P.field; if (!f || !(f.ally > 0)) return T; return Object.assign({}, T, { t: [`Your Ally takes ${f.ally} of what the enemy deals before you do${f.allyFalls ? ', and falls' : ''}.`].concat(T.t || []) }); }; }
  // the enemy's side: the tag of an Ally says its Health, the tag of a Rite its rounds, and the card a Ripe Rite plays stands as the card of next round
  // the Health of the enemy's Ally, as a bar across the head of its card: what is left and what there was. to: what a card under the pointer would leave
  function allyBar(n, max, to) { const left = to == null ? n : Math.max(0, to);
    return headBar(left, max, n - left, `${K.icon('body')}<span>${to == null ? left : num(left)} / ${max}</span>`, { h: 'The Ally’s Health', i: 'body', k: `${n} of ${max}`, t: ['Your attacks take this Health before the enemy’s. With none left, the Ally falls.'] }); }
  { const foeTags0 = foeTags; foeTags = function (c, Kd) { const f = S.fight.foe, t = (word, spec) => `<span${K.tip(spec)}>${word}</span>`; if (Kd.ally && c.fell) return [{ html: 'Fallen', cls: 'grey' }]; if (c.gone || f.stalled) return foeTags0(c, Kd);
      if (Kd.ally && f.ally) return [{ html: allyBar(V.foeAlly != null ? V.foeAlly : f.ally.body, f.ally.max), cls: 'ally' }];
      if (Kd.ripePlays) { const Fd = fieldOf(), r = Fd && Fd.foeRite; if (r && r.uid === c.uid) return [{ html: t(`Ripe in ${plural(Math.max(1, r.left), 'round')}`, 'foe:ripe'), cls: r.left <= 1 ? 'red' : '' }]; }   // short enough to stand between the two corner marks of the card
      return foeTags0(c, Kd); }; }
  { const spoilHtml0 = spoilHtml; spoilHtml = function (c, Kd) {
      let un = null; try { un = Kd.until && X.until ? X.until(S, c) : null; } catch (e) { un = null; } if (!un || un.what !== 'health') return spoilHtml0(c, Kd);
      // in the last round of an enemy's Rite the meter stands under the card that would follow it: that card is then not played
      const done = !!(c.gone && st.spoiled[c.uid]), need = un.need, lost = Math.max(0, V.foe.lostNow || 0), have = done ? need : Math.min(lost, need), end = c.ripens && Kd.ripePlays ? 'not played' : 'gone';
      const said = done ? 'Stopped' : `<b>${num(have)} of ${num(need)}</b> damage stops it`;
      const tip = { h: 'Stays', i: 'hourglass', k: done ? 'Stopped' : `${have} of ${need} this round`, t: [done ? null : `If the enemy loses ${need} Health or more this round, this card is ${end}.`, done ? null : `The enemy has lost ${lost} Health this round. The count starts again next round.`, !done && un.stayed ? `This card has stayed for ${plural(un.stayed, 'round')}.` : null, G('stays')] };
      return `<span class="spoil${done ? ' done' : ''}" data-suid="${c.uid}"${K.tip(tip)}><span class="meter"><i style="width:${Math.round(100 * have / Math.max(1, need))}%"></i></span><span class="sl">${said}</span></span>`; }; }
  { const foeRow0 = foeRow; foeRow = function (none) { const R = foeRow0(none), Fd = hidden() ? null : fieldOf(), r = Fd && Fd.foeRite; if (r && r.left <= 1) for (const it of R.items) if (it.c.uid === r.uid && it.prep && X.CARDS[r.plays]) { it.prep = r.plays; it.ripeNext = true; } return R; }; }
  { const prepHtml0 = prepHtml; prepHtml = function (it) { if (!it.ripeNext) return prepHtml0(it); const f = S.fight.foe, c = it.c, live = !c.gone && !f.stalled, stopped = !!(c.gone && st.spoiled[c.uid]), lab = live ? 'Next round' : stopped ? 'Stopped' : 'Not played';
      const tip = live ? { h: 'Played next round', i: 'hourglass', t: [`${X.def(c).name} is Ripe when this round ends. It is then gone, and the enemy plays this card next round.`, 'It does not come if you end the Rite this round.'] } : { h: lab, t: 'The enemy does not play this card next round.' };
      return `<div class="prep${live ? '' : ' off'}" data-puid="${c.uid}" style="left:${it.px}px;width:${it.bw}px;--ps:${it.pw / CW}"><span class="t-label plab"${K.tip(tip)}>${lab}</span><div class="pc" style="height:${Math.round(CH * it.pw / CW)}px">${K.card({ id: it.prep }, S, { side: 'foe', cls: live ? '' : 'struck' })}</div>${spoilHtml(c, it.Kd)}</div>`; }; }
  // what the engine says of the field while something plays
  const flashPlate = (sel, cls) => { const n = q(sel); if (!n || st.fast || (st.run && st.run.skip)) return; n.classList.remove('act', 'no'); void n.offsetWidth; n.classList.add(cls || 'act'); };
  { const bump0 = bump; bump = function (sel, n) { if (sel === '.gv-disc' && st.afield) { st.afield = false; return; } return bump0(sel, n); }; }   // a card that went to the field did not go to the discard pile
  { const step0 = step; step = async function (e, c) { const R = c.R, wait = ms => R.wait(ms * (c.q || 1));
      switch (e.t) {
        case 'rite': case 'ally': { swapPlates(false); const sel = e.t === 'rite' ? '.gv-rite' : '.gv-ally', n = q(sel), g = c.card;
          if (g && g.isConnected && n && !st.fast && !R.skip) { const r = rect(n), s = Math.min(.5, r.w / CW); st.afield = true; await R.run(g, [{ opacity: 1 }, { transform: tf({ x: r.x + r.w / 2 - CW * s / 2, y: r.y, s }), opacity: 0 }], { duration: 200, easing: 'ease-in' }); g.remove(); }
          flashPlate(sel); await wait(120); return; }
        case 'ritedeed': c.hint = deedOf(e, 'stone'); c.plate = '.gv-rite'; flashPlate('.gv-rite'); await wait(110); return;
        case 'allydeed': c.hint = deedOf(e, 'bite'); c.plate = '.gv-ally'; flashPlate('.gv-ally'); await wait(110); return;
        case 'riteecho': c.hint = deedOf(e, 'stone'); c.plate = '.gv-rite'; flashPlate('.gv-rite'); await wait(110); return;
        case 'ritecount': case 'ripen': swapPlates(false); if (e.ripe) flashPlate('.gv-rite'); await wait(e.ripe ? 220 : 60); return;
        case 'ritebroken': flashPlate('.gv-rite', 'no'); await wait(320); swapPlates(false); return;
        case 'friend': return;
        case 'friendlearns': swapPlates(false); flashPlate('.gv-friend'); await wait(140); return;
        case 'release': c.hint = deedOf(e, 'stone'); c.plate = '.gv-rite'; flashPlate('.gv-rite'); await wait(170); swapPlates(false); return;
        case 'allyhit': if (e.who === 'me') { swapPlates(false); flashPlate('.gv-ally', 'no'); }
          else { V.foeAlly = e.left; swap('.gv-foecards', foeCardsHtml(false)); } await wait(140); return;
        case 'allyfell': case 'allyleft': if (e.who === 'me') { flashPlate('.gv-ally', 'no'); await wait(200); swapPlates(false); }
          else { V.foeAlly = 0; swap('.gv-foecards', foeCardsHtml(false)); await wait(200); } return;
        case 'allyheal': swapPlates(false); await wait(80); return;
        case 'foeripe': await wait(120); return; }
      return step0(e, c); }; }
  // what the second expansion's cards do, while it plays out
  const X2EV = new Set('prepared windspoiled forbid blessed pledge pledgekept pledgebroken trap return'.split(' '));
  { const step0 = step;
    // a card goes into your hand from your discard pile
    const back = (R, uid) => { const F = S.fight, i = F.hand.findIndex(k => k.uid === uid), box = q('.gv-hand'); if (i < 0 || !box || q(`.slot[data-uid="${uid}"]`)) return; if (!V.hand.includes(uid)) V.hand.push(uid); V.discard = Math.max(0, V.discard - 1); const H = layHand(), tmp = doc.createElement('div'); tmp.innerHTML = slotHtml(F.hand[i], i, H);
      const slot = tmp.firstElementChild, next = qa('.slot').find(n => F.hand.findIndex(k => k.uid === +n.dataset.uid) > i), from = pileSpot('.gv-disc', .25); box.insertBefore(slot, next || null); updPiles();
      R.anim(slot.firstElementChild, [{ transform: `translate(${from.x + CW * .125 - (H.xs[i] + H.w / 2)}px, ${from.y + CH * .25 - (L.hand.y + CH)}px) scale(.25)`, opacity: .2 }, { transform: `translate(0, 0) scale(${H.s})`, opacity: 1 }], { duration: 270, fill: 'none' }); };
    step = async function (e, c) { const R = c.R, wait = ms => R.wait(ms * (c.q || 1)), name = id => K.esc(X.CARDS[id] ? X.CARDS[id].name : '');
      if (X2EV.has(e.t)) hear(e, { tier: rank(c), actor: c.actor });
      switch (e.t) {
        case 'prepared': updSide('me'); await wait(130); return;
        case 'windspoiled': updSide('me'); await wait(120); return;
        case 'forbid': updSide('foe'); await wait(120); return;
        case 'forbidden': return;
        case 'blessed': { const n = q(`.slot[data-uid="${e.uid}"] .cw`); if (n && !st.fast) { n.classList.remove('blessing'); void n.offsetWidth; n.classList.add('blessing'); } await wait(60); return; }
        case 'pledge': updSide('me'); await wait(110); return;
        case 'pledgekept': updSide('me'); await wait(240); return;
        case 'pledgebroken': updSide('me'); await wait(200); return;
        case 'trap': { const D = X.CARDS[e.id], k = D && KINDS ? KINDS.of(D) : 'rope'; updSide('me'); stroke(KINDS && KINDS.own(D) ? 'strew' : k, 'foe', { tier: D ? D.tier || 0 : 0 }); c.hint = D && KINDS && KINDS.HIT_BY_ID[D.id] || k; await wait(260); return; }
        case 'return': back(R, e.uid); await wait(130); return;
        case 'lent': updSide('me'); await wait(130); return;
        case 'called': return; }
      return step0(e, c); }; }
  { const snap0 = snap; snap = function () { const v = snap0(), A = S.fight.foe.ally; v.foeAlly = A ? A.body : null; return v; }; }
  // releasing the Rite: by the button on its plate, or with R
  function releaseRite() { const F = S.fight; if (st.busy || F.done || F.ask || st.over || st.paused || !F.rite) return; if (X.releasable(S)) return flashPlate('.gv-rite', 'no');
    const V0 = snap(); wouldOff(); X.release(S); const ev = S.fight.ev.slice(); note(ev); if (st.fast) return render();
    flow(async R => { V = V0; const c = { R, actor: 'me', card: null }; let ended = null; for (const e of ev) { if (e.t === 'end') { ended = e.how; break; } await step(e, c); } updSide('me'); updSide('foe'); await R.wait(c.drew ? 100 : 50); if (ended) await fall(R, ended); }); }
  function friendCard(i) { const F = S.fight, f = F && F.friend, k = f && f.l[i], n = q('.gv-friend'); if (!k || !n || st.busy || F.done || F.ask || st.over || st.paused) return; if (X.friendNo(S, i)) return flashPlate('.gv-friend', 'no');
    const b = n.querySelectorAll('.palc')[i], r = rect(b || n), s = Math.min(.42, r.w / CW), slot = doc.createElement('div'); K.tip.hide(); slot.className = 'palslot'; slot.style.cssText = `position:absolute;left:${r.x + r.w / 2 - CW * s / 2}px;top:${r.y - 20}px;width:${CW}px;height:${CH}px;transform:scale(${s});transform-origin:0 0;z-index:7;pointer-events:none`;
    slot.innerHTML = `<div class="cw">${K.card({ id: k.id, up: k.up }, S)}</div>`; main.appendChild(slot); playCard(-1, { i, c: { uid: -1, id: k.id, up: k.up, friend: true }, slot }); if (slot.isConnected) slot.remove(); }
  { const act0 = act; act = function (what) { return what === 'release' ? releaseRite() : /^friend:/.test(what) ? friendCard(+what.slice(7)) : act0(what); }; }
  const onRiteKey = e => { if (!gv.isConnected || covered() || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return; if ((e.key === 'r' || e.key === 'R') && !st.busy && !st.over && S.fight.rite) { e.preventDefault(); releaseRite(); } };
  doc.addEventListener('keydown', onRiteKey);
  { const destroy0 = destroy; destroy = function () { doc.removeEventListener('keydown', onRiteKey); destroy0(); }; }
  // ANIMATIONS (added block): the list of them can be opened over the fight, which takes no keys and clicks meanwhile
  if (root.Anims) { root.Anims.enter(b => pause(b), () => { gv.classList.toggle('no-pulse', !lets('pulse')); gv.classList.toggle('no-glow', !lets('glow')); }); const destroy0 = destroy; destroy = function () { root.Anims.leave(); destroy0(); }; }
  // the pointer on the button shows what releasing would do to the enemy, as the pointer on a card of the hand does
  // An Ally of the enemy under a card of your hand, or under the Release control: the tag of its card shows what would be left of its Health,
  // as the enemy's bar shows what would be left of the enemy's.
  { const wouldOff0 = wouldOff; wouldOff = function () { wouldOff0(); for (const n of qa('.gv-foecards .tag.would')) { n.classList.remove('would'); if (n.dataset.was != null) n.innerHTML = n.dataset.was; delete n.dataset.was; } }; }
  function wouldAlly(w) { const A = S.fight && S.fight.foe.ally, n = q('.gv-foecards .tag.ally'); if (!w || !w.ally || !A || !n || w.ally[0] === w.ally[1]) return; n.dataset.was = n.innerHTML;
    n.innerHTML = allyBar(w.ally[0], A.max, w.ally[1]); n.classList.add('would'); }
  { const would0 = would; would = function (slot) { would0(slot); const F = S.fight; if (!slot || st.busy || !F || F.done || F.ask || !F.foe.ally || !X.previewPlay) return;
      const c = slot.dataset.uid ? slot : slot.querySelector('[data-uid]'), k = c && F.hand.find(h => String(h.uid) === c.dataset.uid); let w = null; try { w = k && X.previewPlay(S, k.uid); } catch (e) { w = null; } wouldAlly(w); }; }
  { const would1 = would; would = function (slot) { would1(slot); const F = S.fight, l = qa('.gv-foecards .tag.falter:not(.met)'); if (!slot || !l.length || st.busy || !F || F.done || F.ask || !X.previewPlay) return;
      const c = slot.dataset.uid ? slot : slot.querySelector('[data-uid]'), k = c && F.hand.find(h => String(h.uid) === c.dataset.uid); let w = null; try { w = k && X.previewPlay(S, k.uid); } catch (e) { w = null; } const off = w && w.body ? w.body[0] - w.body[1] : 0; if (!(off > 0)) return;
      for (const n of l) { const box = n.closest('[data-fuid]'), it = box && F.foe.shown.find(x => String(x.uid) === box.dataset.fuid); if (!it) continue; n.dataset.was = n.innerHTML; n.innerHTML = falterTag(it, X.def(it), off); n.classList.add('would'); } }; }
  const onRiteOver = e => { const b = e.target && e.target.closest ? e.target.closest('[data-do="release"]') : null; if (!!b === !!st.relHov) return; st.relHov = !!b; wouldOff(); if (!b || st.busy) return; let w = null; try { w = X.previewRelease(S); } catch (x) { w = null; } if (!w || !w.can) return;
    const lost = w.body[0] - w.body[1], bar = q('.gv-foe .bar'), ls = q('.gv-foe .barnum .lose'), max = Math.max(1, V.foe.max), pc = n => Math.max(0, Math.min(100, 100 * n / max));
    if (lost > 0 && bar) { bar.insertAdjacentHTML('beforeend', `<b class="would" style="left:${pc(w.body[1])}%;width:${pc(lost)}%"></b>`); if (ls) { ls.dataset.was = ls.innerHTML; ls.innerHTML = num('−' + lost) + (w.body[1] <= 0 ? ' slain' : ''); ls.classList.add('would'); } }
    if (w.guard[0] !== w.guard[1]) { const g = q('.gv-sum .tk.fgrd'), n = g && g.querySelector('.n'); if (n) { g.dataset.was = n.innerHTML; n.textContent = w.guard[1]; g.classList.add('would'); } } wouldAlly(w); };
  main.addEventListener('mouseover', onRiteOver); main.addEventListener('mouseout', e => { if (st.relHov && (!e.relatedTarget || !main.contains(e.relatedTarget))) { st.relHov = false; wouldOff(); } });

  // EXPANSION 3A begin: The Long Winter on this screen (the rules are in fight.js, the block of the same name) =================================
  // Hidden cards of the enemy lie face down in its row and are turned over when the enemy plays them; the sum of the round says that it does not count them. The law of an enemy
  // is the first plate under its Health. A Frozen card says so above its head. Gear with a button has it under your piles, beside what else is yours.
  function faceDown(c) { return !!(c && c.veil && !c.gone && !c.acted) && !hidden(); }
  const unseen = () => S.fight.foe.shown.filter(faceDown).length;
  const plainly = f => { const F = S.fight, all = F.foe.shown; if (!unseen()) return f(); F.foe.shown = all.filter(c => !faceDown(c)); try { return f(); } finally { F.foe.shown = all; } };   // what a hidden card does is never read out of a forecast
  { const foeCard0 = foeCard; foeCard = function (it, B) { if (!faceDown(it.c) || S.fight.foe.stalled) return foeCard0(it, B); return `<span class="x3-veil"${K.tip({ h: 'Hidden card', i: 'hidden', t: ['The enemy plays this card this round. You see it when it is played.', 'What it does is not counted in the numbers below.'] })}>${K.back()}<span class="say"><span class="t-label">${K.icon('hidden')}Hidden</span><span>You see this card when the enemy plays it.</span></span></span>`; }; }
  { const effects0 = effects; effects = function () { return plainly(effects0); }; }
  { const sumHtml0 = sumHtml; sumHtml = function () { const n = S.fight.done || S.fight.foe.stalled ? 0 : unseen(); if (!n || !st.P) return sumHtml0(); const q0 = '<i class="x3-q">+?</i>', T = document.createElement('div'); T.innerHTML = sumHtml0(); const atk = T.querySelector('.tk.atk'), res = T.querySelector('.tk.res');
      for (const k of [atk, res]) if (k) { const x = k.querySelector('b > .n'); if (x) { if (/^\D*$/.test(x.textContent)) x.textContent = '0'; x.insertAdjacentHTML('beforeend', q0); } k.classList.remove('quiet'); } return T.innerHTML; }; }
  // what stops the great blow of the Bear: one single hit, with the meter at the place of every Spoil number
  { const spoilHtml0 = spoilHtml; spoilHtml = function (c, Kd) { const need = Kd.spoilBlow && X.spoilBlowAt ? X.spoilBlowAt(S, c) : 0; if (!need) return spoilHtml0(c, Kd); const done = !!(c.gone && st.spoiled[c.uid]), best = Math.min(need, (S.fight.turn || {}).bestHit || 0);
      return `<span class="spoil${done ? ' done' : ''}" data-suid="${c.uid}"${K.tip({ h: 'What stops it', i: 'spoil', k: done ? 'Spoiled' : `Best single hit: ${best} of ${need}`, t: [`One single hit that takes ${need} Health or more from the enemy this round stops this card. Several smaller hits do not count together.`, done ? null : 'Damage that the enemy’s Guard blocks does not count, and neither do Hex and Bleed.'].filter(Boolean) })}><span class="meter"><i style="width:${Math.round(100 * (done ? need : best) / need)}%"></i></span><span class="sl">${done ? 'Stopped' : `<b>${num(best)} of ${num(need)}</b> in one hit stops it`}</span></span>`; }; }
  // the law of the enemy, as the first plate under it
  { const marks0 = marks; marks = function (a, v) { const out = marks0(a, v), F = S.fight, W = X.law && !F.done ? X.law(S) : null;
      if (a === 'foe') { if (W && (X.FOES[F.foe.id] || {}).hungers) { const i = out.findIndex(m => /rage:/i.test(m.full || '')); if (i >= 0) out.splice(i, 1); }   // its hunger is its Rage
        if (W && W.short != null) out.unshift({ ic: W.icon, tone: W.hot ? 'bad' : '', full: `${K.esc(W.name)}: ${K.esc(W.short).replace(/\+?\d+/g, '<b>$&</b>')}`, short: `${K.esc(W.name)}: ${K.esc(W.short).replace(/\+?\d+/g, '<b>$&</b>')}`, tip: { h: W.name, i: W.icon, foe: true, k: 'The rule of this enemy', t: [W.now, W.text].filter(Boolean).map(t => t.replace(/\[(\d+)\]/g, '**$1**')) } }); return out; }
      const add = (ic, tone, full, tip) => out.push({ ic, tone, full, short: full, tip }), nm = c => `<i class="nw">${K.esc(X.def(c).name)}</i>`, N = F.freeze || 0, T = F.turn || {};
      for (const b of F.banked3 || []) add('hourglass', 'good', `Next round: ${nm(b.k)} for 0 Effort`, { card: b.k.id, up: !!b.k.up, t: 'You have put this card by. It comes back to your hand when next round begins, and costs 0 Effort in that round.' });
      if (N) add('effort', 'bad', `Next round: <b class="neg">${N}</b> more ${N === 1 ? 'card becomes' : 'cards become'} Frozen`, { h: 'Frozen', i: 'effort', t: ['The leftmost cards in your hand become Frozen when next round begins.', G('frozen')] });
      if (T.keepHand) add('card', 'good', 'Your hand stays for next round', { h: 'Your hand stays', i: 'card', t: 'The cards in your hand stay in your hand when this round ends.' });
      if (T.thin) add('body', 'bad', `Each card you play costs you <b class="neg">${T.thin}</b> Health`, { h: 'Thin ice', i: 'body', t: `Each time you play a card this round, you lose ${T.thin} Health.` });
      if (T.capHit) add('guard', '', `No attack deals more than <b>${T.capHit}</b> this round`, { h: 'A limit on every attack', i: 'guard', t: `Until this round ends, no single attack deals more than ${T.capHit} damage, yours or the enemy’s.` });
      return out; }; }
  { const slotHtml0 = slotHtml; slotHtml = function (c, i, H) { const h = slotHtml0(c, i, H); if (!c.frost && !c.coal && !(c.warm && c.warm[0] === S.fight.round)) return h; const T = document.createElement('div'); T.innerHTML = h; const cw = T.querySelector('.cw'); if (!cw) return h; const say = c.frost ? `<span class="x3-frost"${K.tip({ h: 'Frozen', i: 'effort', k: 'Costs 1 Effort more', t: [G('frozen')] })}>Frozen <b>+1</b></span>` : `<span class="x3-frost warm"${K.tip({ h: 'Costs less Effort', i: 'effort', t: 'A card or a piece of gear has made this card cheaper.' })}>Cheaper</span>`; cw.insertAdjacentHTML('beforeend', say); return T.innerHTML; }; }
  // the card the enemy would eat if the round ended now is named in its law; the pictures of your gear with a button stand under your piles
  const slotIcon = s => ({ hand: 'hand', body: 'mail', charm: 'charm', pack: 'pack', feet: 'feet', off: 'guard' })[s] || 'pack';
  function toolsHtml() { const l = X.tools && S.me && S.me.gear ? X.tools(S) : []; if (!l.length || !L) return ''; const idle = st.busy || !!S.fight.done || !!S.fight.ask, y = L.piles.y + 176, room = L.H - 10 - y - 16, n = l.length, r2 = Math.ceil(n / 2);
    const fit = (rows, least) => { const h = Math.min(34, Math.floor((room - 5 * (rows - 1)) / rows)); return h >= least ? h : 0; }, h1 = fit(n, 24), h2 = fit(r2, 28), bh = h1 || h2 || 34, way = h1 ? '' : h2 ? ' two' : ' tiles';   // one under the other; two beside each other; or symbols only
    const one = t => { const G0 = (root.Run && root.Run.D.gear || {})[t.id] || {}, off = !!t.why || idle; return `<button class="x3-tool${off ? ' off' : ''}${t.used ? ' used' : ''}" data-do="use:${t.id}"${off ? ' aria-disabled="true"' : ''} style="height:${bh}px"${K.tip({ h: t.name, i: slotIcon(G0.slot), k: t.each === 'round' ? (t.used ? 'Used this round' : 'Once in every round, for no Effort') : t.used ? `Used in round ${t.used}` : 'Once in a fight, for no Effort', t: [t.text.replace(/\[(\d+)\]/g, '**$1**'), t.why && !t.used && !S.fight.ask ? t.why : null].filter(Boolean) })}>${K.icon(slotIcon(G0.slot))}${way === ' tiles' ? '' : `<span>${K.esc(t.name.replace(/^The /, ''))}</span>`}</button>`; };
    return `<div class="x3-tools${way}" style="left:${L.piles.x}px;top:${y}px;width:190px"><span class="t-label">Gear to use</span>${l.map(one).join('')}</div>`; }
  const swapTools = () => { const o1 = q('.x3-tools'); if (o1) o1.remove(); const h = toolsHtml(); if (h) main.insertAdjacentHTML('beforeend', h); };
  { const render0 = render; render = function (pre) { render0(pre); swapTools(); }; }
  function useGear(id) { const F = S.fight; if (st.busy || F.done || F.ask || st.over || st.paused || X.toolWhy(S, id)) return; const V0 = snap(), cut0 = F.turn.cut || 0; wouldOff(); if (!X.useTool(S, id)) return; K.tip.hide(); const ev = S.fight.ev.slice(); note(ev); if (!S.fight.done && (S.fight.turn.cut || 0) > cut0) st.cuts.push({ name: ((root.Run.D.gear || {})[id] || {}).name || '', n: S.fight.turn.cut - cut0 }); if (st.fast) return render();
    flow(async R => { V = V0; swapTools(); const c = { R, actor: 'me', card: null }; let ended = null; for (const e of ev) { if (e.t === 'end') { ended = e.how; break; } await step(e, c); } updSide('me'); updSide('foe'); await R.wait(c.drew ? 100 : 50); if (ended) await fall(R, ended); }); }
  { const act0 = act; act = function (what) { return /^use:/.test(what) ? useGear(what.slice(4)) : act0(what); }; }
  { const step0 = step; step = async function (e, c) { const R = c.R, wait = ms => R.wait(ms * (c.q || 1)); switch (e.t) {
      case 'frozen': { const F = S.fight, i = F.hand.findIndex(k => k.uid === e.uid), n = q(`.slot[data-uid="${e.uid}"]`); if (i >= 0 && n) n.outerHTML = slotHtml(F.hand[i], i, layHand()); await wait(140); return; }
      case 'unveiled': swap('.gv-foecards', foeCardsHtml(false)); st.P = X.forecast(S); swap('.gv-sum', sumHtml()); await wait(160); return;
      case 'law': updSide('foe'); await wait(e.k === 'sunrise' ? 420 : 180); return;
      case 'tool': bump('.x3-tools', 0); await wait(80); return; } return step0(e, c); }; }
  // the lord you have outlasted: the last sheet says so in its own words
  { const overHtml0 = overHtml; overHtml = function (...a) { const h = overHtml0(...a), F = S.fight; if (!F.outlasted || st.over !== 'end') return h; const n = F.foe.called || F.foe.name; return h.replace(/(?:[^<>]*) (?:has|have) got away\./, `The sun rises, and ${K.esc(n.replace(/^The /, 'the '))} is over.`); }; }
  // EXPANSION 3A end

  // ==== WOLFSKIN begin: your form, the Claim, and the plate that changes you (the rules are in fight.js, the block of the same name) ============
  // The plate stands with those of your Rite and your Ally, before them: which form you have, where the Claim stands, what coming back would cost, what waits for the wolf, and the
  // button that changes you (or W). When you change, the two-sided cards of your hand turn over once, and your picture changes where the other form is painted.
  function formNow() { try { return S.fight && !S.fight.done && X.formOf ? X.formOf(S) : null; } catch (e) { return null; } }
  function formHere() { return !!formNow(); }
  function wolfFigure() { const id = S.me && S.me.hero ? `hero/${S.me.hero}-wolf` : null, W = (V && V.form) || (S.fight && S.fight.ws) || {}, w = !!W.wolf, skin = w && W.skin ? 'hero/skin-' + W.skin : null; if (skin && K.final && K.final(skin)) return skin; return w && id && K.final && K.final(id) ? id : null; }
  const SKIN_IS = { bear: 'Bear', raven: 'Raven', old: 'Older than the wolf' }, SKIN_OF = { bear: 'the bear’s skin', raven: 'the raven’s skin', old: 'the oldest skin' };
  const wolfDoes = f => { const R = X.RULES, full = f.skin === 'bear' || f.skin === 'old' || S.fight.pw.wsFull, hit = f.skin === 'bear' ? `your attack cards that cost 2 Effort or more deal ${R.wolfBear} more damage, and your other attacks deal their normal damage` : `each of your attacks deals ${f.skin === 'raven' ? R.wolfRaven : R.wolfHit} more damage`; return `${hit}. ${full ? 'Your cards give their full Guard' : 'Your cards give a quarter less Guard, rounded up'}`; };
  const comes = f => f.dies ? `Coming back takes ${f.takes} Health and **kills you**.` : f.takes ? `Coming back takes ${f.takes} Health from you.` : f.claim ? 'Coming back takes no Health from you.' : 'Coming back costs you no Health.';
  function formPlate(live) { const f = formNow(), F = S.fight, v = V && V.form && st.busy ? V.form : f, w = v.wolf, skin = v.skin === undefined ? f.skin : v.skin, idle = !!F.done || !!F.ask || !!st.busy, off = idle || !!f.why, names = l => [...new Set(l.map(c => X.def(c).name))].join(', ');
    const does = wolfDoes(f), tipForm = { h: w ? (skin === 'bear' ? 'You are a bear' : skin === 'raven' ? 'You are a raven' : 'You are a wolf') : 'You are a human', i: 'change', k: skin ? `You wear ${SKIN_OF[skin]}` : null, t: [w ? `In wolf form, ${does}.` : `As a wolf, ${does}.`, 'When you change, every Wolfskin card in your hand and in your piles turns to its other side.'] };
    const tipClaim = { h: 'Claim', i: 'claim', k: String(v.claim), t: [G('claim'), w && f.next ? `If you end this round as a wolf, the Claim rises by ${f.next}.` : null, f.spared ? [f.spared.all ? 'The next time, it takes nothing from you.' : null, f.spared.half && !f.spared.all ? 'The next time, it takes only half.' : null, f.spared.less && !f.spared.all ? `The next time, it takes ${f.spared.less} less.` : null].filter(Boolean).join(' ') : null, f.taken ? `In this fight the Claim has taken ${f.taken} Health from you.` : null].filter(Boolean) };
    const claim = w || v.claim ? `<span class="clm${v.claim ? '' : ' none'}"${K.tip(tipClaim)}>${K.icon('claim')}<span class="t-label">Claim</span><span class="bnum">${v.claim}</span></span>` : '';
    const price = !w ? (v.claim ? `<div class="fate">${K.icon('claim')}<span>If the fight ended now, the Claim would take ${num(f.ends)} Health.</span></div>` : '') : `<div class="fate price${f.dies ? ' bad' : ''}"${K.tip({ h: 'What coming back would cost now', i: 'claim', t: [comes(f), f.foe ? `The enemy loses ${f.foe} Health by it.` : null, f.claim ? `If the fight ended now, the Claim would take ${f.ends} Health. You always keep at least 1.` : null, f.next ? `If you end this round as a wolf, the Claim rises by ${f.next}.` : null].filter(Boolean) })}>${K.icon('body')}<span>${f.dies ? `Coming back <b class="neg">kills you</b>` : f.takes ? `Coming back: ${num(f.takes)} Health` : 'Coming back is free'}</span></div>`;
    const wait = f.promises.length ? `<div class="row wait"${K.tip({ h: 'When you next become a wolf', i: 'change', t: f.promises.map(c => `**${X.def(c).name}**: ${String(X.def(c).text).replace(/^[\s\S]*?(?=When you next become a wolf)/, '')}`) })}><span class="v">${num(f.promises.length)} ${f.promises.length === 1 ? 'card waits' : 'cards wait'} for the wolf</span></div>` : '', put = f.aside ? `<div class="row wait"${K.tip({ h: 'Set aside', i: 'card', t: ['These cards come back into your hand when you next become a wolf.', names(F.ws.aside)] })}><span class="v">${num(f.aside)} ${f.aside === 1 ? 'card is' : 'cards are'} set aside</span></div>` : '';
    const lock = f.why && !idle && /cannot|does not come off|already/.test(f.why) ? `<div class="lock">${K.icon('hourglass')}<span>${/already/.test(f.why) ? 'Used this round.' : K.esc(f.why)}</span></div>` : '';
    return `<div class="gv-form law${w ? ' wolf' : ''}"><div class="head"><span class="t-label what"${K.tip('change')}>${K.icon('change')}Your form</span>${claim}</div>
      <div class="t-name"${K.tip(tipForm)}>${w ? SKIN_IS[skin] || 'Wolf' : 'Human'}${skin ? `<small>${w ? 'counts as wolf form' : SKIN_OF[skin]}</small>` : ''}</div>${price}${wait}${put}
      <button type="button" class="btn quiet rel" data-do="change"${off ? ' disabled' : ''}>Change: ${num(f.cost)} Effort<small class="key">W</small></button>${lock}</div>`; }
  { const snap0 = snap; snap = function () { const v = snap0(), W = S.fight.ws; v.form = W ? { wolf: W.wolf, claim: W.claim, skin: W.skin } : null; return v; }; }
  // the two-sided cards of the hand whose other side is up now turn over, all at once
  async function turnOver(R, only) { const F = S.fight, H = handX(F.hand.length), list = []; F.hand.forEach((k, i) => { const D = X.CARDS[k.id], n = D && D.other && (!only || only === k.uid) ? slotOf(k.uid) : null; if (!n) return; const T = doc.createElement('div'); T.innerHTML = slotHtml(k, i, H); const t = T.firstElementChild, nm = x => (x.querySelector('.c-name') || {}).textContent; if (nm(n) !== nm(t)) list.push([n, t]); });
    if (!list.length) return; const show = !st.fast && !R.skip && lets('turn'), face = n => n.querySelector('.card'); if (show) await Promise.all(list.map(([n]) => R.run(face(n), [{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: 95, easing: 'ease-in' })));
    for (const [n, t] of list) if (n.isConnected) n.replaceWith(t); if (show) await Promise.all(list.map(([, t]) => R.run(face(t), [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 120, easing: 'ease-out' }))); }
  const swapFigure = () => { const n = q('.gv-fig-me'); if (!n) return; const T = doc.createElement('div'); T.innerHTML = meHtml(); const t = T.querySelector('.gv-fig-me'); if (t) { n.replaceWith(t); K.paint(t); } };
  { const step0 = step; step = async function (e, c) { const R = c.R, wait = ms => R.wait(ms * (c.q || 1));
      switch (e.t) {
        case 'change': if (e.who === 'foe') { hear(e, { actor: 'foe' }); st.P = X.forecast(S); swap('.gv-foecards', foeCardsHtml(false)); swap('.gv-sum', sumHtml()); updSide('foe'); await wait(200); return; }
          hear(e, { actor: 'me' }); { const fig = wolfFigure(); V.form = { wolf: e.wolf, claim: e.claim, skin: V.form ? V.form.skin : null }; swapPlates(false); flashPlate('.gv-form'); if (wolfFigure() !== fig) swapFigure(); } await turnOver(R); updSide('me'); await wait(60); return;
        case 'power': if (e.k === 'skin' && V.form) { const fig = wolfFigure(); V.form.skin = e.skin; swapPlates(false); flashPlate('.gv-form'); if (wolfFigure() !== fig) swapFigure(); } break;
        case 'claim': if (V.form) V.form.claim = e.claim; if (q('.gv-form')) { swapPlates(false); const n = q('.gv-form .clm'); if (n && lets('pulse')) n.classList.add('up'); } await wait(90); return;
        case 'turnover': if (!e.both) { hear({ t: 'turnover' }); await turnOver(R, e.uid); } await wait(60); return;
        case 'lose': if (e.why === 'claim' && e.who === 'me' && V.form) { V.form.claim = 0; swapPlates(false); } break; }
      return step0(e, c); }; }
  // HALLMARKS: what your character's own trait can still do this round (Fight.marksNow), as a plate like the others. Its full text stands in the hover box
  { const marks0 = marks; marks = function (a, v) { const out = marks0(a, v); if (a !== 'me' || !X.marksNow || S.fight.done) return out; const D = (root.Run && root.Run.D && root.Run.D.traits) || {}, num1 = t => K.esc(t).replace(/([+−]?\b\d+\b|[+−]\d+)/g, x => `<b class="${x[0] === '−' ? 'neg' : 'pos'}">${x}</b>`);
      for (const M of X.marksNow(S)) if (M.short) out.push({ ic: 'trait', tone: 'good', full: num1(M.short), short: num1(M.short), tip: { h: M.name, i: 'trait', k: 'Your character', t: [String((D[M.id] || {}).text || M.short).replace(/_([^_]+)_/g, '$1').replace(/\[([^\]]+)\]/g, '**$1**')] } }); return out; }; }
  // changing by the plate
  function changeForm() { const F = S.fight; if (st.busy || F.done || F.ask || st.over || st.paused || !formHere()) return; if (X.changeWhy(S)) return flashPlate('.gv-form', 'no'); const V0 = snap(), cost = X.formOf(S).cost; wouldOff(); K.tip.hide(); if (!X.change(S)) return; const ev = S.fight.ev.slice(); note(ev); if (st.fast) return render();
    flow(async R => { V = V0; V.me.effort = Math.max(0, V.me.effort - cost); swap('.gv-effort', effortHtml()); swapPlates(false); const c = { R, actor: 'me', card: null }; let ended = null; for (const e of ev) { if (e.t === 'end') { ended = e.how; break; } await step(e, c); } updSide('me'); updSide('foe'); await R.wait(c.drew ? 100 : 50); if (ended) await fall(R, ended); }); }
  { const act0 = act; act = function (what) { return what === 'change' ? changeForm() : act0(what); }; }
  const onFormKey = e => { if (!gv.isConnected || covered() || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return; if ((e.key === 'w' || e.key === 'W') && !st.busy && !st.over && formHere()) { e.preventDefault(); changeForm(); } };
  doc.addEventListener('keydown', onFormKey); { const destroy0 = destroy; destroy = function () { doc.removeEventListener('keydown', onFormKey); destroy0(); }; }
  // The pointer on a card that changes you, or on the button of the plate, shows what the Claim would take: on the bar of your Health, and on the plate
  { const wouldOff0 = wouldOff; wouldOff = function () { wouldOff0(); for (const n of qa('.gv-form.would')) n.classList.remove('would'); }; }
  function wouldChange(w, own) { const n = q('.gv-form'); if (!w || !n) return; n.classList.add('would'); if (!(w.takes > 0)) return; const ls = q('.gv-me .barnum .lose'), bar = q('.gv-me .bar'), max = Math.max(1, V.me.max), pc = x => Math.max(0, Math.min(100, 100 * x / max)), a = Math.max(0, w.me[1]), b = Math.max(a, w.me[0]);
    if (own && bar) bar.insertAdjacentHTML('beforeend', `<b class="would" style="left:${pc(a)}%;width:${pc(b - a)}%"></b>`); if (ls) { if (ls.dataset.was == null) ls.dataset.was = ls.innerHTML; ls.innerHTML = `${num('−' + w.takes)} ${w.dies ? 'the Claim kills you' : 'to the Claim'}`; ls.classList.add('would'); } }
  { const would0 = would; would = function (slot) { would0(slot); const F = S.fight; if (!slot || st.busy || !F || F.done || F.ask || !F.ws) return; const c = slot.dataset.uid ? slot : slot.querySelector('[data-uid]'), k = c && F.hand.find(h => String(h.uid) === c.dataset.uid); if (!k || X.refusal(S, k)) return; let w = null; try { w = X.previewChange(S, k.uid); } catch (e) { w = null; } wouldChange(w, false); }; }
  main.addEventListener('mouseover', e => { const b = e.target && e.target.closest ? e.target.closest('[data-do="change"]') : null; if (!!b === !!st.formHov) return; st.formHov = !!b; wouldOff(); if (!b || st.busy || S.fight.done || S.fight.ask) return; let w = null; try { w = X.previewChange(S); } catch (x) { w = null; } wouldChange(w, true); });
  main.addEventListener('mouseout', e => { if (st.formHov && (!e.relatedTarget || !main.contains(e.relatedTarget))) { st.formHov = false; wouldOff(); } });
  // what your cards have made hold: for the fight, for this round, and for the next time you change
  { const marks0 = marks; marks = function (a, v) { const out = marks0(a, v), F = S.fight, W = F.ws, T = F.turn || {}, P = F.pw || {}; if (F.done) return out; const add = (ic, tone, full, tip) => out.push({ ic, tone, full, short: full, tip }), n = x => `<b class="pos">${x}</b>`;
      if (a === 'foe') return out;   // the form of the enemy stands at its name (WOLFSKIN B)
      if (!W) return out; const own = (ic, t, full, h, text) => add(ic, t, full, { h, i: ic, t: text });
      if (P.wsFull) own('guard', 'good', 'Wolf form: full Guard', 'Your Guard as a wolf', 'For the rest of this fight, your cards give their full Guard in wolf form.');
      if (P.wsGrown) own('fight', 'good', `As a wolf, your attacks: ${n('+' + Math.min(P.wsGrown, W.claim))} by the Claim`, 'Your attacks grow with the Claim', `For the rest of this fight, each of your attacks in wolf form deals 1 more damage for each Claim, up to ${P.wsGrown} more.`);
      if (P.wsTrade) own('claim', 'good', `The Claim takes ${n('×' + P.wsTrade)} from the enemy`, 'A fair trade', `Each time the Claim takes Health from you in this fight, the enemy loses ${P.wsTrade} Health for each Health it took.`);
      if (P.wsRises) own('claim', 'good', `The Claim rises: the enemy loses ${n(P.wsRises)}`, 'A bad trade', `Each time the Claim rises in this fight, the enemy loses ${P.wsRises} Health.`);
      if (P.wsFree) own('claim', 'good', 'The end of the fight costs no Claim', 'The Claim at the end of this fight', 'When this fight ends, the Claim takes no Health from you. Coming back before that still costs you.');
      if (P.wsScab) own('guard', 'good', `Health you lose on your turn: ${n('+' + P.wsScab)} Guard each`, 'It will hurt tomorrow', `Each time you lose Health on your own turn in this fight, you gain ${P.wsScab} Guard for each Health you lost.`);
      if (P.wsNumb) own('claim', 'good', 'As a wolf, Blood raises the Claim', 'It does not hurt', `In wolf form, Blood costs you no Health in this fight. The Claim rises by ${P.wsNumb} each time instead.`);
      if (W.all) own('claim', 'good', 'The Claim takes nothing next time', 'The next time the Claim takes', `The next time, it takes no Health from you. The enemy loses ${W.all} Health for each Health it would have taken.`); else if (W.half || W.ease) own('claim', 'good', `The Claim takes ${W.half ? 'half' : ''}${W.half && W.ease ? ' and ' : ''}${W.ease ? `${n(W.ease)} less` : ''} next time`, 'The next time the Claim takes', [W.half ? 'It takes half, rounded down.' : null, W.ease ? `It takes ${W.ease} Health less.` : null].filter(Boolean));
      if (W.begin) own('claim', 'bad', `The next wolf’s Claim begins at <b class="neg">+${W.begin}</b>`, 'The Claim begins higher', `When you next become a wolf, the Claim begins ${W.begin} higher.`);
      if (T.wsHome) own('change', '', 'You come back when this round ends', 'One night out', 'When you end this round, you become a human again before the enemy’s cards take effect. The Claim takes its Health then.');
      if (T.wsBoth) own('change', 'good', 'Your next Wolfskin card: both sides', 'With both hands', 'The next Wolfskin card you play this round also does what its other side does.');
      if (T.wsAllFours) own('change', 'good', 'Your next Wolfskin card comes back', 'On all fours', 'The next Wolfskin card you play this round comes back into your hand with its human side up.');
      if (T.wsRest) own('claim', 'good', 'The Claim does not rise this round', 'The Claim rests', 'It does not rise at the end of this round.');
      const later = (T.wsWhen || []).concat(T.wsWhenWolf || []).length + (T.wsBack || []).length; if (later) own('change', '', `If you change this round: <b>${later}</b> ${later === 1 ? 'card' : 'cards'}`, 'If you change later this round', [...new Set((T.wsWhen || []).concat(T.wsWhenWolf || []).map(p => X.def(p.c).name).concat((T.wsBack || []).map(u => { const k = F.discard.find(k => k.uid === u); return k ? X.def(k).name : null; }).filter(Boolean)))].join(', ') + '.');
      const end = (T.wsEnd || []).length; if (end) own('hourglass', '', `At the end of this round: <b>${end}</b> ${end === 1 ? 'card' : 'cards'}`, 'At the end of this round', T.wsEnd.map(x => { const D = X.def(x.c), t = String(X.text(x.c, S)).split(/(?<=\.)\s+/).filter(l => /end this round|end of the round|enemy attacks you this round/.test(l)).join(' '); return `**${D.name}**: ${t}`; }));
      return out; }; }
  // the last sheet says what the Claim took at the end
  { const overHtml0 = overHtml; overHtml = function (...x) { const h = overHtml0(...x), W = S.fight.ws; if (st.over !== 'end' || !W || !(W.endTook > 0)) return h; return h.replace('<div class="tally">', `<div class="tally">${K.val('claim', W.endTook, { label: 'Health to the Claim', tip: 'claim' })}`); }; }
  // ==== WOLFSKIN end ====

  // ==== WOLFSKIN B begin: the form of the enemy, at its name (Fight.foeForm; design/cards/wolfskin-foes.js) ====
  // "Wolf · Claim 3", in the manner of the plate of your own form. The pointer on it says in two sentences what the form does; what the coming round brings stands behind an arrow.
  function foeFormNow() { try { return S.fight && !S.fight.done && X.foeForm ? X.foeForm(S) : null; } catch (e) { return null; } }
  function foeFormHtml() { const f = foeFormNow(); if (!f) return ''; const bold = t => t.replace(/\[(\d+)\]/g, '**$1**');
    return `<span class="gv-foeform${f.wolf ? ' wolf' : ''}"${L.foe.painted ? ` style="--fw:${Math.round(L.foe.w)}px"` : ''}${K.tip({ h: f.wolf ? `The enemy is a ${f.name.toLowerCase()}` : 'The enemy is a human', i: 'change', foe: true, k: f.next ? `Next round: ${f.next}` : null, t: [bold(f.now), bold(f.then)] })}>${K.icon('change')}<b class="nm">${K.esc(f.name)}</b>${f.claim != null ? `<span class="cl">${K.icon('claim')}<span class="w">Claim</span><b>${f.claim}</b></span>` : ''}${f.next ? `<span class="nx">then ${K.esc(f.next)}</span>` : ''}</span>`; }
  // the picture of the other form, where one is painted
  function foeArt(f) { const id = 'enemy/' + f.id, P = (X.FOES[f.id] || {}).shape || {}, two = id + (P.from === 'beast' ? '-man' : '-wolf'); return !!f.wolf !== (P.from === 'beast') && K.final && K.final(two) ? two : id; }
  { const foeHtml0 = foeHtml; foeHtml = function () { const h = foeHtml0(), p = foeFormHtml(); return p ? h.replace(/<div class="gv-side gv-foe"[^>]*><div class="namerow">(?:<div class="t-name">[\s\S]*?<\/div>)?/, m => m + p) : h; }; }
  function swapFoeForm(flash) { const row = q('.gv-foe .namerow'); if (!row) return; const old = row.querySelector('.gv-foeform'), h = foeFormHtml(); if (old) { if (h) old.outerHTML = h; else old.remove(); } else if (h) row.insertAdjacentHTML('beforeend', h); const n = row.querySelector('.gv-foeform'); if (flash && n && lets('pulse')) n.classList.add('up'); }
  { const updSide0 = updSide; updSide = function (a) { updSide0(a); if (a === 'foe' && !S.fight.done) swapFoeForm(false); }; }
  { const step0 = step; step = async function (e, c) { if (e.t !== 'change' || e.who !== 'foe') return step0(e, c); const art = n => (n && n.querySelector('.kit-fig') || {}).outerHTML, was = q('.gv-fig-foe'); await step0(e, c); swapFoeForm(true); if (!was) return; const T = doc.createElement('div'); T.innerHTML = foeHtml(); const t = T.querySelector('.gv-fig-foe'); if (t && foeArt(S.fight.foe) !== 'enemy/' + S.fight.foe.id || st.foeArt) { st.foeArt = foeArt(S.fight.foe) !== 'enemy/' + S.fight.foe.id; if (art(t) !== art(was)) { was.replaceWith(t); K.paint(t); } } }; }
  // ==== WOLFSKIN B end ====

  function pause(b) { st.paused = b !== false; if (st.paused) { if (st.drag) endDrag(false, true); K.tip.hide(); } gv.classList.toggle('paused', st.paused); return api; }
  function destroy() { if (st.drag) endDrag(false, true); doc.removeEventListener('keydown', onKey); root.removeEventListener('resize', onSize); clearTimeout(sizing); st.timers.forEach(clearTimeout); if (st.run) st.run.stop(); K.tip.hide(); K.tip.off = false; gv.remove(); }
  const api = { el: gv, render: () => { if (!st.busy) render(); }, destroy, pause, get paused() { return st.paused; }, get busy() { return st.busy; }, get fast() { return st.fast; }, set fast(b) { st.fast = !!b || still; gv.classList.toggle('fast', st.fast); }, skip: () => { if (st.run) st.run.stop(); },
    // the lines the screen is laid on, for a page that wants to show them: the left edge of your column, the right edge of the enemy's, the middle, the feet, the names, the rule of the hand
    get lines() { return L ? { XL: L.XL, XR: L.XR, XC: L.XC, feet: L.feet, nameY: L.nameY, top: L.top, colW: L.colW, z: L.z } : null; } };

  // ==== EXPANSION 3C begin (The Old Things: play/game/EFFECTS.md "Expansion 3, The Old Things") ====
  // Eight enemies ask you something that no card says (Fight.oddity, Fight.offer). It stands to the right of the enemy's row, in columns that the row leaves room for as it does
  // for a Wind-up: the card the Bride keeps for next round, the cards the Mill turns to, the Burden you give, the points you sell, the count of the stone, the way through the door, and the card the shadow repeats.
  // A column: { x3: what it is, c, Kd (spoil: it needs room for a control under the card), prep: the card it shows, free: that card is not a card of next round }
  const oddNow = () => { try { return !S.fight.done && X.oddity ? X.oddity(S) : null; } catch (e) { return null; } };
  const ATTR3 = { might: 'Might', finesse: 'Finesse', wits: 'Wits', will: 'Will', presence: 'Presence' };
  const COL = { control: { spoil: 1 }, card: {} };
  function oddCols(items) { const O = oddNow(), hid = hidden(); if (!O || L.lay !== 'a') return []; const A = O.offer, own = A && items.find(it => it.c.uid === A.uid), col = (x3, prep, more) => Object.assign({ x3, c: own ? own.c : { uid: 'odd' }, Kd: COL.control, prep: prep || null, free: true, O }, more);
    if (O.odd === 'mill') return hid || O.stopped ? [] : O.wheel.filter(w => w.after).sort((a, b) => a.after - b.after).map(w => col('wheel', w.id, { Kd: COL.card, after: w.after, c: (items.find(it => it.c.wheel) || {}).c || { uid: 'odd' } }));
    if (O.odd === 'bride') return !A || hid ? [] : [col('bride', A.opts.find(o => !o.on).card.id, { free: false, A })];
    if (O.odd === 'fat' || O.odd === 'names') return A ? [col('list', null, { A })] : [];
    if (O.odd === 'shadow') { const it = items.find(k => k.c.id === 'so_did'); return !it || hid || !O.did ? [] : [col('did', O.did.id, { c: it.c, up: O.did.up, Kd: COL.control })]; }
    if (O.odd === 'counted') return [col('count')]; if (O.odd === 'door') return [col('door')]; return []; }
  const colHtml = (it, lab, tip, body, cls) => `<div class="prep x3 ${it.free ? 'off ' : ''}x3-${cls || it.x3}" data-puid="${it.c.uid}" style="left:${it.px}px;width:${it.bw}px;--ps:${it.pw / CW}"><span class="t-label plab"${K.tip(tip)}>${lab}</span>${body}</div>`;
  const small3 = (it, ref, side) => `<div class="pc" style="height:${Math.round(CH * it.pw / CW)}px">${K.card(ref, S, { side })}</div>`;
  const ctl = (do1, text, o) => { o = o || {}; const off = !!S.fight.ask || !!o.off; return `<button type="button" class="x3b${o.on ? ' on' : ''}" data-do="${do1}"${off ? ' disabled' : ''}${o.tip ? K.tip(o.tip) : ''}><span>${text}</span>${o.val ? `<b>${o.val}</b>` : ''}</button>`; };
  function oddCol(it) { const O = it.O, A = it.A, nm = id => K.esc(X.CARDS[id].name), foe = low1(S.fight.foe.name);
    switch (it.x3) {
      case 'wheel': { const n = it.after, wide = it.bw >= 100; return colHtml(it, wide ? `After ${n} ${n === 1 ? 'card' : 'cards'}` : `+${n}`, { h: `After ${n} more ${n === 1 ? 'card' : 'cards'}`, i: 'card', t: [`Play ${plural(n, 'card')} more this round, and the enemy plays ${X.CARDS[it.prep].name} in place of the card with the wheel.`, 'The enemy plays the card at which the wheel stands when the round ends. Next round the wheel begins one card further on.'] }, small3(it, { id: it.prep }, 'foe')); }
      case 'bride': return colHtml(it, 'Next round', { h: 'The card you leave', i: 'hourglass', t: ['Each round you choose which of two cards the enemy plays now. The other one is played next round in its upgraded form.', A.fixed ? A.fixed : 'You can change your choice until you play a card.'] }, small3(it, { id: it.prep, up: true }, 'foe') + `<div class="x3f">${A.fixed ? '<span class="sl">Your choice stands</span>' : ctl('offer:' + A.opts.find(o => !o.on).key, 'Swap the two')}</div>`);
      case 'list': { const fat = A.by === 'fat', on = A.opts.find(o => o.on) || A.opts[0]; return colHtml(it, fat ? 'Your Burden' : 'Your points', fat ? { h: 'What you give', i: 'wound', t: ['Choose a Burden in your hand. When the enemy plays Renders It Down, it leaves your deck for good, and the enemy does not strike with that card.', 'The enemy’s attacks deal more for each Burden it has taken.'] } : { h: 'What you sell', i: 'coin', t: ['Choose an attribute. When the enemy plays its card, you lose 2 points of it until this fight ends and get the coin.', 'Each time you sell, the enemy’s attacks deal 1 more for the rest of this fight.'] },
          `<div class="x3l">${A.opts.map(o => ctl('offer:' + o.key, o.key === 'none' ? (fat ? 'Give nothing' : 'Sell nothing') : fat ? `Give ${nm(o.card.id)}` : `2 ${ATTR3[o.attr]}`, { on: o === on, val: o.coin ? `${K.icon('coin')}+${o.coin}` : '', tip: o.card ? { card: o.card.id } : null })).join('')}</div>`); }
      case 'did': return colHtml(it, 'Your last card', { h: 'Your last card this round', i: 'card', t: [`When the round ends, ${foe} does the same to you.`, 'Only the last card you play this round counts.'] }, small3(it, { id: it.prep, up: it.up }, 'me') + `<div class="x3f"><span class="sl">${O.did.dealt ? `It dealt <b>${num(O.did.dealt)}</b>` : O.did.guard ? `It gave <b>${num(O.did.guard)}</b> Guard` : 'No damage, no Guard'}</span></div>`);
      case 'count': return colHtml(it, 'The count', { h: `Card ${O.next} of 3`, i: 'rite', t: ['Only every third card you play can take Health from this enemy. The other cards still do everything else.', 'The count goes on from round to round.'] }, `<div class="x3n${O.counts ? ' yes' : ''}">${[1, 2, 3].map(i => `<i class="${i <= O.count ? 'on' : i === O.next ? 'nx' : ''}">${i}</i>`).join('')}</div><div class="x3f"><span class="sl">${O.counts ? '<b>The next card</b> can hurt it' : `${O.count ? 'The card after the next' : 'The third card from now'} can hurt it`}</span></div>`);
      case 'door': return colHtml(it, 'The door', { h: 'Through the door', i: 'leave', t: ['The fight ends at once. You win nothing, and the door stays where it is.', O.to && O.to.say ? O.to.say : 'The door opens further each round, and leads further away the wider it stands.'] }, `<div class="x3l"><p class="x3t"><b>${plural(O.steps, 'step')} open</b><br>${O.to ? K.esc(O.to.text) : 'It leads nowhere yet'}</p>${O.to || !S.map && !S.g ? ctl('door', 'Go through') : ''}</div>`);
    } return ''; }
  { const prepHtml0 = prepHtml; prepHtml = it => it.x3 ? oddCol(it) : prepHtml0(it); }
  { const foeTags0 = foeTags; foeTags = function (c, Kd) { const t = foeTags0(c, Kd), O = c.gone || S.fight.foe.stalled ? null : oddNow(); if (!O) return t; const put = (word, tip, cls) => t.concat({ html: `<span${K.tip(tip)}>${word}</span>`, cls: cls || '' });
      if (c.wheel) return put(O.stopped ? 'Stopped' : 'The wheel', { h: 'The wheel', i: 'card', t: ['Each card you play turns the wheel by one card.', 'The enemy plays the card at which it stands when the round ends.'] }); if (c.asked) return put('You choose', { h: 'You choose', i: 'card', t: 'Each round you choose which of two cards the enemy plays now. The other one comes next round, upgraded.' });
      if (c.owed) return put('From last round', { h: 'From last round', i: 'hourglass', t: 'You left this card last round. It is upgraded.' });
      if (c.id === 'so_leave') return put(`Heals ${O.heals}`, { h: 'Effort you have not spent', i: 'effort', t: ['The enemy heals for the Effort you still have when the round ends, but never above its full Health.', 'You have that Effort again next round.'] }, O.heals ? 'red' : '');
      if (c.id === 'so_did') return put(O.did ? 'Repeats you' : 'Nothing yet', { h: 'Your last card', i: 'card', t: 'The enemy repeats the last card you play this round.' }); return t; }; }
  { const marks0 = marks; marks = function (a, v) { const out = marks0(a, v), O = a === 'foe' ? oddNow() : null; if (!O) return out; const add = (ic, tone, full, tip) => out.unshift({ ic, tone, full, short: full, tip });
      if (O.odd === 'fat' && O.given) add('wound', 'bad', `Burdens it has taken: <b class="neg">${O.given}</b>`, { h: 'Burdens it has taken', i: 'wound', t: 'Some of the enemy’s cards grow with this count.' });
      if (O.odd === 'mill' && O.laps) add('hourglass', 'bad', `The wheel has gone round <b class="neg">${O.laps}</b> ${O.laps === 1 ? 'time' : 'times'}`, { h: 'Turns of the wheel', i: 'hourglass', t: 'Some of the enemy’s cards grow with this count.' });
      if (O.odd === 'names' && O.sold) add('coin', 'bad', `Sold: <b class="neg">${Object.keys(O.lent).map(k => `${O.lent[k]} ${ATTR3[k]}`).join(', ')}</b>`, { h: 'What you have sold', i: 'coin', t: 'You have these points back when the fight ends.' }); return out; }; }
  function giveOffer(key) { if (st.busy || st.over || st.paused || !X.pickOffer(S, key)) return; K.tip.hide(); hear({ t: 'draw' }); render(); }
  function throughDoor() { if (st.busy || st.over || st.paused || !X.goThrough(S)) return; K.tip.hide(); if (st.fast) return render(); flow(async R => { renderOver(); await fall(R, 'left'); }); }
  { const act0 = act; act = function (what) { return /^offer:/.test(what) ? giveOffer(what.slice(6)) : what === 'door' ? throughDoor() : act0(what); }; }
  { const X3EV = new Set('wheel tally ajar again swapped sold'.split(' ')), step0 = step; step = async function (e, c) { if (!X3EV.has(e.t)) return step0(e, c); hear(e, { tier: rank(c), actor: c.actor }); if (e.t === 'sold' || e.t === 'swapped') { updSide('me'); updSide('foe'); } else if (e.t !== 'again') swap('.gv-foecards', foeCardsHtml(false)); await c.R.wait((e.t === 'again' ? 160 : 90) * (c.q || 1)); }; }
  // ==== EXPANSION 3C end ====

  // ==== EXPANSION 4c begin (The Drowned Shore: play/game/EFFECTS.md "Expansion 4, The Drowned Shore") ====
  // The Ninth Wave and The Tail Comes Down are announced a round before: they are shown with the number they will have then, at high water or without what the whale has lost this round.
  function turnsNext() { const D = X.FOES[S.fight.foe.id] || {}; return !!(D.tide || D.rolls); }
  { const next0 = nextState; nextState = function (c) { const N = next0(c); if (turnsNext()) { N.fight.foe.lostNow = 0; N.fight.turn = Object.assign({}, N.fight.turn, { foeEdge: 0 }); } return N; }; }
  // Three Stakes: a column beside the enemy's cards with the stakes that are in and the button that pulls one out. The false attack of the Lamps says so once you have seen it. The cards in the net, and those you have sent for, stand among your own marks.
  { const cols0 = oddCols, col0 = oddCol, tags0 = foeTags, marks0 = marks, step0 = step;
    oddCols = function (items) { const O = oddNow(); if (!O || O.odd !== 'stakes') return cols0(items); return L.lay !== 'a' || !O.offer ? [] : [{ x3: 'stakes', c: { uid: 'odd' }, Kd: COL.control, prep: null, free: true, O, A: O.offer }]; };
    oddCol = function (it) { if (it.x3 !== 'stakes') return col0(it); const O = it.O, A = it.A, tip = { h: 'Pull out a stake', i: 'spoil', t: [`The enemy can then lose ${O.then ? `at most ${O.then} Health a round` : 'any amount of Health in a round'}, from this moment on.`, `Each of its attacks deals ${O.each} more damage for the rest of the fight, this round too.`, 'You cannot put it back.'] };
      return colHtml(it, 'The stakes', { h: `Stakes in: ${O.stakes} of 3`, i: 'spoil', t: [`The enemy can lose at most ${O.cap} Health this round.`, 'You may pull out one stake each round.'] }, `<div class="x3n">${[1, 2, 3].map(i => `<i class="${i <= O.stakes ? 'nx' : 'on'}">${i <= O.stakes ? 'in' : 'out'}</i>`).join('')}</div><div class="x3f">${A.fixed ? '<span class="sl">One pulled this round</span>' : ctl('offer:pull', 'Pull one out', { tip })}</div>`, 'count'); };
    foeTags = function (c, Kd) { return c.falseLight ? [{ html: `<span${K.tip({ h: 'False light', i: 'eye', t: 'This attack is false. It is not played.' })}>False</span>`, cls: 'grey' }] : tags0(c, Kd); };
    marks = function (a, v) { const out = marks0(a, v), F = S.fight; if (a !== 'me' || F.done) return out; const nm = c => `<i class="nw">${K.esc(X.def(c).name)}</i>`, when = n => n <= F.round + 1 ? 'Next round' : `Round ${n}`;
      for (const [l, h, t] of [[F.net, 'In the net', 'The net has caught this card. It comes back into your hand in the round named here, and costs 0 Effort in that round.'], [F.haul, 'Sent for', 'You have sent for this card. It comes into your hand in the round named here, and costs 0 Effort in that round.']]) for (const b of l || []) out.push({ ic: 'hourglass', tone: 'good', full: `${when(b.at)}: ${nm(b.k)} for 0 Effort`, short: `${when(b.at)}: ${nm(b.k)}`, tip: { h, i: 'hourglass', card: b.k.id, up: !!b.k.up, t } });
      if ((F.turn || {}).foeEdge) out.push({ ic: 'fight', tone: 'bad', full: `The enemy’s attacks deal <b class="neg">${F.turn.foeEdge}</b> more this round`, short: `Enemy attacks <b class="neg">+${F.turn.foeEdge}</b>`, tip: { h: 'Into the water', i: 'fight', t: `Until this round ends, each attack of the enemy deals ${F.turn.foeEdge} more damage.` } }); return out; };
    step = async function (e, c) { if (e.t !== 'law' || !['lure', 'net', 'rope', 'wall', 'mended', 'stakes', 'folk', 'breath'].includes(e.k)) return step0(e, c); if (e.k === 'lure' || e.k === 'stakes') { swap('.gv-foecards', foeCardsHtml(false)); st.P = X.forecast(S); swap('.gv-sum', sumHtml()); } updSide('me'); updSide('foe'); await c.R.wait(({ wall: 420, lure: 260, rope: 240 })[e.k] || 90); }; }
  // ==== EXPANSION 4c end ====

  // ------------------------------------------------------------------------------------------------ the first look
  // A fight that has only just begun is dealt out: the enemy's cards are shown, then your hand comes from the draw pile.
  const F0 = S.fight, ev0 = (F0.ev || []).slice(), fresh = !st.fast && !F0.done && F0.round === 1 && F0.turn.played === 0 && ev0.some(e => e.t === 'reveal');
  note(ev0.filter(e => e.t === 'draw'));
  if (fresh) { render(rewind(ev0)); flow(R => deal(R, ev0), true); } else render();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { if (gv.isConnected && !st.busy && !st.drag) render(); });   // text is measured: once more when the fonts are there
  return api;
}

root.FightView = { mount };
root.FightView.byCard = BYCARD;   // .on, and .set(true | false): the menu's switch for the round played card by card
root.FightView.voices = VOICE;   // .on, and .set(true | false): the game's menu turns voice lines on and off
})(typeof self !== 'undefined' ? self : this);
