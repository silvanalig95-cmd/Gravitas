// Gravitas — the fight screen. It draws the fight in S.fight and drives it through the engine (fight.js); the state is always the engine's.
// Every action is first played out from the engine's list of events, in order, and then the screen is drawn again from the state itself.
//   const view = FightView.mount(el, S, { onEnd, art, you: { name, fig }, place: { name, art }, terms: { name, rule }, fast });
// Begin the fight with Fight.begin before mounting. onEnd(how) is called once, when the player leaves the finished fight; the view has removed itself by then.
(function (root) {
'use strict';
const K = root.Kit, doc = root.document;
const other = a => a === 'me' ? 'foe' : 'me', plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const DESIGN = { w: 1600, h: 900, minW: 1440, minH: 880 }, BAND = 344, CW = 216, CH = 304, EASE = 'cubic-bezier(.2,.8,.2,1)';
const ORDER = ['attack', 'guard', 'trick', 'curse', 'companion', 'burden'];
const SIGN = { label: 'Signature', tip: { h: 'Signature', t: 'This enemy’s own card. If it shows it and you win the fight, a card like it may be among your spoils.' } };
// what the law of a place can change about one fight, in words, for when the place gives no words of its own
const TERMS = {
  hand: n => `You draw up to ${plural(n, 'card')} a round.`, startHand: l => `You begin with ${plural(l.length, 'chosen card')} in your hand.`, keepHand: () => 'Nothing is thrown down when a round ends. You hold 8 cards at most.', maxPlays: n => `No more than ${plural(n, 'card')} a round.`,
  roundGuard: n => `You begin each round with ${n} Guard.`, guard: n => `You begin with ${n} Guard.`, allyHits: n => `While you are at half Body or more, the line strikes it for ${n} each round.`, piles: () => 'Your deck lies as the last fight left it.',
  extraBody: n => `It has ${n} more Body.`, extraHit: n => `Its attacks deal ${n} more.`, breakMore: n => `It breaks ${n} Body sooner.`, noBreak: () => 'It does not break.', noYield: () => 'Nobody yields here.',
  foeGuard: n => `It begins with ${n} Guard.`, foeHeal: n => `While it is above half Body, it heals ${n} each round.`, curseHeals: n => `Each curse you play heals it by ${n}.`, deck: l => `It holds ${plural(l.length, 'card')} that are not its own.`,
  idle: n => `It only guards for the first ${plural(n, 'round')}.`, leaveAfter: n => `It withdraws after round ${n}.`, hidden: () => 'You do not see its cards until they are played.', foresee: n => `You see what it will play for ${plural(n, 'round')}.`, ring: () => 'Each round your attributes turn one place.' };

function mount(el, S, opts) {
  const X = root.Fight, o = Object.assign({}, opts), you = Object.assign({ name: 'You', fig: null }, o.you), place = o.place || null;
  if (!S || !S.fight) throw new Error('FightView.mount: begin a fight first (Fight.begin), then mount.');
  K.config(o.art ? { art: o.art, state: () => S } : { state: () => S });
  const gv = doc.createElement('div'); gv.className = 'gv'; gv.innerHTML = '<div class="gv-back"></div><div class="gv-main"></div><div class="gv-fx"></div><div class="gv-over"></div>'; el.appendChild(gv);
  const back = gv.children[0], main = gv.children[1], fx = gv.children[2], over = gv.children[3], q = s => main.querySelector(s), qa = s => Array.from(main.querySelectorAll(s));
  const still = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const st = { fast: !!o.fast || still, busy: false, run: null, over: null, sel: [], played: [], spoiled: {}, fresh: {}, peak: { round: 0, n: 0 }, pops: {}, live: new Set(), wounds: 0, P: null, swallow: 0, left: false, timers: [] };
  let V = null, L = null;
  const hidden = () => !!(S.fight.terms && S.fight.terms.hidden);
  const now = () => root.performance ? root.performance.now() : Date.now();
  const rect = n => { const r = n.getBoundingClientRect(), b = gv.getBoundingClientRect(); return { x: (r.left - b.left) / L.z, y: (r.top - b.top) / L.z, w: r.width / L.z, h: r.height / L.z }; };

  // ------------------------------------------------------------------------------------------------ where things stand
  function layout() { const fit = K.fit(el, DESIGN), W = fit.w, H = fit.h, z = fit.z, dpr = root.devicePixelRatio || 1, top = H - BAND, zd = z * dpr, whole = m => Math.abs(m * zd - Math.round(m * zd)) < .01, px = v => Math.round(v * zd) / zd;
    // A figure stands at a whole multiple of its points on the screen, so in a large window the multiple in the layout's own measure may be a
    // fraction. A window below the design is the design made smaller: there the multiples stay whole in the layout's measure.
    const mul = (want, least) => zd < 1 ? Math.floor(clamp(want, least, 6) + .001) : Math.max(Math.ceil(least * zd - .01), Math.floor(clamp(want, least, 6) * zd + .01)) / zd;
    const mf = mul((top - 152) / 128, 2), mm = mul(Math.min(mf - 1, (top - 210) / 128), 2), pad = Math.round(W * .075), me = { mul: mm, w: 96 * mm, h: 128 * mm }, foe = { mul: mf, w: 96 * mf, h: 128 * mf };
    me.x = px(pad); me.y = px(top - 150 - me.h); foe.x = px(W - 22 - foe.w); foe.y = px(top - 136 - foe.h);
    const pw = place && place.w || 364, ph = place && place.h || 150; let bm = Math.max(1, Math.ceil(W * .9 / pw)); while (!whole(bm) && bm < 12) bm++;
    const cardsTop = Math.round(clamp(top - CH - 172, 70, foe.y + 34));
    // the enemy's plate is at least 348 wide, whatever its figure: wide enough for the longest names
    return { W, H, z, top, me, foe, meInfo: { x: Math.round(me.x) - 24, y: Math.round(me.y + me.h) + 14, w: Math.round(me.w) + 48 }, meSh: { x: Math.round(me.x + me.w) + 18, y: Math.round(me.y + me.h / 3) }, foeInfo: { x: Math.round(foe.x + foe.w) - Math.max(Math.round(foe.w), 348), y: Math.round(foe.y + foe.h) + 11, w: Math.max(Math.round(foe.w), 348) }, foeSh: { x: Math.round(foe.x) - 76, y: Math.round(foe.y + foe.h * .52) },
      cards: { right: Math.round(foe.x) - 90, top: cardsTop, limit: Math.max(Math.round(W * .375), Math.round(me.x + me.w) + 18 + 64 + 136) }, played: { x: Math.round(me.x + me.w) + 140, y: Math.round(me.y) + 112 }, hand: { l: 240, r: W - 240, y: top + 24 }, effort: { cx: Math.round(W * .0856), y: top + 48 }, acts: { x: W - 208, y: top + 38, w: 160 },
      bg: { m: bm, w: pw, h: ph, x: Math.round((W - pw * bm) / 2), y: -20 } }; }
  function foeX(n) { const step = n < 2 ? 0 : Math.min(224, Math.floor((L.cards.right - L.cards.limit - CW) / (n - 1))), left = L.cards.right - CW - step * (n - 1); return Array.from({ length: Math.max(n, 1) }, (_, i) => left + i * step); }
  // The hand lies flat. Up to five cards lie apart; more are drawn a little smaller and overlap, and the cards beside a raised one make room.
  function handX(n) { const A = L.hand.r - L.hand.l, wide = n > 5, pl = wide ? 27 : 0, pr = wide ? 40 : 0, s = wide ? clamp((A - pl - pr) / (n * CW * .8), .8, 1) : 1, w = CW * s;
    const step = n < 2 ? 0 : Math.min(220, Math.floor((A - pl - pr - w) / (n - 1))), x0 = Math.round(wide ? L.hand.l + pl : L.hand.l + (A - w - step * (n - 1)) / 2), span = step * (n - 1) + w, need = clamp(246 - step, 0, 64), free = Math.max(0, A - span) / 2;
    // The cards beside a raised one make room, as far as the things beside the hand let them. Where that is not enough, the raised card leans
    // to the left, so that the cost of the card to its right stays in sight.
    const part = wide ? pr : Math.min(need, Math.floor(free + 22)), partl = wide ? pl : Math.min(need, Math.floor(free + 40)), nudge = wide ? 0 : Math.min(need - part, 34);
    return { xs: Array.from({ length: n }, (_, i) => x0 + i * step), part, partl, nudge, s, w }; }
  const at = { fig: a => a === 'me' ? { k: 'me', x: L.me.x + L.me.w / 2, y: L.me.y + L.me.h * .36 } : { k: 'foe', x: L.foe.x + L.foe.w / 2, y: L.foe.y + L.foe.h * .36 }, sh: a => a === 'me' ? { k: 'shme', x: L.meSh.x + 32, y: L.meSh.y + 6 } : { k: 'shfoe', x: L.foeSh.x + 32, y: L.foeSh.y + 6 },
    effort: () => ({ k: 'eff', x: L.effort.cx, y: L.effort.y + 40 }), nerve: () => ({ k: 'nrv', x: L.acts.x + L.acts.w / 2, y: L.acts.y + 96 }), cards: () => ({ k: 'fc', x: L.cards.right - CW / 2, y: L.cards.top + 60 }), mid: () => ({ k: 'mid', x: Math.round((L.meSh.x + 64 + foeX(S.fight.foe.shown.length)[0] - 122) / 2), y: Math.round(L.top * .3) }), hand: () => ({ k: 'hand', x: L.W / 2, y: L.top + 4 }) };

  // ------------------------------------------------------------------------------------------------ the state as it is shown
  // What the screen shows is a copy of a few numbers. While an action plays out, the events change the copy; afterwards it is taken from the state again.
  function snap() { const F = S.fight, f = F.foe; return { round: F.round, me: { body: S.me.body, max: S.me.max, guard: F.me.guard, hex: F.me.hex, bleed: F.me.bleed, weak: F.me.weak, nerve: S.me.nerve, effort: F.turn.effort },
    foe: { body: f.body, max: f.max, guard: f.guard, hex: f.hex, bleed: f.bleed, fear: f.fear, weak: f.weak, counter: f.counter, stalled: f.stalled }, draw: F.draw.length, discard: F.discard.length, hand: F.hand.map(c => c.uid), noFoe: false }; }
  // the state before a run of events: the events undone, last first. Whatever the engine changed without an event stays as it is now.
  function rewind(ev) { const v = snap();
    for (let i = ev.length - 1; i >= 0; i--) { const e = ev[i]; switch (e.t) {
      case 'guard': v[e.who].guard -= e.n; break; case 'hit': v[other(e.who)].guard += e.guard; break; case 'broken': v[e.who].guard += e.n; break; case 'lose': v[e.who].body += e.n; break; case 'heal': v[e.who].body -= e.n; break;
      case 'effort': v.me.effort -= e.n; break; case 'nerve': v.me.nerve -= e.n; break; case 'fear': v.foe.fear -= e.n; break; case 'draw': v.draw++; v.hand = v.hand.filter(u => u !== e.uid); break;
      case 'shuffle': v.discard = v.draw; v.draw = 0; break; case 'burden': v.discard--; break; case 'reveal': v.noFoe = true; break; } }
    for (const a of ['me', 'foe']) { v[a].guard = Math.max(0, v[a].guard); v[a].body = clamp(v[a].body, 0, v[a].max); } v.me.effort = Math.max(0, v.me.effort); v.me.nerve = clamp(v.me.nerve, 0, S.me.nerveMax); v.foe.fear = Math.max(0, v.foe.fear); v.discard = Math.max(0, v.discard); return v; }
  const breakAt = v => { const f = S.fight.foe; return f.breakAt > 0 && !f.stands ? Math.min(f.max / 2, f.breakAt + v.fear) : 0; };

  // ------------------------------------------------------------------------------------------------ the parts of the screen
  // what lies on a fighter, as small plates: its natures first, then what has been done to it. When there are many, the words go and the symbols stay.
  function chipsHtml(a, v) { const F = S.fight, f = F.foe, list = [], add = (ic, n, word, tip) => list.push({ ic, n, word, tip }), status = k => { if (v[k]) add(k, v[k], K.gloss(k).name); };
    const weak = who => ({ h: 'Weakened', i: 'weak', t: `Each of ${who === 'me' ? 'your' : 'its'} attacks deals ${F[who].weakBy} less, for ${plural(v.weak, 'round')} more.` });
    if (a === 'foe') { for (const n of f.natures || []) { const g = K.gloss(n); list.push({ tag: g ? g.name : n, tip: g ? n : null }); }
      if (f.armour) add('armour', f.armour, 'Armour'); status('hex'); status('bleed'); status('fear'); if (v.weak) add('weak', v.weak, 'Weakened', weak('foe')); if (v.counter) add('counter', v.counter, 'Counter'); if (v.stalled) add('hourglass', null, 'Stalled', 'stalled');
      if (f.band) { const men = Math.ceil(Math.max(0, v.body) / f.band); add('companion', men, men === 1 ? 'man' : 'men', 'band'); }
      if (f.rage) add('nerve', f.rage, 'Rage', { h: 'Rage', t: 'It keeps count. Some of its cards grow with the count.' }); }
    else { status('hex'); status('bleed'); if (v.weak) add('weak', v.weak, 'Weakened', weak('me')); }
    const tight = list.length > 5;
    return list.map(c => c.tag ? `<span class="chip tagc"${K.tip(c.tip)}>${K.esc(c.tag)}</span>` : K.chip(c.ic, c.n == null ? c.word : tight ? `<b>${c.n}</b>` : c.word === 'Weakened' ? `Weakened <b>${c.n}</b>` : `<b>${c.n}</b> ${c.word}`, c.tip === undefined ? {} : { tip: c.tip })).join(''); }
  function bgHtml() { const b = L.bg, src = place ? place.src || K.art('place', place.art) : null;
    // The stage is a dark one, and its words are made for dark ground. A picture that is bright is brought down to dusk: each part by how bright the
    // picture is around it, so that a dark picture stays as it is, a bright thing in it keeps its light, and colours keep their hue. place.dusk: false leaves it be.
    const gain = '1 1 .8 .65 .54 .45 .39 .34 .3 .27 .24', dusk = place && place.dusk === false ? '' : `<svg class="gv-defs" width="0" height="0" aria-hidden="true"><filter id="gv-dusk" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation=".3 .5" result="b"/><feColorMatrix in="b" type="matrix" values=".2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 0 0 0 0 1" result="l"/><feComponentTransfer in="l" result="g"><feFuncR type="table" tableValues="${gain}"/><feFuncG type="table" tableValues="${gain}"/><feFuncB type="table" tableValues="${gain}"/></feComponentTransfer><feComposite in="SourceGraphic" in2="g" operator="arithmetic" k1="1" k2="0" k3="0" k4="0"/></filter></svg>`;
    return (src ? `${dusk}<div class="gv-bg${dusk ? ' dusk' : ''}" style="left:${b.x}px;top:${b.y}px">${K.pix(src, b.w, b.h, b.m, '', dusk ? 'dusk' : '')}</div>` : `<div class="gv-bg none" style="height:${L.top}px"></div>`) + `<div class="gv-veil" style="height:${L.top + 4}px"></div><div class="gv-under" style="height:${BAND}px"></div>`; }
  function topHtml() { const F = S.fight, t = F.terms || {}, R = X.RULES, tipr = { h: `Round ${V.round}`, t: [t.leaveAfter ? `It withdraws after round ${t.leaveAfter}.` : null, X.CARDS.weariness ? `From round ${R.wearyAt}, a ${X.CARDS.weariness.name} joins your deck every round.` : null] };
    return `<div class="gv-top"><span class="t-label"><span${tipr.t.some(Boolean) ? K.tip(tipr) : ''}>Round ${V.round}${t.leaveAfter ? ' of ' + t.leaveAfter : ''}</span></span><span class="t-name">${K.esc(place && place.name || '')}</span><span class="t-label"${L.foe.y < 34 ? ` style="position:relative;right:${Math.round(L.W - L.foe.x - 14)}px"` : ''}>${K.icon('pile')} Deck ${S.me.deck.length}</span></div>`; }
  function termLines() { const t = S.fight.terms; if (!t) return []; const out = []; let came = false;
    for (const k of Object.keys(t)) { if (t[k] == null || t[k] === false) continue; if (['body', 'max', 'hex', 'fear'].includes(k)) { if (!came) out.push('It comes back as you left it.'); came = true; continue; } const s = TERMS[k] && TERMS[k](t[k]); if (s) out.push(s); } return out; }
  // The law of the place stands in full where there is room above your figure; where it would reach the figure, only its name stands there
  // and the rest opens from the name.
  function termsHtml(short) { const t = S.fight.terms, said = o.terms || (t && (t.name || t.rule) ? t : null), lines = termLines(); if (!said && !lines.length) return '';
    const name = said && said.name, rule = said && said.rule, label = name ? 'The law of the place' : 'Terms of this fight', all = rule ? [rule] : lines, show = rule ? [rule] : lines.slice(0, 3), more = all.length - show.length;
    if (short) return `<div class="gv-terms law short" style="left:28px;top:44px"><div class="lawname">${K.icon('law')}<span class="term"${K.tip({ h: name || label, i: 'law', t: all })}>${K.esc(name || label)}</span></div></div>`;
    return `<div class="gv-terms law" style="left:28px;top:44px"><div class="t-label">${K.icon('law')} ${label}</div>${name ? `<div class="lawname">${K.esc(name)}</div>` : ''}<p>${show.map(K.esc).join(' ')}${more > 0 ? ` <span class="term"${K.tip({ h: name || label, i: 'law', t: all })}>and ${more} more</span>` : ''}</p></div>`; }
  function meHtml() { const F = S.fight, v = V.me, P = st.P, lose = P && !hidden() ? P.taken : 0, scar = F.pw.scar || X.RULES.woundAt;
    return `<div class="gv-fig gv-fig-me${F.done === 'dead' ? ' down' : ''}" style="left:${L.me.x}px;top:${L.me.y}px">${K.figure(you.fig, L.me.mul)}</div>
      <div class="gv-side gv-me" style="left:${L.meInfo.x}px;top:${L.meInfo.y}px;width:${L.meInfo.w}px"><div class="t-name">${K.esc(you.name)}</div>${K.bar(v.body, v.max, { me: 1, lose })}
        <div class="barnum"><span class="val"${K.tip({ h: 'Body', i: 'body', t: [K.glossary.body.text, `Lose ${scar} or more in one round and a Wound joins your deck.`] })}>${K.icon('body')}<span class="bnum">${Math.max(0, v.body)} / ${v.max}</span></span><small class="lose"${K.tip({ h: 'If the round ended now', t: `You would lose ${lose} Body.` })}>${lose ? `${lose} to lose` : ''}</small></div>
        <div class="chips">${chipsHtml('me', v)}</div></div>
      <div class="gv-sh gv-sh-me" style="left:${L.meSh.x}px;top:${L.meSh.y}px">${K.shield(v.guard)}<div class="t-label">Guard</div></div>`; }
  function riders() { const F = S.fight, T = F.turn, P = F.pw, N = F.nx, out = [], add = (ic, html, h, t) => out.push(K.chip(ic, html, { tip: { h, i: ic, t } })), sg = K.signed, edge = T.edge + P.edge;
    if (edge) add('fight', `Attacks <b>${sg(edge)}</b>`, 'Your attacks', `Each of your attacks deals ${edge} more${P.edge && !T.edge ? ' for the rest of the fight' : P.edge ? `: ${P.edge} for the fight, ${T.edge} this round` : ' this round'}.`);
    if (T.once) add('fight', `Next attack <b>${sg(T.once)}</b>`, 'Your next attack', `Your next attack deals ${T.once} more.`);
    if (T.guardOnce) add('guard', `Next guard <b>${sg(T.guardOnce)}</b>`, 'Your next guard', `The next guard card you play gives ${T.guardOnce} more.`);
    if (T.cut) add('weak', `Its attacks <b>${sg(-T.cut)}</b>`, 'Its attacks', `Its attacks lose ${T.cut} in all this round.`);
    if (T.cap != null) add('body', `Lose <b>${T.cap}</b> at most`, 'A limit', `You lose no more than ${T.cap} Body this round.`);
    if (T.spared) add('body', 'A killing blow leaves <b>1</b>', 'Spared', 'A blow that would kill you this round leaves you at 1 Body.');
    if (T.untouched) add('guard', 'Untouched', 'Untouched', 'Its blows deal nothing this round.');
    if (T.hexOnHit) add('hex', `Hex <b>${T.hexOnHit}</b> on a hit`, 'Hex on a hit', `Each of your attacks that takes Body this round also gives ${T.hexOnHit} Hex.`);
    if (T.noHeal) add('none', 'It cannot heal', 'No healing', 'The enemy cannot heal this round.'); if (T.noWound) add('wound', 'No Wound', 'No Wound', 'No Wound joins your deck this round, whatever you lose.');
    if (T.salt) add('bleed', 'Its Bleed stays', 'Salt', 'Its Bleed is not halved this round.');
    if (F.me.keep || P.keep) add('guard', 'Guard kept', 'Guard kept', P.keep ? 'Your Guard is kept from round to round.' : 'Your Guard stays for the next round.');
    if (P.guard) add('guard', `Guard <b>${sg(P.guard)}</b> a round`, 'Guard each round', `You begin every round with ${P.guard} Guard.`); if (P.noGuard) add('none', 'No Guard', 'No Guard', 'You cannot gain Guard in this fight.');
    if (P.bleedOnHit) add('bleed', `Bleed <b>${P.bleedOnHit}</b> on a hit`, 'Bleed on a hit', `Each of your attacks that takes Body also gives ${P.bleedOnHit} Bleed.`); if (P.caltrops) add('fight', `Caltrops <b>${P.caltrops}</b>`, 'Caltrops', `Each of its cards that strikes costs it ${P.caltrops} Body first.`);
    if (P.firstAttack) add('effort', `First attack <b>${sg(-P.firstAttack)}</b>`, 'Your first attack', `Your first attack each round costs ${P.firstAttack} less.`); if (P.calm) add('effort', `<b>${sg(P.calm)}</b> when you steel yourself`, 'Calm', `You gain ${P.calm} Effort when you spend Nerve.`);
    if (P.scar) add('wound', `Wound at <b>${P.scar}</b>`, 'Scarred', `A Wound joins your deck only when you lose ${P.scar} Body or more in a round.`); if (P.noYield) add('none', 'No yielding', 'No yielding', 'You cannot yield in this fight.');
    for (const d of F.doom) add('skull', `Doom <b>${d.n}</b>`, 'Doom', `${d.on === 'me' ? 'You lose' : 'It loses'} ${d.n} Body when round ${d.at} ends.`);
    const nx = [N.effort ? `${sg(N.effort)} Effort` : '', N.draw ? `${sg(N.draw)} ${Math.abs(N.draw) === 1 ? 'card' : 'cards'}` : '', N.guard ? `${N.guard} Guard` : '', N.once ? `first attack ${sg(N.once)}` : '', N.cut ? `its attacks ${sg(-N.cut)}` : ''].filter(Boolean);
    if (nx.length) add('hourglass', `Next round: ${nx.join(', ')}`, 'Next round', 'What you have set up for the round to come.');
    return out.join(''); }
  function playedHtml() { const r = riders(), f = S.fight.foe, n = f.shown.length, low = f.pace > 1 || n > 1; if (!st.played.length && !r) return '';   // an enemy with several cards needs the middle: the list moves below them
    const x = low ? L.meSh.x + 26 : L.played.x, y = low ? L.cards.top + CH + 24 : L.played.y, w = low ? L.cards.right - 346 - x : Math.max(190, foeX(n)[0] - 150 - x);
    return `<div class="gv-played" style="left:${x}px;top:${y}px;width:${w}px">${st.played.length ? `<div class="t-label">Played this round</div><div class="played">${st.played.map(c => K.mini(c, S)).join('')}</div>` : ''}${r ? `<div class="riders">${r}</div>` : ''}</div>`; }
  function foeHtml() { const F = S.fight, f = F.foe, v = V.foe, D = X.FOES[f.id] || {}, P = st.P, lose = P && !hidden() ? P.foeLoses : 0, mark = breakAt(v), canYield = !!D.yields && !F.pw.noYield && !(F.terms && F.terms.noYield);
    const how = F.done === 'slain' ? ' down' : F.done === 'broke' || F.done === 'left' ? ' fled' : '';
    const tipn = { h: f.name, k: f.lvl ? `Depth ${f.lvl}` : null, t: [D.line, D.habit], foot: canYield ? `If you yield: ${D.yields}` : 'It takes no yield.' };
    const tipb = { h: 'Body', i: 'body', t: [`${f.name} is slain at 0.`, mark ? `It breaks at ${mark} Body or less${v.fear ? `: ${f.breakAt}, and ${mark - f.breakAt} for its Fear` : ''}.` : 'It does not break.'] };
    return `<div class="gv-fig gv-fig-foe${how}" style="left:${L.foe.x}px;top:${L.foe.y}px">${K.figure(D.fig, L.foe.mul)}</div>
      <div class="gv-side gv-foe" style="left:${L.foeInfo.x}px;top:${L.foeInfo.y}px;width:${L.foeInfo.w}px"><div class="t-name"><span${K.tip(tipn)}>${K.esc(f.name)}</span></div>${K.bar(v.body, v.max, { lose, mark })}
        <div class="barnum"><span class="val"${K.tip(tipb)}>${K.icon('body')}<span class="bnum">${Math.max(0, v.body)} / ${v.max}</span></span><small class="lose"${K.tip({ h: 'If the round ended now', t: `It would lose ${lose} Body.` })}>${lose ? `${lose} to lose` : ''}</small>${mark ? `<span class="brk"${K.tip('breaks')}>breaks at <span class="bat">${mark}</span></span>` : ''}</div>
        <div class="chips">${chipsHtml('foe', v)}</div></div>
      <div class="gv-sh gv-sh-foe" style="left:${L.foeSh.x}px;top:${L.foeSh.y}px">${K.shield(v.guard)}<div class="t-label">Guard</div></div>`; }
  function foeTags(c, Kd) { const f = S.fight.foe, t = (word, spec) => `<span${K.tip(spec)}>${word}</span>`;
    if (f.stalled) return [{ html: t('Stalled', 'stalled'), cls: 'grey' }]; if (c.gone) return [{ html: st.spoiled[c.uid] ? t('Spoiled', 'spoil') : 'Stopped', cls: 'grey' }];
    const p = [], rule = w => (K.gloss(w) || {}).text || null, stays = Kd.wind === c.id;
    if (stays) p.push(t('Stays', { h: 'Stays', i: 'hourglass', t: [rule('stays'), Kd.spoil ? null : 'Nothing takes this one off the table.'] }));
    else if (Kd.wind) { const B = X.CARDS[Kd.wind]; p.push(t('Wind-up', { h: 'Wind-up', i: 'hourglass', t: [rule('wind-up'), B ? `This one brings ${B.name}.` : null] })); }
    if (Kd.wind && Kd.spoil) p.push(t(`${stays ? 'Break' : 'Spoil'} ${Math.min(f.lostNow, Kd.spoil)} / ${Kd.spoil}`, { h: stays ? 'To be rid of it' : 'Spoil', i: 'none', t: [stays ? `Take ${Kd.spoil} from its Body in one round and the card is gone.` : rule('spoil'), `It has lost ${f.lostNow} of the ${Kd.spoil} this round.`] }));
    if (Kd.counter) p.push(t(`Counter ${Kd.counter}`, 'counter')); return p.length ? [{ html: p.join(' · '), cls: Kd.counter && !Kd.wind ? 'red' : '' }] : []; }
  const foeCard = c => { const f = S.fight.foe, D = X.FOES[f.id] || {}, Kd = X.def(c); return K.card(c, S, { side: 'foe', cls: c.gone || f.stalled ? 'struck' : '', tag: foeTags(c, Kd), traits: D.signature === c.id ? [SIGN] : [] }); };
  function foeCardsHtml(none) { const F = S.fight, f = F.foe, n = none ? 0 : f.shown.length, xs = foeX(n), hid = hidden(), left = xs[0], lab = none ? '' : !n ? 'It plays nothing this round' : f.stalled ? 'It is stalled this round' : hid ? 'It plays this round, unseen' : 'It plays this round';
    return `<div class="gv-foecards" style="top:${L.cards.top}px"><span class="t-label" style="left:${left}px;width:${L.cards.right - left}px">${lab}</span>
      ${none ? '' : f.shown.map((c, i) => `<div class="fc" data-fuid="${c.uid}" style="left:${xs[i]}px;z-index:${i + 1}">${hid ? K.back() : foeCard(c)}</div>`).join('')}
      <button type="button" class="gv-fdeck" data-do="foedeck" style="left:${left - 14 - 108}px;top:40px">${K.back({ scale: .5, n: f.list.length })}<span class="t-label">Its deck · ${f.list.length}</span></button></div>`; }
  // tight 0: in full. 1: the coming rounds on one line, in full on hover. 2: the words say only what the numbers do not. fitFore() takes the first that fits.
  function foreHtml(tight) { tight = tight || 0; const F = S.fight, f = F.foe, P = st.P; if (F.done || !P) return ''; const g = F.me.guard, hid = hidden(), num = (cls, ic, n, tip) => `<span class="${cls}"${K.tip(tip)}>${K.icon(ic)}${n}</span>`; let clash;
    if (hid) clash = `<div class="clash calm"><div class="warn quiet" style="margin:0">${K.icon('hidden')}<span>You do not see what it plays. You stand with ${g} Guard.</span></div></div>`;
    else { const exact = Math.max(0, P.incoming - g) === P.taken, lines = [], kw = (w, k) => `<b class="kw"${K.tip(k)}>${w}</b>`;
      if (P.end === 'dead') lines.push(`<div class="warn">${K.icon('skull')}<span>This round would kill you.</span></div>`);
      else if (P.taken) { const say = tight < 2 ? `You lose ${P.taken}.${exact ? '' : ' Guard does not stop all of it.'}${P.wound ? ` A ${kw('Wound', 'wound')} joins your deck.` : ''}` : P.wound ? `A ${kw('Wound', 'wound')} joins your deck.` : exact ? '' : 'Guard does not stop all of it.';
        if (say) lines.push(`<div class="warn">${K.icon(P.wound ? 'wound' : 'body')}<span>${say}</span></div>`); }
      else if (P.incoming) lines.push(`<div class="warn fine">${K.icon('guard')}<span>Your Guard holds.</span></div>`);
      else lines.push(`<div class="warn quiet" style="margin:0">${K.icon('none')}<span>It does not strike this round.</span></div>`);
      if (P.end === 'slain' || P.end === 'broke') lines.push(`<div class="warn fine">${K.icon('tick')}<span>${P.end === 'slain' ? 'It dies' : 'It breaks'} when the round ends.</span></div>`);
      const row = P.incoming || P.taken ? `<div class="sumrow">${num('bad', 'fight', P.incoming, { h: 'Its blows', i: 'fight', t: 'What its cards would deal this round, before your Guard.' })}<i>−</i>${num('steel', 'guard', g, 'guard')}<i>${exact ? '=' : '→'}</i>${num('res ' + (P.taken ? 'bad' : 'fine'), 'body', P.taken, { h: 'If the round ended now', i: 'body', t: [`You would lose ${P.taken} Body.`, exact ? null : 'Hex, Bleed, a Counter or a price are counted in. Guard does not stop those.'] })}</div>` : '';
      clash = `<div class="clash${P.incoming || P.taken ? '' : ' calm'}">${row}${lines.join('')}</div>`; }
    const rows = []; if (!hid) { if (F.ahead && F.ahead.length) F.ahead.forEach((ids, i) => rows.push([i ? `In ${i + 1} rounds` : 'Next round', ids, 0])); else if (f.next && X.CARDS[f.next] && f.shown.some(c => X.def(c).wind && !c.gone)) rows.push(['Next round', [f.next], f.pace - 1]); }
    const unseen = n => `<span class="more"${K.tip({ h: 'Unseen', i: 'hidden', t: `It plays ${n} more that you do not see yet.` })}>+${n}${K.icon('hidden')}</span>`, one = rows.length === 1 && rows[0][1].length === 1;
    const ahead = !rows.length ? '' : tight && !one ? `<div class="ahead"><div>${K.icon('hourglass')}${K.term({ h: rows.length > 1 ? 'The coming rounds' : 'The coming round', i: 'hourglass', t: rows.map(([lab, ids, more]) => `**${lab}**: ${ids.map(id => (X.CARDS[id] || { name: 'a card' }).name).join(', ')}${more > 0 ? `, and ${more} unseen` : ''}.`) }, rows.length > 1 ? `The coming ${rows.length} rounds` : 'The coming round')}</div></div>`
      : `<div class="ahead">${rows.map(([lab, ids, more]) => `<div><span class="t-label">${lab}</span>${ids.map(id => K.mini(id, S, { side: 'foe' })).join('')}${more > 0 ? unseen(more) : ''}</div>`).join('')}</div>`;
    return `<div class="gv-fore${tight ? ' tight' + tight : ''}" style="right:${L.W - L.cards.right}px;top:${L.cards.top + CH + 12}px">${clash}${ahead}</div>`; }
  // The forecast never reaches the hand: where its full form would, a shorter one is taken.
  function fitFore() { for (let t = 0; t < 3; t++) { const n = q('.gv-fore'); if (!n) return; if (t) n.outerHTML = foreHtml(t); const m = q('.gv-fore'); if (!m || m.offsetTop + m.offsetHeight <= L.top - 5) return; } }
  function effortHtml() { const R = X.RULES, n = V.me.effort; if (st.peak.round !== V.round) st.peak = { round: V.round, n: 0 }; st.peak.n = Math.max(st.peak.n, n, R.effort); const of = st.peak.n;
    return `<div class="gv-effort" style="left:${L.effort.cx - 75}px;top:${L.effort.y}px"><div class="t-label">Effort</div>${K.lozenge(n)}<div class="t-label">of ${of}</div>${K.gems(Math.min(n, 8), Math.min(of, 8), { small: true })}</div>`; }
  function pilesHtml() { const y = L.H - 92, pile = (cls, what, n, x) => `<button type="button" class="gv-pile ${cls}" data-do="${what}" style="left:${x}px;top:${y}px">${K.back({ scale: .25, n })}<span class="t-label">${what}<b>${n}</b></span></button>`;
    return pile('gv-draw', 'draw', V.draw, L.effort.cx - 62) + pile('gv-disc', 'discard', V.discard, L.acts.x + 18); }
  function slotHtml(c, i, H) { const F = S.fight, asking = !!F.ask, why = F.done ? ' ' : X.refusal(S, c), cost = X.cost(S, c), costly = why && cost != null && cost > F.turn.effort, tags = [];
    if (c.held) tags.push({ html: `<span${K.tip('held')}>Held</span> · ${plural(c.held, 'round')}` }); if (why && why.trim() && !asking) tags.push({ html: K.esc(why), cls: 'why' });
    return `<div class="slot${st.sel.includes(c.uid) ? ' sel' : ''}" data-uid="${c.uid}" style="left:${H.xs[i]}px;top:${L.hand.y}px;z-index:${i + 1}">${K.card(c, S, { cls: (asking ? '' : why ? 'dim' + (costly ? ' costly' : '') : 'playable') + (st.fresh[c.uid] ? ' offered' : ''), tag: tags })}</div>`; }
  const handVars = H => `--part:${H.part}px;--partl:${H.partl}px;--nudge:${H.nudge}px;--hs:${H.s}`;
  function handHtml(uids) { const F = S.fight, H = handX(F.hand.length); return `<div class="gv-hand" style="${handVars(H)}">${F.hand.map((c, i) => uids.includes(c.uid) ? slotHtml(c, i, H) : '').join('')}</div>`; }
  function actsHtml() { const F = S.fight, D = X.FOES[F.foe.id] || {}, canYield = !!D.yields && !F.pw.noYield && !(F.terms && F.terms.noYield), off = !!F.done || !!F.ask;
    return `<div class="gv-acts" style="left:${L.acts.x}px;top:${L.acts.y}px;width:${L.acts.w}px">${K.btn('End the round<small class="key">Space</small>', { attrs: 'data-do="end"', off })}${K.btn('Steel yourself', { quiet: true, attrs: 'data-do="nerve"', off: off || S.me.nerve < 1 || !F.hand.length })}
      <div class="gv-nerve"><span${K.tip({ h: 'Nerve', i: 'nerve', k: `${V.me.nerve} of ${S.me.nerveMax}`, t: K.glossary.nerve.text })}>${K.pips(V.me.nerve, S.me.nerveMax, { icon: 'nerve' })}</span></div><div class="t-label">1 ${K.term('nerve', 'Nerve')} · a new hand</div>
      ${canYield && !F.done ? K.btn('Yield', { quiet: true, attrs: 'data-do="yield"', off }) : ''}</div>`; }
  function askHtml() { const A = S.fight.ask; if (!A || S.fight.done) return ''; const k = st.sel.length;
    return `<div class="gv-ask" style="right:${Math.round(L.W - Math.min(L.W / 2 + 180, L.cards.right - 334))}px;top:${L.top - 54}px"><b>Choose ${A.n} to discard</b><span class="t-label">${k} of ${A.n}</span>${K.btn('Discard', { attrs: 'data-do="choose"', off: k !== A.n })}</div>`; }

  // ------------------------------------------------------------------------------------------------ sheets over the fight
  const grouped = list => { const m = new Map(); for (const c of list) { const k = c.id + (c.up ? '+' : ''); if (!m.has(k)) m.set(k, { c: { id: c.id, up: c.up }, n: 0 }); m.get(k).n++; }
    return [...m.values()].sort((a, b) => ORDER.indexOf(X.def(a.c).type) - ORDER.indexOf(X.def(b.c).type) || X.def(a.c).name.localeCompare(X.def(b.c).name)); };
  const grid = (list, side) => list.length ? `<div class="kit-grid">${grouped(list).map(g => K.card(g.c, S, { side, tag: g.n > 1 ? { html: '×' + g.n, cls: 'count' } : null })).join('')}</div>` : '<div class="empty">Nothing lies here.</div>';
  function overHtml() { const F = S.fight, f = F.foe, D = X.FOES[f.id] || {}, w = `width:${Math.min(L.W - 120, 6 * CW + 5 * 14 + 70)}px`;
    switch (st.over) {
      case 'draw': return K.sheet({ title: `Draw pile · ${plural(F.draw.length, 'card')}`, sub: 'In no order', body: grid(F.draw), style: w });
      case 'discard': return K.sheet({ title: `Discard pile · ${plural(F.discard.length, 'card')}`, sub: 'Shuffled back when the draw pile runs out', body: grid(F.discard) + (F.spent.length ? `<h4 class="part">Out for this fight · ${F.spent.length}</h4>${grid(F.spent)}` : ''), style: w });
      case 'foedeck': { const known = X.known(S), n = known.reduce((s, k) => s + k.n, 0), blind = known.filter(k => !k.id).reduce((s, k) => s + k.n, 0);
        return K.sheet({ title: `${K.esc(f.name)} · a deck of ${n}`, sub: blind ? 'A card is known once it has been shown' : 'You know this deck', style: w, body: `<div class="kit-grid">${known.filter(k => k.id).map(k => K.card(k.id, S, { side: 'foe', tag: k.n > 1 ? { html: '×' + k.n, cls: 'count' } : null })).join('')}${blind ? `<div class="gb">${K.back()}<span class="tag">${plural(blind, 'card')} unseen</span></div>` : ''}</div>` }); }
      case 'yield': return K.sheet({ title: 'Yield?', close: false, body: `<div class="yieldp"><p>You give up the fight. The price of ${K.esc(f.name)}:</p><p class="price">${K.esc(D.yields || '')}</p></div>`, foot: K.btn('Yield', { attrs: 'data-do="yes"' }) + K.btn('Fight on', { quiet: true, attrs: 'data-close="1"' }) });
      case 'end': { const how = F.done, name = K.esc(f.name), lost = how === 'dead' || how === 'yield', T = { slain: ['Won', name, 'Slain. The fight is yours.'], broke: ['Won', name, 'Broken. The enemy has had enough, and gives up the fight.'], yield: ['Given up', 'You yield', D.yields || 'The fight is over.'], dead: ['The end', 'You are dead', `You fall to ${f.name}.`], left: ['Unfinished', name, 'Gone from the field. The fight ends with neither side beaten.'] }[how] || ['Over', 'The fight is over', ''];
        const tally = [K.val('hourglass', F.round, { label: F.round === 1 ? 'round' : 'rounds', tip: null }), K.val('body', `${Math.max(0, S.me.body)} / ${S.me.max}`, { label: 'Body', tip: 'body' })]; if (st.wounds) tally.push(K.val('wound', st.wounds, { label: st.wounds === 1 ? 'Wound taken' : 'Wounds taken', tip: 'wound' })); if (f.took) tally.push(K.val('coin', f.took, { label: 'coin taken from you', tip: 'coin' }));
        return K.sheet({ close: false, body: `<div class="endp${lost ? ' lost' : ''}"><div class="t-label">${T[0]}</div><h3>${T[1]}</h3><p>${K.esc(T[2])}</p><div class="tally">${tally.join('')}</div></div>`, foot: K.btn(how === 'dead' ? 'So it ends' : 'Go on', { attrs: 'data-do="leave"' }) }); }
    } return ''; }
  function renderOver() { if (S.fight.done && !st.busy) st.over = 'end'; over.style.cssText = `width:${L.W}px;height:${L.H}px;pointer-events:${st.over ? 'auto' : 'none'}`; over.innerHTML = st.over ? overHtml() : ''; }

  // ------------------------------------------------------------------------------------------------ drawing the screen
  // With no argument the screen is the state. During an action it is given the numbers to show instead.
  function render(pre) { const F = S.fight; L = layout(); V = pre || snap(); st.P = F.done ? null : X.preview(S); if (!F.ask) st.sel = [];
    gv.style.width = L.W + 'px'; gv.style.height = L.H + 'px'; gv.style.transform = L.z === 1 ? '' : `scale(${L.z})`; gv.classList.toggle('fast', st.fast); gv.classList.toggle('asking', !!F.ask);
    const bh = bgHtml(); if (st.bg !== bh) back.innerHTML = st.bg = bh;   // the ground is kept from one render to the next
    main.innerHTML = topHtml() + termsHtml() + meHtml() + playedHtml() + foeHtml() + foeCardsHtml(V.noFoe) + foreHtml() + effortHtml() + pilesHtml() + handHtml(V.hand) + actsHtml() + askHtml();
    fitFore(); const law = q('.gv-terms'); if (law && law.offsetTop + law.offsetHeight > L.me.y - 6) swap('.gv-terms', termsHtml(true));
    for (const nm of qa('.gv-side .t-name')) if (nm.scrollWidth > nm.clientWidth + 1) { nm.style.letterSpacing = '.06em'; nm.style.fontSize = Math.max(11.5, Math.floor(155 * nm.clientWidth / nm.scrollWidth) / 10) + 'px'; }   // a name longer than its place is set smaller
    renderOver(); }
  function updSide(a) { const v = V[a], box = q(a === 'me' ? '.gv-me' : '.gv-foe'); if (!box) return; const p = clamp(100 * v.body / Math.max(1, v.max), 0, 100) + '%', b = box.querySelector('.bar');
    b.querySelector('i').style.width = p; b.querySelector('s').style.width = p; box.querySelector('.bnum').textContent = `${Math.max(0, v.body)} / ${v.max}`; box.querySelector('.chips').innerHTML = chipsHtml(a, v);
    if (a === 'foe') { const em = b.querySelector('em'), m = breakAt(v), bat = box.querySelector('.bat'); if (em) em.style.left = clamp(100 * m / v.max, 0, 100) + '%'; if (bat) bat.textContent = m; }
    const sh = q(`.gv-sh-${a} .shield`); if (sh) { sh.classList.toggle('none', v.guard <= 0); sh.querySelector('b').textContent = Math.max(0, v.guard); } }
  const swap = (sel, html) => { const n = q(sel); if (n) n.outerHTML = html; };
  const updPiles = () => { const a = q('.gv-draw'), b = q('.gv-disc'); if (a) a.remove(); if (b) b.remove(); main.insertAdjacentHTML('beforeend', pilesHtml()); };
  function bump(sel) { const n = q(sel); if (!n) return; n.classList.remove('bump', 'hurt'); void n.offsetWidth; n.classList.add(sel.includes('gv-fig') ? 'hurt' : 'bump'); }
  function layHand() { const F = S.fight, H = handX(F.hand.length), box = q('.gv-hand'); if (box) box.style.cssText = handVars(H);
    qa('.slot').forEach(n => { const i = F.hand.findIndex(k => k.uid === +n.dataset.uid); if (i < 0) n.remove(); else { n.style.left = H.xs[i] + 'px'; n.style.zIndex = i + 1; } }); return H; }

  // ------------------------------------------------------------------------------------------------ what moves
  // One run of animation. A click or a key ends it early: waits fall through, running animations jump to their end.
  // What plays keeps to a clock of its own: each wait ends at the time it was meant to end, so a slow frame is made up for in the next step
  // and a sequence takes as long as it was written to take.
  function Runner() { const R = { skip: false, anims: new Set(), waits: new Set(), t: now() };
    R.wait = ms => { if (R.skip || ms <= 0) return Promise.resolve(); R.t = Math.max(R.t, now() - 90) + ms; const d = R.t - now(); if (d < 2) return Promise.resolve();
      return new Promise(res => { const w = { res }; w.id = setTimeout(() => { R.waits.delete(w); res(); }, d); R.waits.add(w); }); };
    R.anim = (node, frames, opt) => { if (!node || !node.animate) return Promise.resolve(); const a = node.animate(frames, Object.assign({ duration: 220, easing: EASE, fill: 'forwards' }, opt, R.skip ? { duration: 0, delay: 0 } : null)); R.anims.add(a); return a.finished.then(() => { R.anims.delete(a); }, () => { R.anims.delete(a); }); };
    R.run = (node, frames, opt) => { R.anim(node, frames, opt); return R.wait(((opt && opt.duration) || 220) + ((opt && opt.delay) || 0)); };   // an animation the sequence waits for
    R.stop = () => { R.skip = true; R.waits.forEach(w => { clearTimeout(w.id); w.res(); }); R.waits.clear(); R.anims.forEach(a => { try { a.finish(); } catch (e) { /* an endless or removed animation */ } }); st.live.forEach(a => { try { a.finish(); } catch (e) { /* gone */ } }); };
    return R; }
  async function flow(fn, turning) { if (st.busy) return; st.busy = true; st.over = null; gv.classList.add('busy'); gv.classList.toggle('turning', !!turning); K.tip.off = true; const R = st.run = Runner();
    try { await fn(R); } catch (e) { if (root.console) root.console.error(e); }
    fx.querySelectorAll('.fly:not(.late), .ring').forEach(n => n.remove()); st.run = null; st.busy = false; gv.classList.remove('busy', 'turning'); K.tip.off = false; if (gv.isConnected) render(); }
  // a number or a word that lifts off a place on the screen
  function pop(html, cls, p, opt) { if (st.fast || (st.run && st.run.skip)) return; opt = opt || {}; const n = st.pops[p.k] = (st.pops[p.k] || 0) + 1, d = doc.createElement('div'); d.className = 'pop ' + cls; d.innerHTML = html; d.style.left = p.x + 'px'; d.style.top = p.y + ((n - 1) % 4) * 32 + 'px'; fx.appendChild(d);
    const rise = opt.rise || 60, a = d.animate([{ transform: 'translateY(12px) scale(.6)', opacity: 0 }, { transform: 'translateY(-6px) scale(1.14)', opacity: 1, offset: .15 }, { transform: `translateY(${-rise * .55}px) scale(1)`, opacity: 1, offset: .7 }, { transform: `translateY(${-rise}px) scale(1)`, opacity: 0 }], { duration: opt.ms || 1050, easing: 'ease-out' });
    st.live.add(a); a.onfinish = a.oncancel = () => { d.remove(); st.live.delete(a); st.pops[p.k]--; }; }
  function ring(p) { if (st.fast || (st.run && st.run.skip)) return; const d = doc.createElement('div'); d.className = 'ring'; d.style.left = p.x + 'px'; d.style.top = p.y + 30 + 'px'; fx.appendChild(d); const a = d.animate([{ transform: 'scale(.5)', opacity: .9 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 380, easing: 'ease-out' }); st.live.add(a); a.onfinish = a.oncancel = () => { d.remove(); st.live.delete(a); }; }
  // something carried across the table: a holder in the layer above everything, placed by its top left corner
  const tf = p => `translate(${p.x}px, ${p.y}px) scale(${p.s == null ? 1 : p.s})`;
  function carrier(what, p) { const d = doc.createElement('div'); d.className = 'fly'; d.style.transformOrigin = '0 0'; d.style.transform = tf(p); if (typeof what === 'string') d.innerHTML = what; else d.appendChild(what); fx.appendChild(d); return d; }
  const pileSpot = (sel, s) => { const n = q(sel + ' .kit-back'), r = n ? rect(n) : { x: 0, y: 0, w: 54, h: 76 }; return { x: r.x + r.w / 2 - CW * s / 2, y: r.y + r.h / 2 - CH * s / 2, s }; };
  function say(line) { if (!line || st.fast) return; const d = doc.createElement('div'); d.className = 'gv-say'; d.textContent = line; d.style.right = L.W - L.foe.x + 14 + 'px'; d.style.top = L.foe.y + 30 + 'px'; fx.appendChild(d);
    const a = d.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none', offset: .08 }, { opacity: 1, transform: 'none', offset: .88 }, { opacity: 0, transform: 'none' }], { duration: 3600 }); a.onfinish = a.oncancel = () => d.remove(); }

  // one event of the engine, shown. c: who is acting, the card that acts, the runner.
  async function step(e, c) { const R = c.R, sg = K.signed, ic = K.icon, wait = ms => R.wait(ms * (c.q || 1));
    switch (e.t) {
      case 'hit': { const t = other(e.who); if (c.card) R.anim(c.card, [{ translate: '0 0' }, { translate: e.who === 'me' ? '34px -8px' : '-44px 16px' }, { translate: '0 0' }], { duration: 200, easing: 'ease-out', fill: 'none' });
        if (e.guard) { V[t].guard -= e.guard; ring(at.sh(t)); pop(`${ic('guard')}${sg(-e.guard)}`, 'grd', at.sh(t), { rise: 44 }); bump('.gv-sh-' + t); } if (!e.n) pop('No harm', 'word', at.fig(t), { rise: 36 });
        updSide(t); await wait(e.body ? 50 : 150); break; }
      case 'lose': { const w = e.why, lab = { hex: 'Hex', bleed: 'Bleed', counter: 'Counter', price: 'Price', doom: 'Doom', caltrops: 'Caltrops', line: 'The line', punish: 'Punished' }[w]; V[e.who].body -= e.n;
        pop(`${ic(w === 'hex' ? 'hex' : w === 'bleed' ? 'bleed' : 'body')}${sg(-e.n)}${lab ? `<small>${lab}</small>` : ''}`, w === 'hex' ? 'hexc' : w === 'bleed' ? 'bleedc' : 'body', at.fig(e.who)); bump('.gv-fig-' + e.who); updSide(e.who); await wait(150); break; }
      case 'spared': V.me.body = 1; updSide('me'); pop('Spared', 'word fine', at.fig('me')); await wait(160); break;
      case 'guard': V[e.who].guard += e.n; updSide(e.who); bump('.gv-sh-' + e.who); pop(`${ic('guard')}${sg(e.n)}`, 'grd', at.sh(e.who), { rise: 40 }); await wait(130); break;
      case 'broken': V[e.who].guard = Math.max(0, V[e.who].guard - e.n); updSide(e.who); ring(at.sh(e.who)); pop('Guard broken', 'word bad', at.sh(e.who), { rise: 40 }); await wait(130); break;
      case 'heal': V[e.who].body = Math.min(V[e.who].max, V[e.who].body + e.n); updSide(e.who); if (e.n) pop(`${ic('body')}${sg(e.n)}`, 'heal', at.fig(e.who)); await wait(140); break;
      case 'hex': { const v = V[e.who], was = v.hex; v.hex = c.times ? e.n : was + e.n; pop(`${ic('hex')}${v.hex > was ? sg(v.hex - was) : ''}<small>Hex</small>`, 'hexc', at.fig(e.who), { rise: 48 }); updSide(e.who); await wait(110); break; }
      case 'bleed': { const v = V[e.who], was = v.bleed; v.bleed = e.n; pop(`${ic('bleed')}${e.n > was ? sg(e.n - was) : ''}<small>Bleed</small>`, 'bleedc', at.fig(e.who), { rise: 48 }); updSide(e.who); await wait(110); break; }
      case 'fear': V.foe.fear += e.n; pop(`${ic('fear')}${sg(e.n)}<small>Fear</small>`, 'gold', at.fig('foe'), { rise: 48 }); updSide('foe'); await wait(110); break;
      case 'weak': V[e.who].weak = Math.max(V[e.who].weak, e.n); pop(`${ic('weak')}Weakened`, 'word', at.fig(e.who), { rise: 44 }); updSide(e.who); await wait(110); break;
      case 'immune': pop({ bleed: 'It does not bleed', fear: 'It feels no fear', weak: 'It cannot be Weakened', stall: 'It cannot be stalled', goad: 'It cannot be goaded' }[e.what] || 'Nothing happens', 'word', at.fig('foe'), { rise: 40 }); await wait(130); break;
      case 'cut': pop(`Its attacks ${sg(-e.n)}`, 'word fine', at.cards(), { rise: 40 }); await wait(120); break;
      case 'stronger': pop(`It grows stronger ${sg(e.n)}`, 'word bad', at.fig('foe'), { rise: 40 }); await wait(160); break;
      case 'effort': V.me.effort = Math.max(0, V.me.effort + e.n); swap('.gv-effort', effortHtml()); bump('.gv-effort'); pop(`${ic('effort')}${sg(e.n)}`, 'gold', at.effort(), { rise: 40 }); await wait(120); break;
      case 'nerve': V.me.nerve = clamp(V.me.nerve + e.n, 0, S.me.nerveMax); swap('.gv-acts', actsHtml()); pop(`${ic('nerve')}${sg(e.n)}`, 'gold', at.nerve(), { rise: 40 }); await wait(120); break;
      case 'coin': pop(`${ic('coin')}${sg(e.n)}`, 'gold', at.fig('me'), { rise: 48 }); await wait(120); break;
      case 'doom': pop(`${ic('skull')}Doom ${e.n}`, 'word bad', at.fig(other(c.actor)), { rise: 40 }); await wait(130); break;
      case 'stall': qa('.fc > .cw').forEach(n => n.classList.add('struck')); pop('Stalled', 'word fine', at.cards(), { rise: 40 }); await wait(150); break;
      case 'spoiled': { const n = qa('.fc').find(x => { const k = S.fight.foe.shown.find(s => s.uid === +x.dataset.fuid); return k && k.id === e.id && !x.firstElementChild.classList.contains('struck'); }); if (n) { n.firstElementChild.classList.add('struck'); const r = rect(n); pop('Spoiled', 'word fine', { k: 'sp', x: r.x + r.w / 2, y: r.y + 70 }, { rise: 40 }); } await wait(170); break; }
      case 'gone': case 'mended': layHand(); pop(e.t === 'gone' ? 'Thrown aside' : 'Mended', 'word fine', at.hand(), { rise: 36 }); await wait(100); break;
      case 'oathbroken': if (!c.oath) { c.oath = true; pop('Your Oaths break', 'word bad', at.fig('me'), { rise: 44 }); await R.wait(160); } break;
      case 'burden': { V.discard++; const B = X.CARDS[e.id]; if (B) { const p = at.fig('me'), g = carrier(K.card({ id: e.id }, S, { tips: false }), { x: p.x - CW * .2, y: p.y - CH * .2, s: .4 }); pop(K.esc(B.name), 'word bad', p, { rise: 34 });
          R.anim(g, [{ transform: tf({ x: p.x - CW * .2, y: p.y - CH * .2, s: .4 }), opacity: 0 }, { transform: tf({ x: p.x - CW * .2, y: p.y - CH * .2 - 14, s: .4 }), opacity: 1, offset: .25 }, { transform: tf(pileSpot('.gv-disc', .25)), opacity: .2 }], { duration: 520 }).then(() => { g.remove(); updPiles(); bump('.gv-disc'); }); } await wait(230); break; }
      case 'draw': { V.draw = Math.max(0, V.draw - 1); const F = S.fight, i = F.hand.findIndex(k => k.uid === e.uid); if (i < 0) break; if (!V.hand.includes(e.uid)) V.hand.push(e.uid); const H = layHand(), box = q('.gv-hand'), tmp = doc.createElement('div'); tmp.innerHTML = slotHtml(F.hand[i], i, H);
        const slot = tmp.firstElementChild, next = qa('.slot').find(n => F.hand.findIndex(k => k.uid === +n.dataset.uid) > i); box.insertBefore(slot, next || null); const from = pileSpot('.gv-draw', .25), dx = from.x + CW * .125 - (H.xs[i] + H.w / 2), dy = from.y + CH * .25 - (L.hand.y + CH);
        R.anim(slot.firstElementChild, [{ transform: `translate(${dx}px, ${dy}px) scale(.25)`, opacity: .2 }, { transform: `translate(0, 0) scale(${H.s})`, opacity: 1 }], { duration: 270, fill: 'none' }); const n = q('.gv-draw .t-label b'); if (n) n.textContent = V.draw; c.drew = true; await wait(62); break; }
      case 'shuffle': { const n = V.discard, a = pileSpot('.gv-disc', .25), b = pileSpot('.gv-draw', .25), k = clamp(n, 3, 7); V.draw += n; V.discard = 0; pop('Shuffled', 'word', { k: 'shf', x: b.x + 27, y: b.y - 13 }, { rise: 4, ms: 900 });
        for (let i = 0; i < k; i++) { const g = carrier(K.back(), a); R.anim(g, [{ transform: tf(a), opacity: 1 }, { transform: tf({ x: (a.x + b.x) / 2, y: a.y - 64 - i * 7, s: .25 }), opacity: 1 }, { transform: tf(b), opacity: .6 }], { duration: 330, delay: i * 38, easing: 'ease-in-out', fill: 'both' }).then(() => g.remove()); }
        await R.wait(330 + k * 38 - 70); updPiles(); bump('.gv-draw'); await wait(60); break; }
      case 'reveal': { V.noFoe = false; swap('.gv-foecards', foeCardsHtml(false)); swap('.gv-fore', foreHtml()); if (!q('.gv-fore')) main.insertAdjacentHTML('beforeend', foreHtml()); fitFore(); const fcs = qa('.fc'), d = q('.gv-fdeck .kit-back'), from = d ? rect(d) : null;
        fcs.forEach((n, i) => { const x = parseFloat(n.style.left); R.anim(n, [{ transform: from ? `translate(${from.x + from.w / 2 - x - CW / 2}px, ${from.y + from.h / 2 - L.cards.top - CH / 2}px) scale(.5)` : 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, delay: i * 80, fill: 'backwards' }); });
        await R.wait(fcs.length ? 200 + 80 * (fcs.length - 1) : 0); break; }
      case 'turned': say(e.line); bump('.gv-fig-foe'); await wait(520); break;
      case 'nothing': pop('Nothing happens', 'word', c.card ? at.mid() : at.fig('foe'), { rise: 36 }); await wait(120); break;
      case 'goad': st.P = X.preview(S); swap('.gv-foecards', foeCardsHtml(false)); swap('.gv-fore', foreHtml()); fitFore(); pop('Goaded', 'word fine', at.cards(), { rise: 40 }); await wait(170); break;   // one of its cards gave way to an attack
      case 'discarded': { const B = X.CARDS[e.id]; V.discard++; layHand(); updPiles(); pop(`${B ? K.esc(B.name) : 'A card'} is thrown down`, 'word bad', at.hand(), { rise: 36 }); await wait(150); break; }
      case 'oathmended': pop('An Oath is whole again', 'word fine', at.hand(), { rise: 36 }); await wait(120); break;
      default: break; } }
  // a run of events that needs no card of its own: the start of a round, a new hand
  async function deal(R, ev) { const list = ev.slice(), r = list.findIndex(e => e.t === 'reveal'); let a = r; while (a > 0 && list[a - 1].t === 'guard' && list[a - 1].who === 'foe') a--; if (r > a) list.splice(a, 0, list.splice(r, 1)[0]);   // its cards are shown before their Guard stands
    const c = { R, actor: 'me', card: null }; for (const e of list) { if (e.t === 'end') break; await step(e, c); } if (c.drew) await R.wait(160); }
  async function fall(R, how) { const who = how === 'dead' ? 'me' : how === 'yield' ? null : 'foe'; if (who) { const n = q('.gv-fig-' + who); if (n) n.classList.add(how === 'slain' || how === 'dead' ? 'down' : 'fled'); } await R.wait(who ? 560 : 120); }
  const fxOf = Kd => JSON.stringify(Kd.fx || []);
  function note(ev) { let fresh = false; for (const e of ev) { if (e.t === 'burden' && e.id === 'wound' && e.lasting) st.wounds++;
      if (e.t === 'spoiled') { const c = S.fight.foe.shown.find(k => k.id === e.id && k.gone && !st.spoiled[k.uid]); if (c) st.spoiled[c.uid] = true; }
      if (e.t === 'draw') { const c = S.fight.hand.find(k => k.uid === e.uid); if (c && X.def(c).tier >= 3 && X.def(c).type !== 'burden') { st.fresh[c.uid] = true; fresh = true; } } }
    if (fresh) st.timers.push(setTimeout(() => { st.fresh = {}; qa('.slot > .cw.offered').forEach(n => n.classList.remove('offered')); }, 3200)); }

  // ------------------------------------------------------------------------------------------------ what the player does
  const slotOf = uid => q(`.slot[data-uid="${uid}"]`);
  function playCard(uid) { const F = S.fight; if (st.busy || F.done || st.over) return; const c = F.hand.find(k => k.uid === uid); if (!c) return;
    if (F.ask) { const i = st.sel.indexOf(uid); if (i >= 0) st.sel.splice(i, 1); else { if (st.sel.length >= F.ask.n) st.sel.shift(); st.sel.push(uid); } qa('.slot').forEach(n => n.classList.toggle('sel', st.sel.includes(+n.dataset.uid))); swap('.gv-ask', askHtml()); return; }
    const slot = slotOf(uid), why = X.refusal(S, c); if (why) { if (slot) { slot.classList.remove('no'); void slot.offsetWidth; slot.classList.add('no'); const r = rect(slot); if (!st.fast && !slot.matches(':hover')) pop(K.esc(why), 'word bad', { k: 'why', x: r.x + r.w / 2, y: r.y - 8 }, { rise: 22, ms: 1500 }); } return; }
    const Kd = X.def(c), cost = X.cost(S, c), cw = slot && slot.firstElementChild, r0 = cw ? rect(cw) : null, V0 = snap();
    X.play(S, uid); const ev = S.fight.ev.slice(); st.played.push({ id: c.id, up: c.up }); note(ev);
    if (st.fast || !cw) return render();
    flow(async R => { V = V0; V.me.effort = Math.max(0, V.me.effort - cost); V.hand = V.hand.filter(u => u !== uid); swap('.gv-effort', effortHtml());
      // the card leaves the hand, flies to the middle and lands
      const from = { x: r0.x, y: r0.y, s: r0.w / CW }, n = S.fight.foe.shown.length, land = { x: Math.round(clamp((L.meSh.x + 64 + foeX(n)[0] - 122) / 2 - CW / 2, L.meSh.x + 40, L.W / 2 - CW / 2)), y: L.cards.top + 14, s: 1 }, g = carrier(cw, from); cw.classList.remove('playable'); slot.remove(); layHand();
      await R.run(g, [{ transform: tf(from) }, { transform: tf({ x: land.x - CW * .06, y: land.y - CH * .06 - 10, s: 1.12 }), offset: .72, easing: 'ease-in' }, { transform: tf(land) }], { duration: 220 });
      // what it does
      const c2 = { R, actor: 'me', card: g, times: /"hexTimes"/.test(fxOf(Kd)) }; let ended = null;
      for (const e of ev) { if (e.t === 'play') continue; if (e.t === 'end') { ended = e.how; break; } await step(e, c2); }
      await R.wait(c2.drew ? 100 : 50);
      // and it goes: to the discard pile, or out of the fight
      const out = X.has(Kd, 'once') || X.has(Kd, 'used');
      if (out) { pop(X.has(Kd, 'used') ? 'Used up' : 'Out for this fight', 'word', { k: 'out', x: land.x + CW / 2, y: land.y + 40 }, { rise: 30 }); await R.run(g, [{ transform: tf(land), opacity: 1, filter: 'brightness(1)' }, { transform: tf({ x: land.x, y: land.y - 34, s: 1 }), opacity: 0, filter: 'brightness(2.2)' }], { duration: 210, easing: 'ease-in' }); }
      else if (ended || R.skip) g.remove();
      else { g.classList.add('late'); const a = g.animate([{ transform: tf(land), opacity: 1 }, { transform: tf(pileSpot('.gv-disc', .25)), opacity: .25 }], { duration: 230, easing: 'ease-in', fill: 'forwards' }), gone = () => { g.remove(); bump('.gv-disc'); }; a.finished.then(gone, gone); return; }
      if (g.isConnected && out) g.remove(); if (ended) await fall(R, ended); }); }
  function endRound() { const F = S.fight; if (st.busy || F.done || F.ask || st.over) return; const V0 = snap(), shown0 = F.foe.shown.map(c => ({ uid: c.uid, id: c.id, gone: !!c.gone })), hand0 = F.hand.map(c => c.uid), hid = hidden();
    X.endRound(S); const ev = S.fight.ev.slice(); note(ev); if (st.fast) { st.played = []; return render(); }
    flow(async R => { V = V0; const r = ev.findIndex(e => e.t === 'reveal'); let b = r < 0 ? ev.length : r; while (b > 0 && ev[b - 1].t === 'guard' && ev[b - 1].who === 'foe') b--; if (b > 0 && ev[b - 1].t === 'burden' && !ev[b - 1].lasting && ev[b - 1].id === 'weariness') b--;
      const A = ev.slice(0, b), B = ev.slice(b), fcs = qa('.fc'), used = {}, quick = [1, 1, .74, .58][Math.min(3, shown0.filter(k => !k.gone).length)], c = { R, actor: 'me', card: null, q: quick }; let cur = null, ended = null;
      const back = n => R.anim(n, [{ transform: 'translate(-52px, 30px) scale(1.1)' }, { transform: 'none' }], { duration: 170 * quick }).then(() => { n.classList.remove('acting'); n.classList.add('done'); n.style.zIndex = 1; });
      // its cards step forward one at a time
      for (const e of A) { if (e.t === 'end') { ended = e.how; break; }
        if (e.t === 'foeplay') { if (cur) await back(cur); const i = shown0.findIndex((k, j) => !used[j] && !k.gone && k.id === e.id); used[i] = true; cur = fcs[i] || null; c.actor = 'foe'; c.card = cur; c.times = X.CARDS[e.id] ? /"hexTimes"/.test(fxOf(X.CARDS[e.id])) : false;
          const idle = !hid && X.CARDS[e.id] && !(X.CARDS[e.id].fx || []).some(x => x[0] !== 'guard');
          if (cur && idle) { cur.classList.add('acting'); await R.wait(150 * quick); cur.classList.remove('acting'); cur.classList.add('done'); cur = c.card = null; continue; }
          if (cur) { cur.style.zIndex = 70; cur.classList.add('acting'); if (hid) { await R.run(cur, [{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: 90, easing: 'ease-in' }); cur.innerHTML = K.card({ id: e.id }, S, { side: 'foe', tips: false }); }
            await R.run(cur, [{ transform: hid ? 'scaleX(0)' : 'none' }, { transform: 'translate(-52px, 30px) scale(1.1)' }], { duration: 210 * quick }); await R.wait(90 * quick); } continue; }
        await step(e, c); }
      if (cur) await back(cur); if (ended) return fall(R, ended);
      await R.wait(80);
      // the table is cleared: what is left of the hand goes to the discard pile, its cards go back
      const keep = S.fight.hand.map(k => k.uid), leave = hand0.filter(u => !keep.includes(u)), to = pileSpot('.gv-disc', .25);
      leave.forEach((u, i) => { const s = slotOf(u), cw = s && s.firstElementChild; if (!cw) return; const r0 = rect(cw), from = { x: r0.x, y: r0.y, s: r0.w / CW }, g = carrier(cw, from); s.remove(); R.anim(g, [{ transform: tf(from), opacity: 1 }, { transform: tf(to), opacity: .2 }], { duration: 210, delay: i * 22, easing: 'ease-in', fill: 'both' }).then(() => g.remove()); });
      fcs.forEach(n => R.anim(n, [{ opacity: n.classList.contains('done') ? .5 : 1, transform: 'none' }, { opacity: 0, transform: 'translate(46px, -12px) scale(.9)' }], { duration: 220, easing: 'ease-in' }));
      await R.wait(200 + leave.length * 22); st.played = [];
      // the next round
      if (S.fight.done) return fall(R, S.fight.done);
      render(rewind(B)); pop(`Round ${S.fight.round}`, 'round', at.mid(), { rise: 16, ms: 1300 }); await deal(R, B); }, true); }
  function nerve() { const F = S.fight; if (st.busy || F.done || F.ask || st.over || S.me.nerve < 1 || !F.hand.length) return; const hand0 = F.hand.map(c => c.uid);
    if (!X.nerve(S)) return; const ev = S.fight.ev.slice(); note(ev); if (st.fast) return render();
    flow(async R => { const to = pileSpot('.gv-disc', .25); swap('.gv-acts', actsHtml()); pop(`${K.icon('nerve')}${K.signed(-1)}`, 'gold', at.nerve(), { rise: 40 });
      hand0.forEach((u, i) => { const s = slotOf(u), cw = s && s.firstElementChild; if (!cw) return; const r0 = rect(cw), from = { x: r0.x, y: r0.y, s: r0.w / CW }, g = carrier(cw, from); s.remove(); R.anim(g, [{ transform: tf(from), opacity: 1 }, { transform: tf(to), opacity: .2 }], { duration: 240, delay: i * 30, easing: 'ease-in', fill: 'both' }).then(() => g.remove()); });
      await R.wait(250 + hand0.length * 30); render(rewind(ev)); await deal(R, ev); if (S.fight.done) await fall(R, S.fight.done); }); }
  function choose() { const F = S.fight; if (st.busy || !F.ask || st.sel.length !== F.ask.n) return; const uids = st.sel.slice(); if (!X.choose(S, uids)) return; st.sel = []; if (st.fast) return render();
    flow(async R => { const to = pileSpot('.gv-disc', .25); swap('.gv-ask', '');
      uids.forEach((u, i) => { const s = slotOf(u), cw = s && s.firstElementChild; if (!cw) return; const r0 = rect(cw), from = { x: r0.x, y: r0.y, s: r0.w / CW }, g = carrier(cw, from); s.remove(); R.anim(g, [{ transform: tf(from), opacity: 1 }, { transform: tf(to), opacity: .2 }], { duration: 240, delay: i * 30, easing: 'ease-in', fill: 'both' }).then(() => g.remove()); });
      layHand(); await R.wait(260 + uids.length * 30); }); }
  function giveUp() { if (st.busy || !X.yieldNow(S)) { st.over = null; return renderOver(); } st.over = null; render(); }
  function leave() { if (st.left) return; st.left = true; const how = S.fight.done; destroy(); if (o.onEnd) o.onEnd(how); }
  function act(what) { switch (what) { case 'end': return endRound(); case 'nerve': return nerve(); case 'choose': return choose(); case 'yes': return giveUp(); case 'leave': return leave();
      case 'yield': case 'draw': case 'discard': case 'foedeck': if (!st.busy) { st.over = what; K.tip.hide(); renderOver(); } } }

  // ------------------------------------------------------------------------------------------------ listening
  // a press while something plays skips it, and the click that belongs to that press does nothing else
  const onDown = e => { if (st.busy && st.run) { st.swallow = now(); st.run.stop(); e.preventDefault(); e.stopPropagation(); } else st.swallow = 0; };
  const onClick = e => { if (st.swallow) { const late = now() - st.swallow > 700; st.swallow = 0; if (!late) { e.preventDefault(); e.stopPropagation(); return; } } if (st.busy) return; const t = e.target, d = t.closest('[data-do]'); if (d) { if (!d.disabled) act(d.dataset.do); return; }
    if (st.over) { const cl = t.closest('[data-close]'); if (cl && st.over !== 'end' && (cl.dataset.close !== 'veil' || t === cl)) { st.over = null; renderOver(); } return; } const s = t.closest('.slot'); if (s) playCard(+s.dataset.uid); };
  const onKey = e => { if (!gv.isConnected || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return;
    if (st.busy) { if (st.run && (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape')) { st.run.stop(); e.preventDefault(); } return; }
    if (st.over) { if (e.key === 'Escape' && st.over !== 'end') { st.over = null; renderOver(); } return; }
    if (/^[1-9]$/.test(e.key)) { const c = S.fight.hand[+e.key - 1]; if (c) playCard(c.uid); } else if (e.key === 'e' || e.key === 'E' || (e.key === ' ' && !e.repeat && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || ''))) { e.preventDefault(); endRound(); } else if (e.key === 'n' || e.key === 'N') nerve(); };
  let sizing = 0; const onSize = () => { clearTimeout(sizing); sizing = setTimeout(() => { if (!gv.isConnected) return; if (st.busy && st.run) st.run.stop(); else render(); }, 90); };
  gv.addEventListener('pointerdown', onDown, true); gv.addEventListener('click', onClick, true); doc.addEventListener('keydown', onKey); root.addEventListener('resize', onSize);
  function destroy() { doc.removeEventListener('keydown', onKey); root.removeEventListener('resize', onSize); clearTimeout(sizing); st.timers.forEach(clearTimeout); if (st.run) st.run.stop(); K.tip.hide(); K.tip.off = false; gv.remove(); }

  // ------------------------------------------------------------------------------------------------ the first look
  // A fight that has only just begun is dealt out: its cards are shown, then your hand comes from the draw pile.
  const F0 = S.fight, ev0 = (F0.ev || []).slice(), fresh = !st.fast && !F0.done && F0.round === 1 && F0.turn.played === 0 && ev0.some(e => e.t === 'reveal');
  note(ev0.filter(e => e.t === 'draw'));
  if (fresh) { render(rewind(ev0)); flow(R => deal(R, ev0), true); } else render();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { if (gv.isConnected && !st.busy) render(); });   // text is measured: once more when the fonts are there
  return { el: gv, render: () => { if (!st.busy) render(); }, destroy, get busy() { return st.busy; }, get fast() { return st.fast; }, set fast(b) { st.fast = !!b || still; gv.classList.toggle('fast', st.fast); }, skip: () => { if (st.run) st.run.stop(); } };
}

root.FightView = { mount };
})(typeof self !== 'undefined' ? self : this);
