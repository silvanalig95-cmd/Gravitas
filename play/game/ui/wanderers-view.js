// Gravitas: people on the road and rivals on the screens (the rules: ../wanderers.js; the words and numbers: ../data/wanderers.js; the rivals as enemies: design/cards/rivals.js).
//   a meeting       One sheet: who it is, with their picture, one line, what they say, and what can be seen of them; below, what can be done, at most four rectangles in the form the
//                   deeds have: the sign, the name, one line, what it does one thing to a line, the price or the gate, and the button. To walk on is always free.
//   a town          Whoever is in the town stands among its rectangles, between the deeds and the services. Somebody who is expected here can be waited for.
//   the tidings     Who is on the road, and what the rivals have done, stands in the block of tidings, below the troubles.
//   the map         A sign beside the place where somebody was when you last had word, and it fades with the days. The panel of a place says who, when, and where they were bound.
//   the strip       Somebody who stands where you stand; who goes with you; a wager that is open.
// run-view.js calls in here from one marked block. Nothing here opens a sheet of its own but the meeting, and the rules open that.
(function (root) { 'use strict';
const K = root.Kit;
const turn = (pts, a, ox, oy) => { const c = Math.cos(a), s = Math.sin(a); return 'M' + pts.map(([x, y]) => `${(ox + (x - ox) * c - (y - oy) * s).toFixed(2)} ${(oy + (x - ox) * s + (y - oy) * c).toFixed(2)}`).join('L') + 'Z'; };
const spear = a => turn([[12, 1.2], [13.9, 5.6], [12.75, 7.2], [12.75, 22], [11.25, 22], [11.25, 7.2], [10.1, 5.6]], a, 12, 17);
const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const SYM = {
  'w-toll': 'M3.3 9.3C3.3 6.3 5.3 4.5 8 4.5h8c2.7 0 4.7 1.8 4.7 4.8v1.3h-6V9.2H9.3v1.4h-6zM3.3 12.2h6v2.9h5.4v-2.9h6v7.6H3.3zM11.1 10.6h1.8v2.9h-1.8z',
  'w-relic': 'M11.3.8h1.4v1.3h1.3v1.3h-1.3v1.4l5.8 4.5v1.8h-13V9.3l5.8-4.5V3.4H10V2.1h1.3zM5.6 12.4h12.8v6.3H5.6zM12 13.5a1.9 1.9 0 0 0-1.9 1.9v3.3h3.8v-3.3a1.9 1.9 0 0 0-1.9-1.9zM.8 19.9h22.4v1.7H.8zM2.2 14.2h2v5.7h-2zM19.8 14.2h2v5.7h-2z',
  'w-company': spear(0) + spear(-.42) + spear(.42),
  'w-physic': 'M3.6 11h16.8v2h-1.3c-.4 3.3-1.9 5.2-3.9 6.1v.9h2.2v1.8H6.6V20h2.2v-.9c-2-.9-3.5-2.8-3.9-6.1H3.6zM12.7 9.7l4.5-7.4 2.1 1.3-3.8 6.1z',
  'w-judge': 'M11.2 2.5h1.6v1.9l6.3 1.2-.2 1.3-.6-.1 2.9 6.7h-7.6l2.9-7.1-3.7-.7v13.9h4v1.9H7.2v-1.9h4V5.7l-3.7.7 2.9 7.1H2.8l2.9-6.7-.6.1-.2-1.3 6.3-1.2zM6.6 8.5l-2 4.7h4zM17.4 8.5l-2 4.7h4zM2.8 14.3h7.6a3.8 3.4 0 0 1-7.6 0zM13.6 14.3h7.6a3.8 3.4 0 0 1-7.6 0z',
  'w-hang': 'M11 1.5h2v4.3h-2zM9.6 6.2h4.8v1.5H9.6zM9.6 8.3h4.8v1.5H9.6zM9.6 10.4h4.8v1.5H9.6zM12 12.1c3.2 0 5.3 2 5.3 4.9S15.2 22 12 22s-5.3-2.1-5.3-5 2.1-4.9 5.3-4.9zM12 14c-2.1 0-3.4 1.2-3.4 3s1.3 3.1 3.4 3.1 3.4-1.3 3.4-3.1-1.3-3-3.4-3z',
  'w-pedlar': 'M2 5.4h3.3C5.3 3 6.9 1.8 9.3 1.8s4 1.2 4 3.6h3.3v6.9H2zM16.6 9l5.3-3.2.9 1.4-6.2 3.9zM9.3 12.9a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2zM9.3 14.5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' + dot(9.3, 17.5, 1.2) + 'M4.2 7.4h10.2v1.2H4.2z',
  'w-players': 'M4 3.3c5 1.7 11 1.7 16 0 .9 7.7-1.2 15.2-8 17.9C5.2 18.5 3.1 11 4 3.3zM6.7 8.9c1.3-1.2 3.1-.8 3.9.9-1.5.9-3.2.5-3.9-.9zM17.3 8.9c-1.3-1.2-3.1-.8-3.9.9 1.5.9 3.2.5 3.9-.9zM8.2 16.4c2-3 5.6-3 7.6 0-2.3-1.1-5.3-1.1-7.6 0z',
  'w-widow': 'M12 1.3c2 2.1 2.8 3.6 2.8 5a2.8 2.8 0 0 1-5.6 0c0-1.4.8-2.9 2.8-5zM9.5 10.2h5v7.6h-5zM4.2 18.7h15.6c0 2-1.4 3.1-3.5 3.1H7.7c-2.1 0-3.5-1.1-3.5-3.1z',
  'w-rider': 'M12 2c5.2 0 8.6 3.9 8.6 8.9 0 4-1.5 7.4-3.3 10.9l-4.1-1.6c1.7-3.2 2.8-6 2.8-9.1 0-2.9-1.5-4.8-4-4.8s-4 1.9-4 4.8c0 3.1 1.1 5.9 2.8 9.1l-4.1 1.6c-1.8-3.5-3.3-6.9-3.3-10.9C3.4 5.9 6.8 2 12 2z' + dot(5.7, 10.6, .8) + dot(18.3, 10.6, .8) + dot(7.3, 5.9, .8) + dot(16.7, 5.9, .8) + dot(6.5, 15.3, .8) + dot(17.5, 15.3, .8),
  'w-drover': 'M2.5 3c.3 2.9 1.9 4.5 4.7 4.8C8.3 6.9 10 6.4 12 6.4s3.7.5 4.8 1.4c2.8-.3 4.4-1.9 4.7-4.8 1.7 3.7.4 7.6-3.5 8.5-.1 1.4-.6 2.7-1.2 3.9l-.8 3.7c-.4 1.7-1.9 2.7-4 2.7s-3.6-1-4-2.7l-.8-3.7c-.6-1.2-1.1-2.5-1.2-3.9C2.1 10.6.8 6.7 2.5 3z' + dot(9.1, 12.3, 1) + dot(14.9, 12.3, 1) + dot(10.6, 18.6, .7) + dot(13.4, 18.6, .7),
  'w-crow': 'M1.8 8.3l4.3-1.5c.8-2 2.6-3.2 4.7-3.2 2.6 0 4.3 1.7 4.7 4.3l7 9.5-5.1-1.2 1.3 3.3-4.6-2.7c-1 .4-2 .7-3 .7l.6 2.7h1.7v1.4H8.9v-1.4h1.3l-.6-2.9C7.4 16.6 6 14.3 6 11.4V9.3z' + dot(10, 7.1, .9),
  'w-crown': 'M2.8 6.5l4.6 4L12 3.5l4.6 7 4.6-4-2 11H4.8zM4.8 18.9h14.4v2.3H4.8z',
  'w-harp': 'M4.6 2.8c1.9 0 3 .9 3.3 2.4C12 5.2 15.6 4.5 19.6 2v2.5c-1 8.5-4.9 13.7-12 17.6l-3-.6zM7.5 7.5v11.8c5.4-3.1 8.5-7.2 9.6-12.7-3 .9-6.1 1.2-9.6.9zM9.5 7.6h1v9.4h-1zM12 7.6h1v7.1h-1zM14.4 7.2h1v3.9h-1z',
  'w-refuge': 'M8.3 2.5a3.4 3.4 0 0 1 3.4 3.4c0 1.2-.4 2.1-1 2.7 2.3 1.4 3.4 4.6 3.4 12.9H2.5c0-8.3 1.1-11.5 3.4-12.9-.6-.6-1-1.5-1-2.7a3.4 3.4 0 0 1 3.4-3.4zM17.9 10.2a2.4 2.4 0 0 1 2.4 2.4c0 .8-.3 1.5-.7 1.9 1.6 1 2.4 3.1 2.4 7h-6.3c0-2.7-.2-4.9-.7-6.7l.9-.4c-.3-.4-.5-1-.5-1.7a2.4 2.4 0 0 1 2.5-2.5z',
  'w-hunt': 'M21.4 2.8v9.4c-3.2.2-5 .9-6.3 2.7-2 2.8-4.9 5.2-9.4 5.6l-2.6 1.2L2 20.1l1.5-2.4c3.9-.8 5.9-2.6 7.3-5.4 1.9-4 4.9-7.8 10.6-9.5zM13.7 7.7l4.1 4.4-1.1.7-4.1-4zM4.7 14.9C3.9 9.4 6.7 5.2 12 3.7l.4 1.2C7.9 6.3 5.4 9.9 6 14.5z',
  'w-clerk': 'M20.8 2.2c-7.8.8-13 5.2-14.7 12.6L3.3 21.4l1.5.6 2.3-5.2c7.5-.3 12.1-5.7 13.7-14.6zM16.7 6.1C13 8.3 10.2 11 8.4 14.4l-.8-.4c1.9-3.6 4.8-6.3 8.7-8.5zM11 20.2h9.7v1.5H11z',
  'w-bridge': 'M1.5 9C5 6.5 8.4 5.3 12 5.3S19 6.5 22.5 9v9.6h-4.3c0-3.5-2.7-6.1-6.2-6.1s-6.2 2.6-6.2 6.1H1.5zM1.5 20h21v1.6h-21z',
  'w-rival': 'M13 1.8a3.7 3.7 0 0 1 3.7 3.7c0 1.2-.4 2.1-1.1 2.8 2.2 1.2 3.3 3.7 3.6 6.9l-2.3.4.7 6.6H8.9l1-8.3-2.7 2.4-1.4-1.5 3.6-4.3c.6-1.1 1.2-1.8 2.1-2.3-1.2-.6-2.2-1.5-2.2-2.7A3.7 3.7 0 0 1 13 1.8zM4.5 4.2h1.5V22H4.5z' };
if (K) { for (const k in SYM) K.icons[k] = `<path fill="currentColor" fill-rule="evenodd" stroke="none" d="${SYM[k]}"/>`; K.kinds.road = ['w-rival', 'calm']; }
const HUE = { gold: '#e6c275', war: '#e0685a', fever: '#b98be6', dim: '#c4bcab', good: '#8fd0c4', dearth: '#e2a253', foul: '#e58378', rival: '#8fb8ea', acc: '#d9b877' };

// env: what run-view.js hands over { R, S (the state, asked anew), esc, plural, sheet, outTiles, deeds (the rectangles of ui/deeds-view.js) }
function make(env) { const { R, esc, plural } = env, S = () => env.S(), ic = (n, c) => K.icon(n, c), DV = env.deeds, F = () => root.Fight;
  const ago = n => n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`, days = n => n === 1 ? '1 day' : `${n} days`;
  const isR = id => R.D.wanderers.RIVALS.some(x => x.id === id), kindOf = id => { const q = R.D.wanderers, p = q.PEOPLE.find(x => x.id === id); return p ? p.kind : 'A wanderer like you'; };
  const sign = (o, tip) => `<span class="t-label dv-k h-${o.hue}"${tip && isR(o.id) ? K.tip({ h: 'A wanderer like you', words: ['wanderer'] }) : ''}>${ic(o.icon, 'lv-sym')} ${esc(kindOf(o.id))}</span>`;
  // the picture: their own once it is painted, and until then the one that stands in
  const looks = o => { const q = R.D.wanderers, x = q.PEOPLE.concat(q.RIVALS).find(y => y.id === o.id) || {}; return ['figure/road-' + o.id, x.foe ? 'enemy/' + x.foe : null, x.look, 'figure/' + x.stand, 'follower/' + x.stand, 'hero/' + x.stand, 'enemy/' + x.stand].filter(Boolean).find(n => K.final(n)) || null; };
  const face = o => { const n = looks(o); return n ? `<div class="wv-pic">${K.pix('', 336, 465, 1, '', '', n)}</div>` : `<div class="wv-pic px">${K.figure(o.stand, 2, { of: false })}</div>`; };
  const small = (o, w, h) => { const n = looks(o), i = n ? n.indexOf('/') : -1; return n ? K.plate(n.slice(0, i) === 'enemy' ? 'foe' : n.slice(0, i), n.slice(i + 1), w, h) : K.plate('figure', o.stand, w, h); };
  // what can be done, as a rectangle. A card, a follower or a piece of gear it names shows itself on the pointer
  function tile(o) { let h = DV.tile(Object.assign({ act: 'road' }, o, { text: o.text.map(x => x.replace(/^> /, '')) })); const named = (name, tip) => { if (!/data-tip="(card|gear|follower):/.test(h)) h = h.replace(esc(name), all => `<span class="term"${K.tip(tip)}>${all}</span>`); }; const X = F(), at = h.indexOf('<span class="thas">'), head = h.slice(0, at); h = h.slice(at);
    if (o.card && X.CARDS[o.card]) named(X.CARDS[o.card].name, { card: o.card }); if (o.gear && R.D.gear[o.gear]) named(R.D.gear[o.gear].name, { rvGear: o.gear }); if (o.follower && R.D.followers[o.follower]) named(R.D.followers[o.follower].name, { rvFollower: o.follower });
    return head + h; }
  // ---- the sheet of a meeting ----
  function meeting(M) { const s = S(), V = R.roadMeeting(s, M.who), m = s.me; if (!V) return ''; const n = V.opts.length, F1 = V.foe && F().FOES[V.foe], out = M.out && M.out.length ? env.outTiles(M.out) : '';
    const facts = V.facts.map(f => `<span class="wv-f${f.bad ? ' bad' : f.good ? ' good' : ''}">${ic(f.icon)}<span>${esc(f.text)}</span></span>`).join('');
    return env.sheet(`town kt wv-meet h-${V.hue}${n === 4 ? ' four' : n === 2 ? ' two' : n === 1 ? ' one' : ''}${V.dead ? ' dead' : ''}`, `${face(V)}
      <div class="wv-head"><div class="purse">${K.val('coin', m.coin, { label: 'coin' })}${K.val('body', `${m.body} / ${m.max}`, { label: 'Health' })}</div>${sign(V, true)}<h3${F1 ? ` class="term"${K.tip({ rvFoe: V.foe })}` : V.way ? ` class="term"${K.tip({ h: V.name, k: kindOf(V.id), t: [V.way], words: ['on the road'] })}` : ''}>${esc(V.name)}</h3><p class="text">${esc(V.line)}</p>${V.voice ? `<p class="wv-voice">“${esc(V.voice)}”</p>` : ''}<div class="wv-facts">${facts}</div>${out}</div>
      <div class="tshops">${V.opts.map(tile).join('') || '<p class="nil">There is nothing between you today.</p>'}</div>
      <div class="foot"><span class="wv-one">${n > 1 ? 'You can do one of these. Then you part.' : ''}</span>${K.btn(M.town ? `Back to ${esc(M.town.title)}` : 'Walk on', { attrs: 'data-do="next"' })}</div>`); }
  // ---- a town: who is here, and who is expected ----
  function here(id) { const V = R.roadMeeting(S(), id); if (!V) return ''; const o = V.opts, f = V.facts.find(x => ['hourglass', 'body'].includes(x.icon)) || V.facts[0];
    return `<button type="button" class="tshop wv-here h-${V.hue}" data-do="meet:${id}"><span class="tbody">${sign(V)}<b>${esc(V.name)}</b><i>${esc(cap(V.what))}</i></span><span class="thas">${o.map(x => `<span class="${x.off ? 'off' : ''}">${ic(x.icon)}${esc(x.name)}</span>`).join('')}${f && !V.dead ? `<span class="wv-stay">${esc(f.text)}</span>` : ''}</span><span class="tgo">${V.dead ? 'Look' : 'Speak'}</span></button>`; }
  const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
  function due(w) { const [icon, hue] = R.roadSign(w.id), s = S(), off = s.me.coin < w.price;
    return `<div class="tshop tdo dv h-${hue}"><span class="tbody">${sign({ id: w.id, icon, hue })}<b>Wait for ${esc(w.name)}</b><i>Expected here, if the word was good.</i></span><span class="thas"><span>You stay until ${esc(w.name)} comes, for about ${days(w.days)}</span><span>If nobody comes, the days are gone</span></span><span class="tbuy"><span class="price">${w.price ? `${ic('coin', 'k-coin')} <b>${w.price}</b> coin for bed and board` : 'No cost'}</span>${K.btn('Wait', { quiet: true, off, attrs: `data-do="await:${w.id}"` })}${off ? `<em>Costs ${w.price} coin.</em>` : ''}</span></div>`; }
  function town(M, h) { const s = S(), l = R.roadHere(s, true).slice(0, 2).map(here).concat(R.roadExpected(s).map(due)).filter(Boolean); if (!l.length) return h; const a = h.indexOf('<div class="tshops">'); if (a < 0) return h;
    let i = h.indexOf('<button type="button" class="tshop', a); if (i < 0) i = a + '<div class="tshops">'.length; return DV.shape((h.slice(0, i) + l.join('') + h.slice(i)).replace('<p class="nil">Nobody here offers anything.</p>', '')); }
  // ---- the tidings of a town or an inn: who is on the road, and what the rivals have done ----
  const tipOf = r => { const k = R.roadKnown(S(), r.id); return k ? K.tip({ h: k.g < 2 ? r.name : k.name, k: k.g < 2 ? 'A rumour' : k.kind, t: [k.g < 2 ? 'Nearer to them, somebody will know a name and a place.' : k.way].filter(Boolean) }) : ''; };
  const row = r => `<div class="lv-row wv-row g-${r.g < 2 ? 'rumour' : 'report'}"><i class="dot"></i>${ic(r.icon, 'lv-sym h-' + r.hue)}<span class="lead"><b class="term"${tipOf(r)}>${esc(r.name)}</b>${r.k === 'did' ? ` <em>${esc(r.text)}</em>` : r.what ? `<em>, ${esc(r.what)}</em>` : ''}</span><span class="where">${r.k === 'did' ? '' : esc(r.text)}</span><span class="age">${r.g < 2 ? '' : r.k === 'did' ? esc(ago(r.ago)) : r.ago <= 0 ? 'word of today' : `word ${days(r.ago)} old`}</span></div>`;
  function tidings(M, h) { const l = (M.road || []).map(x => R.roadRow(S(), x, M.site != null ? M.site : S().map.at)); if (!l.length) return h; const b = `<div class="wv-tid"><span class="t-label">On the road</span></div>${l.map(row).join('')}`;
    for (const m of ['<div class="dv-tid">', '<p class="lv-tid-foot">']) if (h.includes(m)) return h.replace(m, () => b + m);
    if (/<p class="lv-nil">[^<]*<\/p>/.test(h)) return h.replace(/<p class="lv-nil">[^<]*<\/p>/, all => all + b); const own = `<div class="lv-tid">${b}</div>`;
    for (const m of ['<div class="tknows">', '<div class="shopbody">', '<div class="tshops">']) if (h.includes(m)) return h.replace(m, () => own + m); return h; }
  // ---- what came of it: whose doing it was, what has changed in a trouble, and the face of whoever it was ----
  function outcome(M, h) { const r = M.road, id = r.id, q = id && R.roadSign(id), o = q && { id, icon: q[0], hue: q[1], stand: (R.D.wanderers.PEOPLE.concat(R.D.wanderers.RIVALS).find(x => x.id === id) || {}).stand };
    if (o) { if (!M.how) h = h.replace(/<div class="t-label">[^<]*<\/div>/, () => `<div class="t-label dv-k h-${o.hue}">${ic(o.icon, 'lv-sym')} ${esc(R.roadName(id))}</div>`); if (!/<div class="ehead"><span class="kit-plate/.test(h)) h = h.replace('<div class="ehead">', () => '<div class="ehead">' + small(o, 110, 142)); }
    else h = h.replace(/<div class="t-label">[^<]*<\/div>/, () => '<div class="t-label">Your errand</div>');
    if (r.moves && r.moves.length) h = h.replace(/(<p class="text">(?:(?!<\/p>)[\s\S])*<\/p>)/, all => `${all}<div class="dv-ms out">${DV.moves(r.moves)}</div>`); return h; }
  // ---- the strip: who stands here, who goes with you, and what you have wagered ----
  function strip(h) { const s = S(), idle = !s.modal && !s.fight && !s.over, l = [], w = R.roadWith(s), c = R.roadWager(s);
    if (idle) for (const id of R.roadHere(s, true).slice(0, 2)) { const [icon, hue] = R.roadSign(id); l.push(`<button type="button" class="wv-chip go h-${hue}" data-do="meet:${id}"${K.tip({ h: R.roadName(id), k: kindOf(id), t: 'Stands where you stand. Select this to speak.' })}>${ic(icon, 'lv-sym')}<b>${esc(R.roadName(id))}</b><i>is here</i></button>`); }
    if (w) l.push(`<span class="wv-chip h-rival"${K.tip({ h: w.name, k: 'Goes with you', t: [`While you have half your Health or more, the enemy loses ${w.hit} Health at the end of each round.`, `For ${plural(w.n, 'more fight')}, or until you yield.`] })}>${ic(w.id ? 'w-rival' : 'w-company', 'lv-sym')}<b>${esc(w.name)}</b><i>${plural(w.n, 'fight')}</i></span>`);
    if (c) l.push(`<span class="wv-chip h-rival"${K.tip({ h: `A wager with ${c.name}`, t: [`Whoever first empties a place in ${c.land} wins ${c.stake * 2} coin. It is marked on your map.`] })}>${ic('w-rival', 'lv-sym')}<b>Wager</b><i>${c.stake} coin</i></span>`);
    return l.length ? h.replace('<div class="rv-strip">', () => `<div class="rv-strip"><div class="wv-chips">${l.join('')}</div>`) : h; }
  // ---- the panel of the map: who was last known to be there, and who has emptied it ----
  function describe(s, out) { const st = S(), l = R.roadMarks(st).filter(m => m.site === s.id), e = R.roadEmptied(st, s.id), c = R.roadWager(st); if (!l.length && !e && !(c && c.site === s.id)) return out; out.notes = out.notes || [];
    if (c && c.site === s.id) out.notes.push({ html: `<div class="lv-note dv-note"><span class="t-label">Your wager</span><p class="h-rival">${ic('w-rival', 'lv-sym')}<b>${esc(c.name)}</b> <i>${c.stake} coin each, whoever empties it first</i></p></div>` });
    // whoever was last known to be there stands first among the lines of the panel: the kind with its sign, the name, and how old the word is
    if (l.length && out.rows) out.rows.unshift(...l.sort((x, y) => x.ago - y.ago).slice(0, 4).map(m => [cap(kindOf(m.id).replace(/^A wanderer like you$/, 'Wanderer')), `<span class="wv-in h-${m.hue}">${ic(m.icon, 'lv-sym')}${esc(m.name)}</span> <i>${m.seen ? 'seen' : 'word of'} ${ago(m.ago)}${m.bound != null ? `, bound for ${esc(R.roadPlace(st, m.bound))}` : ''}</i>`]), ...(l.length > 4 ? [['And', `${l.length - 4} more <i>in the ledger, under People</i>`]] : []));
    if (e) out.notes.push({ html: `<div class="lv-note dv-note"><span class="t-label">Emptied by another</span><p class="h-rival">${ic('w-rival', 'lv-sym')}<b>${esc(R.roadName(e[1]))}</b> <i>day ${e[0]}</i></p></div>` }); return out; }
  // ---- ink on the map: a sign beside the place, fainter with every day ----
  const P2 = {}, path = k => P2[k] || (P2[k] = new Path2D(SYM[k])); let kept = { key: null, l: [] };
  function marks(s) { const r = s.map.road, key = !r ? '' : [s.map.run, s.map.day, s.map.at, JSON.stringify(r.k), JSON.stringify(r.h), r.c ? r.c.s : ''].join(':'); if (kept.key !== key) { const by = new Map(); for (const m of R.roadMarks(s).filter(m => m.site !== s.map.at)) { if (!by.has(m.site)) by.set(m.site, []); by.get(m.site).push(m); } for (const l of by.values()) l.sort((a, b) => a.ago - b.ago); kept = { key, l: [...by.entries()] }; } return kept.l; }
  // where the signs of a place stand: on the side where they cover least of what the map shows around it. Asked once for a place, at each level of the map
  const sides = new Map();
  function spot(ev, p, r, n, R0, key) { const k = [key, ev.level, p.id, n].join('|'); if (sides.has(k)) return sides.get(k); if (sides.size > 400) sides.clear(); const w = n * (2 * R0 + 3) - 3, h = 2 * R0, d = r * .62, B = ev.drawnAround ? ev.drawnAround(p.x, p.y, 0, p, false) : [];
    const at = [[-r - w - 2, -h / 2], [r + 2, -h / 2], [-w / 2, r + 3], [-d - w - 2, d], [d + 2, d], [-w / 2, -r - h - 4], [-d - w - 2, -d - h - 2], [-r - w - 2, r * .9], [r + 2, r * .9]]; let best = null, low = 1e9;
    at.forEach(([x, y], i) => { let s = i * 4 + (i > 4 ? 30 : 0); for (const b of B) { const ox = Math.min(x + w, b[2]) - Math.max(x, b[0]), oy = Math.min(y + h, b[3]) - Math.max(y, b[1]); if (ox > 0 && oy > 0) s += ox * oy * (b[4] || 1) * (b[5] ? 3 : 1); } if (s < low) { low = s; best = [x + R0, y + R0]; } }); sides.set(k, best); return best; }
  function ink(ev) { const s = S(); if (!s || !s.map || !s.map.road) return; const g = ev.g, l = marks(s); if (!l.length) return; g.save(); g.lineJoin = g.lineCap = 'round'; const full = ev.near >= .2, R0 = full ? 11 : 8.5;
    for (const [site, list] of l) { const p = ev.W.sites[site]; if (!p) continue; const x = ev.SX(p.x), y = ev.SY(p.y), r = Math.max(ev.radius(p, ev.f) + 3, 10); if (x < -60 || y < -60 || x > ev.vw + 60 || y > ev.vh + 60) continue; const few = list.slice(0, 3), q = spot(ev, p, r, few.length, R0, s.map.at + ':' + s.map.day);
      few.forEach((m, i) => { const cx = Math.round(x + q[0] + i * (2 * R0 + 3)), cy = Math.round(y + q[1]), hue = HUE[m.hue] || HUE.acc, z = R0 * 1.42; g.globalAlpha = Math.max(.45, m.fade); g.beginPath(); g.arc(cx, cy, R0 + 1.5, 0, Math.PI * 2); g.fillStyle = 'rgba(12,8,8,.6)'; g.fill(); g.beginPath(); g.arc(cx, cy, R0, 0, Math.PI * 2); g.fillStyle = '#171310'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = hue; if (m.ago > 6) g.setLineDash([2.5, 2.5]); g.stroke(); g.setLineDash([]);
        g.save(); g.translate(cx - z / 2, cy - z / 2); g.scale(z / 24, z / 24); g.fillStyle = hue; g.fill(path(m.icon), 'evenodd'); g.restore(); }); }
    g.restore(); }
  const legend = () => `<div><span class="mv-badge lv-lg h-rival">${ic('w-rival')}</span><b>A person on the road</b><i>Where you last saw them, or were told. The sign fades with the days.</i></div>`;
  return { meeting, town, tidings, outcome, strip, describe, ink, legend }; }

const api = { SYM, HUE, make };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WanderersView = api;
})(typeof self !== 'undefined' ? self : this);
