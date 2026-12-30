// Gravitas: a land at peace, the empty seat, and what realms do, on the screens (the rules: ../realms.js; the words and numbers: ../data/realms.js).
//   the empty seat   One sheet after the lord of a land has fallen: the seat, how near the land is to peace, and at most four rectangles. Each says what it gives at once, what holds from now on, and what lies ahead.
//   wardens          One sheet where the wardens of a realm hold a site: their picture, what they ask, four rectangles, and the way back.
//   peace            "3 of 5" with marks, always in the same form: in the panel of the map, in the strip for the land you stand in, and on the sheet of a fight that brought the land nearer. Nothing opens by itself.
//   on the map       A sign after the name of a land for what holds there, and a sign beside a site for a bounty, for wardens, and for coin on a post. A land that is given up has a stone with its day.
// run-view.js calls in here from one marked block; map-view.js asks landMark() for the sign after the name of a land.
(function (root) { 'use strict';
const K = root.Kit;
const leafy = (x, y, a, l, w) => { const c = Math.cos(a), s = Math.sin(a), p = (u, v) => `${(x + u * c - v * s).toFixed(2)} ${(y + u * s + v * c).toFixed(2)}`; return `M${p(0, 0)}C${p(l * .3, -w)} ${p(l * .75, -w * .8)} ${p(l, 0)}C${p(l * .75, w * .8)} ${p(l * .3, w)} ${p(0, 0)}z`; };
const sprig = () => { let d = 'M2.6 22.4L4 23.6C7.6 18.6 12.6 13 18.4 7.2L17 5.8C11.2 11.6 6.2 17.2 2.6 22.4z' + leafy(17.4, 6.6, -.785, 6.6, 2.3); for (const [x, y] of [[14, 9.9], [10.2, 14], [6.8, 18]]) d += leafy(x, y, -1.95, 6.8, 2.2) + leafy(x + .6, y + .4, .38, 6.8, 2.2); return d; };
const SYM = {
  'r-peace': sprig(),
  'r-crown': 'M2.4 6.2l4.9 4.3L12 3.6l4.7 6.9 4.9-4.3-1.8 11H4.2zM4.2 18.8h15.6v2.4H4.2z',
  'r-rival': 'M3.4 2.8h17.2v8.4c0 5-3.2 8.4-8.6 10.6-5.4-2.2-8.6-5.6-8.6-10.6zM12 4.9H5.5v6.3c0 3.7 2.2 6.3 6.5 8.2z',
  'r-folk': 'M12 2.4l10.2 8.2-1.4 1.7-1-.8v10H4.2v-10l-1 .8-1.4-1.7zM9.8 21.5h4.4v-6.6H9.8z',
  'r-wild': 'M2.4 6.2l4.9 4.3 2.6-3.8 1 5.1-2.3 2.6 2 2.8H4.2zM13.4 4.6l3.3 5.9 4.9-4.3-1.8 11h-6.5l-1.7-2.9 2.4-2.8zM4.2 18.8h6.1l.8 2.4H4.2zM13.9 18.8h5.9v2.4h-5.1z',
  'r-bounty': 'M4 2.6h16v16.2l-2.7-1.6-2.6 3.2-2.7-2.4-2.7 3-2.6-3.1L4 19.4zM12 7.2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 9a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 12 9zM11.1 3.7h1.8v1.8h-1.8z',
  'r-post': 'M4.4 1.6l2.2 4.6-1.3 1.6V22H3.5V7.8L2.2 6.2zM19.6 1.6l2.2 4.6-1.3 1.6V22h-1.8V7.8l-1.3-1.6zM5.3 10.4c2.4 3.4 4.4 4.7 6.7 4.7s4.3-1.3 6.7-4.7v3c-2.2 2.6-4.2 3.6-6.7 3.6s-4.5-1-6.7-3.6z',
  'r-raid': 'M6.2 1.4l2.8 5-1.5 1.7 1.9 5-1.8.7-1.9-5.1-2.2-.3zM13.2 13.4l3.2 7.8-1.8.8-3.2-7.8zM10.4 10.6l2.6-1.2-.4 2.2 2.8.4-3 1.7zM17 3.4h1.8v3.8H17zM19.4 9.4h3.4v1.8h-3.4zM16.2 10.8l3 2.4-1.1 1.4-3-2.4z',
  'r-leave': 'M9.4 4.2c3-1.6 6.6-.2 7.7 2.9l3.7 10.8H9.6L5.9 8.6C5.300 6.8 7.400 5.200 9.4 4.200zM9 9.400l6.400-2.300.6 1.700-6.400 2.300zM10.300 13l4.800-1.700.6 1.700L10.900 14.700zM1.600 19.600h20.800v2H1.600z',
  'r-lord': 'M6.600 1.800l2.300 1.700L12 1.400l3.100 2.100 2.300-1.700v11.600h1.800V22h-2.600v-3H7.400v3H4.800v-8.600h1.800zM9 6.200v7.200h6V6.200z',
  'r-price': 'M4 2.600h16v16.200l-2.700-1.600-2.600 3.200-2.700-2.400-2.700 3-2.600-3.100L4 19.400zM12 5.600c-2 0-3.300 1.500-3.300 3.600 0 1.400.5 2.500 1.300 3.200-1.900.5-3.200 1.500-3.200 3.100h10.400c0-1.600-1.300-2.600-3.200-3.100.8-.7 1.300-1.800 1.300-3.200 0-2.100-1.300-3.600-3.300-3.600z' };
if (K) { for (const k in SYM) K.icons[k] = `<path fill="currentColor" fill-rule="evenodd" stroke="none" d="${SYM[k]}"/>`; K.kinds.realm = ['r-crown', 'calm']; }
const HUE = { good: '#8fd0c4', gold: '#e6c275', war: '#e0685a', dearth: '#e2a253', calm: '#b9c4d6' };

// env: what run-view.js hands over { R, S (the state, asked anew), esc, plural, sheet, outTiles, placePic, deeds (the rectangles of ui/deeds-view.js) }
function make(env) { const { R, esc, plural } = env, S = () => env.S(), ic = (n, c) => K.icon(n, c), DV = env.deeds, F = () => root.Fight, cap = t => t ? t[0].toUpperCase() + t.slice(1) : t, rich = t => K.rich(t), sym = (n, hue) => ic(n, 'lv-sym h-' + hue);
  const W = () => R.world(S()), landName = l => W().lands[l].name, days = n => plural(n, 'day');
  const first = l => l.filter(Boolean).find(n => K.final(n)) || null, tall = (n, stand) => n ? `<div class="wv-pic">${K.pix('', 336, 465, 1, '', '', n)}</div>` : `<div class="wv-pic px">${K.figure(stand, 2, { of: false })}</div>`;
  const purse = m => `<div class="purse">${K.val('coin', m.coin, { label: 'coin' })}${K.val('body', `${m.body} / ${m.max}`, { label: 'Health' })}${K.val('nerve', `${m.nerve} / ${m.nerveMax}`, { label: 'Nerve' })}</div>`;
  // ---- one form for each measure: how near a land is to peace, and how strong a realm is ----
  const marks = (n, need) => `<span class="rl-pips" aria-hidden="true">${Array.from({ length: need }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const T = () => R.D.realms.TUNE;
  const peaceTip = V => K.tip({ h: 'Peace', i: 'r-peace', k: V.peace != null ? `At peace since day ${V.peace}` : `${V.n} of ${V.need} in ${V.name}`, t: V.peace != null ? [V.peaceLines.join('\n')] : [`${V.lord ? `Its lord is ${V.lordDead ? 'dead' : 'beaten'}: ${T().peace.lord} of ${V.need}` : `Beat its lord. This counts ${T().peace.lord}`}\nEmpty ${V.of} camps or holds. Each counts 1, and you have ${V.camps}\nOne that is held again, or that another emptied, does not count`, `At peace:\n${V.peaceLines.join('\n')}`] });
  const toward = (V, cls) => `<span class="rl-to term${cls ? ' ' + cls : ''}"${peaceTip(V)}>${marks(V.n, V.need)}<b>${V.n}</b> of <b>${V.need}</b></span>`;
  const strengthTip = X => K.tip({ h: `${cap(X.short)}: ${X.word.toLowerCase()}`, i: 'r-crown', k: `Strength ${X.n} of 6, as far as you know`, t: [X.parts.map(p => `[${p.n < 0 ? '' : '+'}${p.n}${p.n < 0 ? '!' : ''}] ${p.why}`).join('\n'), X.does] });
  const strength = X => `<span class="rl-str term"${strengthTip(X)}>${marks(X.n, 6)}<em>${esc(X.word)}</em></span>`;
  const stand = l => { const V = R.landPeace(S(), l); return V && !V.none ? V : null; };
  const lines = l => l.map(t => `<span>${rich(t)}</span>`).join('');

  // ---- the seat is empty ----
  function seat(M) { const s = S(), V = R.seatView(s); if (!V) return ''; const p = env.placePic(W().sites[V.site], true, 'lord'), n = first(['place/empty-seat']) || (p && p.name), L = stand(V.land), group = (name, l, tip) => l.length ? `<span class="rl-g"><em${tip ? ` class="term"${tip}` : ''}>${name}</em>${lines(l)}</span>` : '';
    const tile = o => `<div class="tshop tdo dv rl-ans h-${o.hue}"><span class="tbody"><span class="rl-mark">${ic(o.icon)}</span><b>${esc(o.name)}</b><i>${esc(o.line)}</i></span>${group('At once', o.now)}${group('From now on', o.from, K.tip({ h: o.name, i: o.icon, t: o.all.join('\n') }))}${group('Ahead', o.then)}${o.moves.length ? `<span class="dv-ms">${DV.moves(o.moves)}</span>` : ''}<span class="tbuy">${K.btn(esc(o.verb), { quiet: true, attrs: `data-do="seat:${o.id}"` })}</span></div>`;
    return env.sheet(`town kt wv-meet wy-lead end rl-seat${V.answers.length === 4 ? ' four' : V.answers.length === 2 ? ' two' : ''}`, `${n ? `<div class="wy-scene">${K.pix('', 620, 424, 1, '', '', n)}</div>` : ''}
      <div class="wv-head">${purse(s.me)}<span class="t-label dv-k h-gold">${ic('r-lord', 'lv-sym')} ${esc(V.name)}</span><h3>${esc(V.title)}</h3><p class="text">${esc(V.line)}</p><p class="rl-ask">${esc(V.ask)}</p>
        <div class="wv-facts"><span class="wv-f h-gold">${ic('r-crown')}<span>${V.owner >= 0 ? `It belongs to <b>${esc(V.ownerName)}</b>` : 'It belongs to no realm'}</span></span>${L && !L.wild ? `<span class="wv-f h-good">${ic('r-peace')}<span>${V.peace ? 'It is at peace' : `Peace: ${toward(L)}`}</span></span>` : ''}</div></div>
      <div class="tshops">${V.answers.map(tile).join('')}</div>
      <div class="foot"><span class="wv-one">What you choose holds for the rest of the run, or until somebody takes the land by force.</span></div>`); }

  // ---- wardens on the road ----
  function post(M) { const s = S(), V = R.postView(s); if (!V) return ''; const f = V.foe, n = first(['figure/' + R.D.realms.WARDEN_PICS[V.realm.id], 'enemy/' + f]), X = R.realmState(s, V.act.realm), foe = F().FOES[f] || {}, tile = o => { const g = o.gate, t = Object.assign({}, o, { act: 'post', moves: [], def: { verb: o.verb }, cost: null, label: o.days ? days(o.days) : o.id === 'fight' ? 'A fight' : 'At once', gate: g ? { ok: g.ok, text: g.text, need: g.text, rows: [] } : undefined }); let h = DV.tile(t); if (o.id === 'fight') h = h.replace('No cost', 'A fight, alone'); if (o.id === 'ride' || o.id === 'known') h = h.replace('No cost', o.id === 'ride' ? 'A fight, with help' : 'No toll'); return h; };
    return env.sheet('town kt wv-meet rl-post four h-war', `${tall(n, foe.fig || 'warden')}
      <div class="wv-head">${purse(s.me)}<span class="t-label dv-k h-war">${ic('r-post', 'lv-sym')} ${esc(cap(V.short))}</span><h3>${esc(V.title)}</h3><p class="text">${esc(V.line)}</p><p class="text rl-free">${esc(V.free)}</p>
        <div class="wv-facts"><span class="wv-f h-war">${ic('hourglass')}<span>Here until day <b>${V.act.to}</b></span></span><span class="wv-f h-gold">${ic('r-crown')}<span>${cap(esc(V.short))}: ${strength(X)}</span></span><span class="wv-f h-gold">${ic('favour')}<span>Your Favour with them: <b>${V.favour}</b></span></span></div></div>
      <div class="tshops">${V.answers.map(tile).join('')}</div>
      <div class="foot"><span class="wv-one">You may also turn round. The days are yours.</span>${K.btn('Turn back', { quiet: true, attrs: 'data-do="next"' })}</div>`); }

  // ---- what a fight, or an answer, did for the land: one band on the sheet that is open anyway ----
  function band(M, h) { const V = M.peace ? stand(M.peace.land) : M.seat ? stand(M.seat.land) : M.toward ? stand(M.toward.land) : null; if (!V) return h; let b = '';
    if (M.seat && V.rule) b += `<div class="rl-band h-${V.hue}">${ic(V.icon, 'lv-sym')}<div><b>${esc(V.name)}</b><i>${esc(cap(V.ruleName))}</i></div><div class="rl-rows">${lines(V.lines)}</div></div>`;
    if (M.peace || (M.seat && V.peace != null)) b += `<div class="rl-band h-good">${ic('r-peace', 'lv-sym')}<div><b>${esc(V.name)}</b><i>At peace</i></div><div class="rl-rows">${lines(V.peaceLines.filter(x => !M.seat || !['camp', 'toll', 'settle'].some(w => x.includes(w) && V.lines.some(y => y.includes(w)))))}</div></div>`;
    else if (M.toward && V.peace == null) b += `<div class="rl-band thin h-good">${ic('r-peace', 'lv-sym')}<div><b>${esc(V.name)}</b></div><div class="rl-near">${toward(Object.assign({}, V, { n: M.toward.n }))}<i>${M.toward.left === 'lord' ? 'to peace. Only its lord is left' : 'to peace'}</i></div></div>`;
    if (!b) return h; const i = h.lastIndexOf('<div class="foot">'); return i < 0 ? h : h.slice(0, i) + b + h.slice(i); }

  // ---- a town of a realm that pays for your head: you may pay what is on the paper ----
  function town(M, h) { const X = R.realmFine(S()); if (!X) return h; const a = h.indexOf('<div class="tshops">'); if (a < 0) return h; const i = a + '<div class="tshops">'.length;
    const t = DV.tile({ id: 'pay', act: 'fine', icon: 'r-price', hue: 'war', label: 'A price on you', name: 'Pay the fine', line: X.did ? `The paper says: ${X.did}.` : 'Your name is on the paper by the gate.', text: [`**Favour** with ${X.name} [+${T().price.favour}]`, X.to > -2 ? 'The paper comes down, and nobody comes for it any more' : `It is ${X.to} then. The paper stays`], moves: [], price: X.price, off: X.off, def: { verb: 'Pay' } });
    return DV.shape((h.slice(0, i) + t + h.slice(i)).replace('<p class="nil">Nobody here offers anything.</p>', '')); }

  // ---- the strip: how the land you stand in stands ----
  function strip(h) { const s = S(), l = s.map && s.map.at != null ? W().sites[s.map.at].land : -1, V = l >= 0 ? stand(l) : null; if (!V) return h; let c = '';
    const chip = (icon, hue, name, text, tip) => `<span class="wv-chip rl-chip h-${hue}"${tip}>${ic(icon, 'lv-sym')}<b>${name}</b>${text ? `<i>${text}</i>` : ''}</span>`;
    if (V.peace != null) c += chip('r-peace', V.broken ? 'dim' : 'good', V.broken ? 'Peace is off' : 'At peace', V.broken ? esc(V.broken) : '', K.tip({ h: V.name, i: 'r-peace', k: `At peace since day ${V.peace}`, t: (V.broken ? [`Not while this lasts: ${V.broken}.`] : []).concat(V.peaceLines.join('\n')) }));
    else if (V.n && !V.wild) c += chip('r-peace', 'good', 'Peace', `<em>${V.n}</em> of <em>${V.need}</em>`, peaceTip(V));
    if (V.rule) c += chip(V.icon, V.hue, esc(cap(V.ruleName)), V.then && V.then.until ? `day <em>${V.then.until}</em>` : '', K.tip({ h: V.name, i: V.icon, k: cap(V.ruleName), t: [V.lines.join('\n')].concat(V.then ? [V.then.text] : []) }));
    if (!c) return h; return h.includes('<div class="wv-chips">') ? h.replace('<div class="wv-chips">', () => '<div class="wv-chips">' + c) : h.replace('<div class="rv-strip">', () => `<div class="rv-strip"><div class="wv-chips">${c}</div>`); }

  // ---- the panel of the map: one row for each thing that is known, and the rule on the pointer ----
  const act = a => R.Troubles.rowOf(S(), { act: a.key, dist: null }), actTip = r => K.tip({ h: r.name, i: r.icon, t: [r.lead, r.next].filter(Boolean).concat(String(r.rule || '').split('\n')) });
  function describe(s, out) { const st = S(); if (R.know(st, s.id) < 1 || s.land < 0) return out; const V = stand(s.land), r = W().lands[s.land].realm; out.rows = out.rows || []; out.notes = out.notes || []; out.realmRows = out.realmRows || []; const side = (k, v) => out.realmRows.push([k, v, 'panel']), l = R.realmActs(st), here = l.filter(a => a.site === s.id), wardens = here.find(a => a.kind === 'post'), leaving = l.find(a => a.kind === 'leave' && a.land === s.land);
    if (r >= 0) { const X = R.realmState(st, r); side('Strength', strength(X)); if (X.price) side('A price on you', `<span class="term rl-bad"${K.tip({ h: 'A price on you', i: 'r-price', k: cap(X.short), t: [`For ${X.price.did}.`].concat(R.D.realms.ACTS.price.rule.split('\n'), `In its towns you may pay a fine of ${T().price.fine} coin.`) })}>since day ${X.price.day}</span>`); }
    for (const a of here) { const x = act(a); if (!x) continue; if (a.coin) out.rows.unshift([a.kind === 'raid' ? 'For their post' : 'A bounty', `<span class="h-${x.hue}">${ic(x.icon, 'lv-sym rl-in')}</span><span class="term"${actTip(x)}><b class="rl-n">${a.coin}</b> coin</span> <i>before day ${a.to}</i>`]); }
    // where wardens stand, nobody else holds the site: what is known of its enemy counts again when they are gone
    if (wardens) { const x = act(wardens), t = R.D.land.pays && T().post.toll[Math.max(1, Math.min(3, R.D.land.gradeOf(W().lands[s.land]))) - 1]; out.title = x.name; out.rows = out.rows.filter(q => !['Enemy', 'Enemy level', 'Condition', 'A win pays'].includes(q[0])); out.rows.unshift(['Wardens', `<span class="h-war">${ic('r-post', 'lv-sym rl-in')}</span><span class="term"${actTip(x)}>${esc(cap(R.realmState(st, wardens.realm).short))}</span> <i>until day ${wardens.to}</i>`], ['Their toll', `${ic('coin', 'k-coin')} <b class="rl-n">${(R.realmState(st, wardens.realm).price ? T().post.bad : 1) * t}</b> coin`]); out.notes = out.notes.filter(q => !/^The fight begins when you arrive/.test(q.text || '')); out.text = 'Wardens hold this site.'; out.said = '<p class="mv-say">Wardens hold this site. You may pay, be known to them, ride with them, or fight them.</p>'; }
    if (leaving) { const x = act(leaving); side('Given up', `<span class="h-dearth">${ic('r-leave', 'lv-sym rl-in')}</span><span class="term"${actTip(x)}>on day ${leaving.to}</span> <i>${leaving.taker >= 0 ? `to ${esc(R.realmState(st, leaving.taker).short)}` : 'to nobody'}</i>`); }
    if (V) { if (V.rule) side(V.rule === 'wild' ? 'It is' : 'Held by', `<span class="h-${V.hue}">${ic(V.icon, 'lv-sym rl-in')}</span><span class="term"${K.tip({ h: V.name, i: V.icon, k: cap(V.ruleName), t: [V.lines.join('\n')].concat(V.then ? [V.then.text] : []) })}>${V.rule === 'folk' ? 'its own folk' : V.rule === 'wild' ? 'nobody’s' : esc(R.realmState(st, V.realm).short)}</span>${V.then && V.then.until ? ` <i>${V.rule === 'folk' ? 'until day' : 'a new lord by day'} ${V.then.until}</i>` : ''}`);
      if (!V.wild) side('Peace', V.peace != null ? `<span class="rl-to term${V.broken ? ' off' : ' on'}"${peaceTip(V)}>${ic('r-peace')}${V.broken ? 'not while the trouble lasts' : 'At peace'}</span>` : toward(V)); }
    if (out.camp && !out.camp.off) { const C = R.campPlan(st); if (C && C.calm) out.camp.hint = 'Nobody attacks your camp: this land is at peace.'; } return out; }

  // ---- signs on the map ----
  const P2 = {}, path = k => P2[k] || (P2[k] = new Path2D(SYM[k])); let memo = { key: null };
  function now(s) { const M = s.map, key = [M.run, M.day, M.at, M.moves, JSON.stringify(M.realms || 0)].join(':'); if (memo.key !== key) { const m = new Map(), k = M.realms || {}, W0 = W(), l = new Set([...Object.keys(k.p || {}), ...Object.keys(k.g || {}), ...Object.keys(k.h || {})].map(Number)); for (const id of l) { const V = R.landPeace(s, id); if (!V) continue; const sign = V.rule === 'wild' ? ['r-wild', HUE.dearth] : V.peace != null && !V.broken ? ['r-peace', HUE.good] : V.rule ? [V.icon, HUE[V.hue]] : null; if (sign) m.set(id, sign); } memo = { key, marks: m, acts: M.realms ? R.realmActs(s) : [], W: W0 }; } return memo; }
  const landMark = id => { const s = S(); if (!s || !s.map || !s.map.realms) return null; const m = now(s).marks.get(id); return m ? { path: path(m[0]), hue: m[1] } : null; };
  function badge(g, cx, cy, r, icon, hue, txt, left) { g.beginPath(); g.arc(cx, cy, r + 2, 0, Math.PI * 2); g.fillStyle = 'rgba(12,8,8,.62)'; g.fill(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = '#171310'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = hue; g.stroke(); const z = r * 1.36; g.save(); g.translate(cx - z / 2, cy - z / 2); g.scale(z / 24, z / 24); g.fillStyle = hue; g.fill(path(icon), 'evenodd'); g.restore();
    if (!txt) return; g.font = '600 11px Cinzel, serif'; const w = g.measureText(txt).width + 14, x = left ? cx - r - 4 - w : cx + r + 4, y = cy - 9; g.fillStyle = 'rgba(14,12,12,.9)'; g.fillRect(x, y, w, 18); g.strokeStyle = hue; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, 17); g.fillStyle = '#efe6d2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x + w / 2, cy + .5); }
  function ink(ev) { const s = S(); if (!s || !s.map || !s.map.realms) return; const N = now(s), g = ev.g; if (!N.acts.length) return; const full = ev.near >= .2, far = ev.near < .12, r0 = full ? 13 : 9, A = R.D.realms.ACTS, two = new Set(N.acts.filter(a => a.kind === 'raid').map(a => a.site)); g.save(); g.lineJoin = 'round';
    for (const a of N.acts) { if (a.kind === 'leave') { const L = ev.P.landNames && ev.P.landNames.find(x => x.id === a.land); if (!L) continue; const x = ev.SX(L.x), y = ev.SY(L.y) + (full ? 34 : 0); if (x < -80 || y < -80 || x > ev.vw + 80 || y > ev.vh + 80) continue; badge(g, Math.round(x - (full ? 34 : 0)), Math.round(y), r0, 'r-leave', HUE.dearth, full ? `Day ${a.to}` : null); continue; }
      if (far) continue;   // the whole continent shows lands, not sites
      const p = N.W.sites[a.site], x = ev.SX(p.x), y = ev.SY(p.y), r = Math.max(ev.radius(p, ev.f), 8); if (x < -60 || y < -60 || x > ev.vw + 60 || y > ev.vh + 60) continue; const up = a.kind === 'raid' ? -1 : two.has(a.site) ? 1 : 0; const me = N.W.sites[s.map.at], dx = ev.SX(me.x) - x, left = dx > 6 && dx < 150 && Math.abs(ev.SY(me.y) - y) < 70; badge(g, Math.round(left ? x - r - r0 - 5 : x + r + r0 + 5), Math.round(y - r * .2 + up * (r0 + 3)), r0, A[a.kind].icon, HUE[A[a.kind].hue], full ? (a.coin ? `${a.coin} coin` : `To day ${a.to}`) : null, left); }
    g.restore(); }
  const legend = () => { const row = (k, hue, name, text) => `<div><span class="mv-badge lv-lg h-${hue}">${ic(k)}</span><b>${name}</b><i>${text}</i></div>`; return row('r-peace', 'good', 'A land at peace', 'Weaker enemies, safe camps, lower prices.') + row('r-wild', 'dearth', 'Nobody’s land', 'Richer fights, and no quiet night.') + row('r-post', 'war', 'Wardens', 'A realm holds this site for some days.') + row('r-bounty', 'gold', 'A bounty', 'A realm pays for the enemy here.') + row('r-leave', 'dearth', 'A border given up', 'The day a weak realm leaves this land.'); };
  // ---- the page of a realm in the ledger: how strong it is and why, what it does, and what stands between it and you (ledger-view.js puts it under the name of the realm) ----
  function leaf(X, h3) { const ev = (icon, hue, text, how) => `<div class="lg-ev">${sym(icon, hue)}<span>${text}${how ? `<i>${esc(how)}</i>` : ''}</span></div>`, l = [], won = X.changed.filter(q => !X.peace.includes(q)); if (X.price) l.push(ev('r-price', 'war', `A price on you: ${esc(X.price.did)}`, `Since day ${X.price.day}. Its towns take a fine of ${T().price.fine} coin`));
    for (const q of X.peace) l.push(ev('r-peace', 'good', `${esc(cap(landName(q)))} is at peace`)); for (const q of won) l.push(ev('r-rival', 'war', `It holds ${esc(landName(q))} now`)); for (const q of X.lost) l.push(ev('r-leave', 'dearth', `It lost ${esc(landName(q))}`));
    for (const a of X.acts) { const r = act(a); if (r) l.push(ev(r.icon, r.hue, rich(r.lead), `${a.how === 3 ? 'Seen' : 'Told'} on day ${a.told}${a.kind === 'leave' ? '' : `, until day ${a.to}`}`)); }
    return `<div class="rl-leaf"><div class="rl-lh">${h3('How strong it is', 'as far as you know')}<div class="rl-lr">${marks(X.n, 6)}<b>${esc(X.word)}</b><span>${X.parts.map(p => `<span><em class="${p.n < 0 ? 'ill' : ''}">${p.n < 0 ? '−' : '+'}${Math.abs(p.n)}</em> ${esc(cap(p.why))}</span>`).join('')}</span></div><p class="rl-does">${esc(X.does)}</p></div>${l.length ? h3('What it does') + l.join('') : ''}</div>`; }
  api.leaf = leaf;
  return { seat, post, band, town, strip, describe, ink, legend, landMark, toward, strength, stand, badge /* THE DEATHS (added) */ }; }

const api = { SYM, HUE, make };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RealmsView = api;
})(typeof self !== 'undefined' ? self : this);
