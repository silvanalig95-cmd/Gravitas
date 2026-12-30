// Gravitas: how you travel, the leads, and who is after you, on the screens (the rules: ../ways.js; the words and numbers: ../data/ways.js, ../data/leads.js).
//   a way           Select a place on the map: above the button that travels there stands a row of small signs, one for each manner that way can be taken in, with its days. The march is lit; nothing
//                   is asked. Another sign lights up when it is chosen, and says below what it costs and what it gives.
//   somebody        The word that somebody is after you, and they themselves when they have come: one sheet, their picture, the deed, how far behind they are, what is said of them, and at most four
//   after you       rectangles. On the map a hood stands where they are on your trail, with the days, and the trail from there to you. In the strip it is a small sign that opens the sheet.
//   a lead          What you were told stands on the sheet where you heard it. Whoever knows more stands among the rectangles of a town, or above the offers of a keeper. The place itself, when it is
//                   known, stands on the map beside its site; from there the way off the road begins in the panel.
// run-view.js calls in here from one marked block.
(function (root) { 'use strict';
const K = root.Kit;
const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, wave = y => `M1.5 ${y}c2-2 4.2-2 6.2 0 1.2 1.2 2.4 1.2 3.6 0 2-2 4.2-2 6.2 0 1.2 1.2 2.4 1.2 3.6 0l1.3 1.5c-2 2-4.2 2-6.2 0-1.2-1.2-2.4-1.2-3.6 0-2 2-4.2 2-6.2 0-1.2-1.2-2.4-1.2-3.6 0z`;
const SYM = {
  'm-march': 'M7.6 2h6.4v9.2l5.6 3.3c1.3.8 1.9 1.9 1.9 3.5v1H3.2v-3.2c2.6-.6 4.4-2.6 4.4-5.3zM3.2 20.2h18.3V22H3.2z',
  'm-forced': 'M11.4 2h5.2v8.4l4.2 2.8c1.3.8 1.9 1.9 1.9 3.5v1.1H8.6v-2.9c1.9-.7 2.8-2.4 2.8-4.7zM8.6 19.2h14.1V21H8.6zM1 4.6h8v1.8H1zM2.8 9h6.1v1.8H2.8zM1 13.4h5.6v1.8H1z',
  'm-night': 'M13.6 2a10 10 0 1 0 8.2 14.6A8.6 8.6 0 0 1 13.6 2zM18.6 4.4l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z',
  'm-cart': 'M2.6 11C2.6 6.2 6.2 3.2 12 3.2s9.4 3 9.4 7.8zM1.4 12.3h21.2v2.5H1.4z' + dot(6.6, 18.2, 3.4) + dot(6.6, 18.2, 1.3) + dot(17.4, 18.2, 3.4) + dot(17.4, 18.2, 1.3),
  'm-off': 'M8.6 1.6l5 6.6H11l4.1 5.3H9.8V17H7.4v-3.5H2.1l4.1-5.3H3.6z' + dot(8.4, 21, 1.15) + dot(12.2, 20.4, 1.15) + dot(15.8, 18.8, 1.15) + dot(18.8, 16.2, 1.15) + dot(20.8, 12.8, 1.15) + dot(21.6, 9, 1.15),
  'g-narrow': 'M1.8 3h6l2.2 5-1.6 4.4 1.4 4.3L8.2 21H1.8zM22.2 3h-6L14 8l1.6 4.4-1.4 4.3 1.6 4.3h6.4zM11.2 9.5h1.6v3h-1.6zM11.2 14.5h1.6v3h-1.6zM11.2 19.5h1.6v2h-1.6z',
  'g-holy': 'M10.6 1.8h2.8v4.3h4.4v2.8h-4.4V17h3v2h2.2v2.6H5.4V19h2.2v-2h3V8.9H6.2V6.1h4.4z',
  'g-hold': 'M3 3h3.6v2.6h3V3h4.8v2.6h3V3H21v6.6h-1.8V21h-5.1v-4.4a2.1 2.1 0 0 0-4.2 0V21H4.8V9.6H3z',
  'g-cover': 'M7.6 2l4.8 6.4H10l3.8 5H8.8V18H6.4v-4.6H1.4l3.8-5H2.8zM17.6 6.4l3.6 5.2h-1.8l3.2 4.2h-3.9V18h-2.2v-2.2h-2.2l3-4.2h-1.6zM1 19.6h22v1.8H1z',
  'g-height': 'M1.4 21.4l7.3-11.2 3.1 4.6 3-5.7 7.8 12.3zM13.6 1.4h1.5v6.2h-1.5zM15.1 1.4l5.4 2-5.4 2z',
  'g-open': 'M1 14.8h22v1.9H1zM4 18.6h16v1.6H4zM12 5.2a5 5 0 0 1 5 5H7a5 5 0 0 1 5-5zM11.2 1.4h1.6v2.2h-1.6zM3.6 9.4h2.2V11H3.6zM18.2 9.4h2.2V11h-2.2z',
  lead: 'M2.6 5.2l6.2-2.4 6.4 2.4 6.2-2.4v16l-6.2 2.4-6.4-2.4-6.2 2.4zM8.2 8.8l2.3 2.5-2.3 2.5 1.5 1.4 2.2-2.4 2.2 2.4 1.5-1.4-2.3-2.5 2.3-2.5-1.5-1.4-2.2 2.4-2.2-2.4z',
  hunter: 'M12 1.4c5.1 1.8 8 6.2 8 11.9 0 3.5-1 6.5-2.7 9.3H6.7C5 19.8 4 16.8 4 13.3 4 7.6 6.9 3.2 12 1.4zM12 6.8c-3 0-4.8 2.4-4.8 5.6 0 3 2 6.1 4.8 6.9 2.8-.8 4.8-3.9 4.8-6.9 0-3.2-1.8-5.6-4.8-5.6zM8.4 11.8l2.9 1.2-.3 1.4c-1.4.1-2.4-.9-2.6-2.6zM15.6 11.8l-2.9 1.2.3 1.4c1.4.1 2.4-.9 2.6-2.6z',
  'h-water': wave(7.4) + wave(14.2),
  'h-ask': 'M2.6 2.6h18.8v13.8h-7.6L8.2 21.4v-5H2.6zM9.2 8.2h1.9c0-.6.4-.9 1-.9s1 .3 1 .8c0 1.1-1.9 1.4-1.9 3.4h1.8c0-1.4 2-1.6 2-3.5 0-1.5-1.1-2.4-2.9-2.4s-2.9 1-2.9 2.6zM11.2 12.5H13v1.8h-1.8z',
  'h-border': 'M7.6 5C7.6 3.1 9.5 2 12 2s4.4 1.1 4.4 3v12H7.6zM.8 18.8h4.6v1.9H.8zM6.8 18.8h4.6v1.9H6.8zM12.8 18.8h4.6v1.9h-4.6zM18.8 18.8h4.4v1.9h-4.4z' };
if (K) { for (const k in SYM) K.icons[k] = `<path fill="currentColor" fill-rule="evenodd" stroke="none" d="${SYM[k]}"/>`; K.kinds.lead = ['lead', 'calm']; K.kinds.hunter = ['hunter', 'foe']; }
const HUE = { hunter: '#ea7a55', lead: '#d9dc9c' };

// env: what run-view.js hands over { R, S (the state, asked anew), esc, plural, sheet, outTiles, deeds (the rectangles of ui/deeds-view.js) }
function make(env) { const { R, esc, plural } = env, S = () => env.S(), ic = (n, c) => K.icon(n, c), DV = env.deeds, F = () => root.Fight, cap = t => t ? t[0].toUpperCase() + t.slice(1) : t, days = n => n === 1 ? '1 day' : `${n} days`, behind = h => h.caught ? 'here' : `${days(h.days)} behind`;
  const idle = () => { const s = S(); return !s.modal && !s.fight && !s.over && !s.pending && !(s.map && s.map.busy); }, foeOf = id => F().FOES[id] || {};
  // the pictures: their own once it is painted, and until then the one that stands in
  const first = l => l.filter(Boolean).find(n => K.final(n)) || null, faceOf = h => first(['enemy/' + h.id, h.look, 'figure/' + h.stand, 'enemy/' + h.stand, 'hero/' + h.stand]), whoOf = V => first(['figure/lead-' + V.id, 'figure/' + V.stand, 'enemy/' + V.stand, 'follower/' + V.stand]), placeOf = V => first(['place/lead-' + V.id, V.art]);
  const tall = (n, stand) => n ? `<div class="wv-pic">${K.pix('', 336, 465, 1, '', '', n)}</div>` : `<div class="wv-pic px">${K.figure(stand, 2, { of: false })}</div>`, wide = n => n ? `<div class="wy-scene">${K.pix('', 620, 424, 1, '', '', n)}</div>` : '';
  const purse = m => `<div class="purse">${K.val('coin', m.coin, { label: 'coin' })}${K.val('body', `${m.body} / ${m.max}`, { label: 'Health' })}${K.val('nerve', `${m.nerve} / ${m.nerveMax}`, { label: 'Nerve' })}</div>`;
  const fact = (icon, html, cls) => `<span class="wv-f${cls ? ' ' + cls : ''}">${ic(icon)}<span>${html}</span></span>`;
  // a rectangle: what is meant by a word shows itself on the pointer
  function tile(o, act) { const t = { act, moves: [], def: { verb: o.verb }, cost: null, label: o.days ? days(o.days) : o.foe && !o.days ? 'A fight' : 'At once' }, T = Object.assign({}, o, t); let h = DV.tile(T); const at = h.indexOf('<span class="thas">'), head = h.slice(0, at); let body = h.slice(at); const X = F(), name = (n, tip) => { if (n && !/data-tip="(card|gear)/.test(body)) body = body.replace(esc(n), all => `<span class="term"${K.tip(tip)}>${all}</span>`); };
    if (o.card && X.CARDS[o.card]) name(X.CARDS[o.card].name, { card: o.card }); if (o.price) body = body.replace('</b> coin</span>', '</b> coin</span>'); return head + body; }
  const count = n => n === 4 ? ' four' : n === 2 ? ' two' : n === 1 ? ' one' : '';
  // ---- who is after you ----
  function hunt(M) { const s = S(), h = R.hunter(s); if (!h) return ''; const l = R.huntAnswers(s, M.near), near = !!M.near, f = h.facts, lead = near ? (kept().r ? `${h.by} ${h.sex === 'n' ? 'have' : 'has'} caught you on the way.` : `${h.by} ${h.sex === 'n' ? 'have' : 'has'} found you.`) : M.word ? h.word : foeOf(h.foe).line || h.word;
    return env.sheet(`town kt wv-meet wy-hunt h-hunter${count(l.length)}`, `${tall(faceOf(h), h.stand)}
      <div class="wv-head">${purse(s.me)}<span class="t-label dv-k">${ic('hunter', 'lv-sym')} Somebody is after you</span><h3 class="term"${K.tip({ rvFoe: h.foe })}>${esc(h.name)}</h3><p class="wy-what">${esc(cap(h.what))}</p><p class="text">${esc(lead)}</p><p class="wy-deed">${ic(h.deedIcon)}<span>${esc(h.deed)}</span></p>
        <div class="wv-facts wy-facts">${fact('road', near ? `${h.sex === 'n' ? 'They are' : h.sex === 'f' ? 'She is' : 'He is'} here` : `<b>${h.days}</b> ${h.days === 1 ? 'day' : 'days'} behind you`, 'bad')}${f.map(x => fact(x.icon, K.rich(x.text))).join('')}${h.weaker && !near ? fact('body', K.rich(`Has [${h.weaker}]% less **Health** by now`), 'good') : ''}</div></div>
      <div class="tshops">${l.map(o => tile(o, 'hunt')).join('')}</div>
      <div class="foot"><span class="wv-one">${near ? esc(h.payNo || '') : 'You need do nothing now. The days you spend bring them nearer, and the days you save leave them behind.'}</span>${near ? '' : K.btn(M.town ? `Back to ${esc(M.town.title)}` : 'Go on your way', { attrs: 'data-do="next"' })}</div>`); }
  const kept = () => (S().map.ways || {}).h || {};
  // ---- a lead: who knows more, or the place itself ----
  function lead(M) { const s = S(), V = R.leadSheet(s, M.id); if (!V) return ''; const out = M.out && M.out.length ? env.outTiles(M.out) : '', pic = V.end ? wide(placeOf(V)) : tall(whoOf(V), V.stand);
    return env.sheet(`town kt wv-meet wy-lead h-lead${V.end ? ' end' : ''}${count(V.opts.length)}`, `${pic}
      <div class="wv-head">${purse(s.me)}<span class="t-label dv-k">${ic('lead', 'lv-sym')} ${V.end ? 'A place on no chart' : `A lead: ${esc(V.name)}`}</span><h3>${esc(V.who)}</h3><p class="text">${esc(V.line)}</p><div class="wv-facts">${V.facts.map(f => fact(f.icon, esc(f.text), f.bad ? 'bad' : '')).join('')}</div>${out}</div>
      <div class="tshops">${V.opts.map(o => tile(o, 'leaddo')).join('')}</div>
      <div class="foot"><span class="wv-one">${V.end ? 'You can do one of these.' : 'One of these is enough.'}</span>${K.btn(M.town ? `Back to ${esc(M.town.title || 'the sheet')}` : 'Leave it', { quiet: true, attrs: 'data-do="next"' })}</div>`); }
  // what you were told, on the sheet where you heard it
  function told(l) { const s = S(), x = R.leads(s).find(y => y.id === l.i); if (!x || !x.open || x.step !== 0) return ''; const w = siteName(x.site);
    return `<div class="wy-told h-lead"><span class="t-label dv-k">${ic('lead', 'lv-sym')} A lead: ${esc(x.name)}</span><p>${esc(R.leadSays({ i: l.i, src: l.src }))}</p><p class="wy-next">${esc(cap(x.who))} knows more, ${esc(w)}: ${days(x.days)} from here. It is on your map.</p></div>`; }
  const siteName = id => { const s = S(), W = R.world(s), q = W.sites[id]; return q.name ? `at ${q.name}` : `in ${W.lands[q.land].name}`; };
  const into = (h, html) => { if (!html) return h; for (const m of ['<!--tidings-->', '<div class="shopbody">', '<div class="tshops">']) if (h.includes(m)) return h.replace(m, () => m === '<!--tidings-->' ? m + html : html + m); const i = h.lastIndexOf('<div class="foot">'); return i < 0 ? h : h.slice(0, i) + html + h.slice(i); };
  function sheetOf(M, h) { const s = S(); let out = h; if (M.lead && M.lead.src) out = into(out, told(M.lead));
    if (M.kind === 'shop' && !M.town) for (const id of R.leadsHere(s)) { const x = R.leads(s).find(y => y.id === id); if (!x || x.step) continue; out = into(out, `<div class="wy-told wy-ask h-lead"><span class="t-label dv-k">${ic('lead', 'lv-sym')} ${esc(x.name)}</span><p>${esc(cap(x.who))} is here, and knows more.</p>${K.btn('Speak to them', { quiet: true, attrs: `data-do="lead:${id}"` })}</div>`); } return out; }
  // whoever knows more stands among the rectangles of a town
  function town(M, h) { const s = S(), l = R.leadsHere(s).map(id => R.leads(s).find(x => x.id === id)).filter(x => x && x.step === 0); if (!l.length) return h; const a = h.indexOf('<div class="tshops">'); if (a < 0) return h; const i = a + '<div class="tshops">'.length;
    const box = l.map(x => { const V = R.leadSheet(s, x.id); return `<button type="button" class="tshop wv-here wy-here h-lead" data-do="lead:${x.id}"><span class="tbody"><span class="t-label dv-k">${ic('lead', 'lv-sym')} A lead</span><b>${esc(x.name)}</b><i>${esc(cap(x.who))} is here.</i></span><span class="thas">${V.opts.map(o => `<span class="${o.off ? 'off' : ''}">${ic(o.icon)}${esc(o.name)}</span>`).join('')}</span><span class="tgo">Speak</span></button>`; }).join('');
    return DV.shape((h.slice(0, i) + box + h.slice(i)).replace('<p class="nil">Nobody here offers anything.</p>', '')); }
  // ---- what came of it: a face, or the place, beside the words ----
  function outcome(M, h) { const q = M.hunt || M.lead, isH = !!M.hunt, id = isH ? q.id : q.i, X = isH ? R.D.ways.HUNTERS.find(x => x.id === id) : R.D.leads.LEADS.find(x => x.id === id); if (!X || (M.lead && M.lead.src)) return h; const st = !isH && X.steps[0];
    const n = isH ? faceOf(X) : q.end ? placeOf(X) : whoOf({ id, stand: st.stand }), i = n ? n.indexOf('/') : -1, kind = n && (n.slice(0, i) === 'enemy' ? 'foe' : n.slice(0, i));
    if (!M.how) h = h.replace(/<div class="t-label">[^<]*<\/div>/, () => `<div class="t-label dv-k h-${isH ? 'hunter' : 'lead'}">${ic(isH ? 'hunter' : 'lead', 'lv-sym')} ${esc(isH ? X.name : q.end ? X.name : 'A lead')}</div>`);
    if (n && !/<div class="ehead"><span class="kit-plate/.test(h)) h = h.replace('<div class="ehead">', () => `<div class="ehead">${q.end && !isH ? `<span class="wy-small">${K.pix('', 250, 171, 1, '', '', n)}</span>` : K.plate(kind, n.slice(i + 1), 110, 142)}`); return h; }
  // ---- the strip ----
  function strip(h) { const s = S(), l = [], x = R.hunter(s); if (x) l.push(`<button type="button" class="wv-chip go wy-chip h-hunter${x.days <= 2 ? ' near' : ''}" data-do="hunter"${K.tip({ h: x.name, k: cap(x.what), t: [x.deed, 'Select this to see what you can do.'] })}>${ic('hunter', 'lv-sym')}<b>${esc(x.by)}</b><i><em>${x.caught ? '' : x.days}</em> ${x.caught ? 'is here' : x.days === 1 ? 'day behind' : 'days behind'}</i></button>`);
    if (idle()) for (const id of R.leadsHere(s)) { const y = R.leads(s).find(z => z.id === id); if (y) l.push(`<button type="button" class="wv-chip go h-lead" data-do="lead:${id}"${K.tip({ h: y.name, k: 'A lead', t: y.step ? [y.line, 'It is 1 day from here, off the road.'] : `${cap(y.who)} is here, and knows more.` })}>${ic('lead', 'lv-sym')}<b>${esc(y.name)}</b><i>${y.step ? '1 day off the road' : 'somebody here knows more'}</i></button>`); }
    if (!l.length) return h; return h.includes('<div class="wv-chips">') ? h.replace('<div class="wv-chips">', () => `<div class="wv-chips">${l.join('')}`) : h.replace('<div class="rv-strip">', () => `<div class="rv-strip"><div class="wv-chips">${l.join('')}</div>`); }
  // ---- the panel of the map ----
  const boldNum = t => K.rich(t);
  function describe(s, out) { const st = S(), on = R.manner(st, s.id), m = on && on !== 'march' ? R.manners(st, s.id).find(x => x.id === on) : null; if (m) out.go = { label: `${m.name} · ${m.days ? days(m.days) : 'the same day'}`, hint: 'Enter, or click the site twice.' };
    const l = R.leads(st).filter(x => x.open && x.site === s.id), h = R.hunter(st); out.notes = out.notes || [];
    for (const x of l) out.notes.unshift({ html: `<div class="lv-note dv-note wy-note"><span class="t-label">A lead</span><p class="h-lead">${ic('lead', 'lv-sym')}<b>${esc(x.name)}</b> <i>${x.step ? 'beside this place, 1 day off the road' : `${esc(cap(x.who))} knows more`}</i></p>${x.rival ? `<p class="h-rival">${ic('w-rival', 'lv-sym')}<b>${esc(x.rival.name)}</b> <i>could be there about day ${x.rival.by}</i></p>` : ''}</div>` });
    if (h && !h.caught && h.site === s.id && s.id !== st.map.at) out.notes.unshift({ html: `<div class="lv-note dv-note wy-note"><span class="t-label">After you</span><p class="h-hunter">${ic('hunter', 'lv-sym')}<b>${esc(h.by)}</b> <i>${behind(h)}</i></p></div>` }); return out; }
  // the row of manners, above the button that travels; and where a lead leaves the road, its button
  function dress(side, s, chosen) { const st = S(), foot = side.querySelector('.mv-foot'); if (!foot || !st || !idle()) return; if (s.id === st.map.at) { const l = R.leads(st).filter(x => x.here && x.step === 1); if (l.length) foot.insertAdjacentHTML('afterbegin', l.map(x => `<button type="button" class="btn wy-go h-lead" data-rv="lead:${x.id}">${ic('lead')}${esc(x.name)} · 1 day</button>`).join('')); return; }
    if (!chosen) return; const l = R.manners(st, s.id), on = R.manner(st, s.id); if (!l.length) return; const far = l[0].id === 'off', m = far ? l[0] : l.find(x => x.id === on) || l[0], h = R.hunter(st);
    const btn = x => { const cls = x.off ? ' none' : x.id === m.id ? ' on' : '', t = [x.line].concat(x.cost.length ? ['Costs: ' + plain(x.cost)] : [], x.gain.length ? ['Gives: ' + plain(x.gain)] : [], x.off ? [x.off] : []); return `<button type="button" class="wy-m${cls}" data-rv="how:${x.id}:${s.id}"${x.off ? ' aria-disabled="true"' : ''}${K.tip({ h: x.name, i: x.icon, k: x.days ? days(x.days) : 'The same day', t })}>${ic(x.icon)}<b>${x.days}</b></button>`; };
    const rows = m.id === 'march' ? '' : m.cost.map(t => `<span class="ill">${ic('down')}<span>${boldNum(t)}</span></span>`).concat(m.gain.map(t => `<span class="good">${ic('up')}<span>${boldNum(t)}</span></span>`)).join(''), a = m.apart, then = a && h ? `<span class="hu${a.now <= 1 ? ' ill' : ''}">${ic('hunter')}<span>${esc(h.by)}: <b>${a.now <= 0 ? 'catches you on the way' : days(a.now)}</b>${a.now <= 0 ? '' : ' behind you then'}</span></span>` : '';
    foot.insertAdjacentHTML('afterbegin', `<div class="wy-how"><div class="wy-hd"><span class="t-label">How you go</span><i>${esc(m.name)}</i></div><div class="wy-ms">${l.map(btn).join('')}</div>${rows || then ? `<div class="wy-rows">${rows}${then}</div>` : ''}</div>`);
    if (far) { const hint = foot.querySelector('.mv-hint'); if (hint) hint.outerHTML = `<button type="button" class="btn"${m.off ? ' disabled' : ''} data-rv="offroad:${s.id}">Leave the road · ${days(m.days)}</button><div class="mv-hint">${esc(m.off || 'No way leads there. You make your own.')}</div>`; } }
  const plain = l => l.map(t => t.replace(/\*\*/g, '').replace(/\[([+-]?)(\d+)!?\]/g, '$1$2')).join('. ');
  // ---- the camp: when those behind you will be there ----
  function camp(h) { const P = R.campPlan(S()), x = P && P.hunter; if (!x) return h; return h.replace('<div class="crule">', () => `<p class="wy-camp h-hunter">${ic('hunter', 'lv-sym')}<b>${esc(x.name)}</b> ${x.sex === 'n' ? 'are' : 'is'} here after ${plural(x.nights, 'night')}, on ${esc(groundName())}.</p><div class="crule">`); }
  const groundName = () => { const g = R.ground(S(), S().map.at); return g.none ? 'open ground' : `ground that helps you: ${g.name.toLowerCase()}`; };
  // ---- ink on the map ----
  const P2 = {}, path = k => P2[k] || (P2[k] = new Path2D(SYM[k])); let memo = { key: null };
  function now(s) { const key = [s.map.run, s.map.day, s.map.at, s.map.moves, JSON.stringify(s.map.ways || 0)].join(':'); if (memo.key !== key) memo = { key, h: R.hunter(s), l: R.leads(s).filter(x => x.open), t: ((s.map.ways || {}).h || {}).t || [] }; return memo; }
  function badge(g, cx, cy, r, icon, hue, txt) { g.beginPath(); g.arc(cx, cy, r + 2, 0, Math.PI * 2); g.fillStyle = 'rgba(12,8,8,.62)'; g.fill(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = '#171310'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = hue; g.stroke(); const z = r * 1.36; g.save(); g.translate(cx - z / 2, cy - z / 2); g.scale(z / 24, z / 24); g.fillStyle = hue; g.fill(path(icon), 'evenodd'); g.restore();
    if (!txt) return; g.font = '600 11px Cinzel, serif'; const w = g.measureText(txt).width + 14, x = cx - w / 2, y = cy + r + 4; g.fillStyle = 'rgba(14,12,12,.9)'; g.fillRect(x, y, w, 18); g.strokeStyle = hue; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, 17); g.fillStyle = '#efe6d2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, cx, y + 9.5); }
  function ink(ev) { const s = S(); if (!s || !s.map || !s.map.ways) return; const N = now(s), g = ev.g, W = ev.W, full = ev.near >= .2; if (!N.h && !N.l.length) return; const X = p => ev.SX(p.x), Y = p => ev.SY(p.y), R0 = full ? 13 : 10; g.save(); g.lineJoin = g.lineCap = 'round';
    // the trail from them to you, and they on it
    if (N.h && !N.h.caught) { const at = N.t.map(x => x[1]), i = at.lastIndexOf(N.h.site), way = (i < 0 ? [N.h.site] : at.slice(i)), ends = way[way.length - 1] === s.map.at ? way : way.concat(s.map.at); g.beginPath(); ends.forEach((id, j) => { if (!j) { g.moveTo(X(W.sites[id]), Y(W.sites[id])); return; } const a = ends[j - 1], e = W.sites[a].edges.map(k => W.edges[k]).find(q => q.a === id || q.b === id), w = e && ev.P.ways[e.id]; if (!w) { g.lineTo(X(W.sites[id]), Y(W.sites[id])); return; } const n = Math.max(4, Math.ceil(w.len * ev.z / 12)); for (let d = 1; d <= n; d++) { const q = ev.along(w.p, w.L, e.b === a ? w.len * (1 - d / n) : w.len * d / n, [0, 0, 0]); g.lineTo(ev.SX(q[0]), ev.SY(q[1])); } });
      g.setLineDash([1, 7]); g.lineWidth = 3.4; g.strokeStyle = HUE.hunter; g.globalAlpha = .85; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; const p = W.sites[N.h.site], here = N.h.site === s.map.at, r = Math.max(ev.radius(p, ev.f), 8); badge(g, Math.round(X(p) + (here ? r + 22 : 0)), Math.round(Y(p) + (here ? r + 6 : -(r + R0 + 22))), R0 + 1, 'hunter', HUE.hunter, days(N.h.days)); }
    for (const x of N.l) { const p = W.sites[x.site]; if (!p) continue; const r = Math.max(ev.radius(p, ev.f), 8); if (x.step === 1 && x.spot && full) { const a = X(x.spot), b = Y(x.spot); g.beginPath(); g.moveTo(X(p), Y(p)); g.lineTo(a, b); g.setLineDash([2, 6]); g.lineWidth = 2; g.strokeStyle = HUE.lead; g.stroke(); g.setLineDash([]); badge(g, Math.round(a), Math.round(b), R0, 'lead', HUE.lead, ev.near >= .45 ? x.name : null); } else badge(g, Math.round(X(p) - r - R0 - 4), Math.round(Y(p) - r * .3), R0, 'lead', HUE.lead, null); }
    g.restore(); }
  const legend = () => `<div><span class="mv-badge lv-lg h-lead">${ic('lead')}</span><b>A lead</b><i>Somebody who knows more, or the place itself, a day off the road.</i></div><div><span class="mv-badge lv-lg h-hunter">${ic('hunter')}</span><b>Somebody after you</b><i>So many days behind, on your own trail.</i></div>`;
  return { hunt, lead, sheetOf, town, outcome, strip, describe, dress, camp, ink, legend }; }

const api = { SYM, HUE, make };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WaysView = api;
})(typeof self !== 'undefined' ? self : this);
