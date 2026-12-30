// Gravitas — your hand in a trouble on the screens (the rules: ../deeds.js; the words and numbers: ../data/deeds.js; the cards: design/cards/hand.js).
//   a town          The deeds that can be done there stand first among its rectangles, in the form every rectangle of a town has: the kind with its sign, the name, one
//                   line, what it does one thing to a line, what it changes in the trouble (before and after), the price or the gate, and the button. The market is one more.
//   a shut gate     The same rectangles stand on the sheet of the gate. The ordinary button is to turn back.
//   the market      A sheet of its own behind its rectangle: grain, physic, arms side by side, with what each costs and pays here and what is known of other towns.
//   an outcome      The sheet of what happened names the trouble, and shows what the deed changed in it, before and after.
//   Renown          One number beside coin, deck and Burdens in the strip and on the sheet of the character, with its own sign; the hover says what it does here.
//   ties and loads  On the sheet of the character and in the Journal: what each tie holds you to. The panel of the map says what could be done at a place, and what it pays.
// run-view.js calls in here from one marked block at its end. Nothing here opens a sheet of its own but the market.
(function (root) { 'use strict';
const K = root.Kit;
const leaf = (x, y, a, l, w) => { const c = Math.cos(a), s = Math.sin(a), p = (u, v) => `${(x + u * c - v * s).toFixed(2)} ${(y + u * s + v * c).toFixed(2)}`; return `M${p(-l, 0)}Q${p(0, -w)} ${p(l, 0)}Q${p(0, w)} ${p(-l, 0)}Z`; };
const wreath = () => { let d = ''; for (let i = 0; i < 5; i++) { const a = (104 + i * 31) * Math.PI / 180, r = 8.1, x = 12 + r * Math.cos(a), y = 12 + r * Math.sin(a); d += leaf(x, y, a + Math.PI / 2 + .55, 3.4, 2.7) + leaf(24 - x, y, Math.PI - (a + Math.PI / 2 + .55), 3.4, 2.7); } return d + 'M12 7.6l1.35 2.9 3.15.4-2.3 2.2.6 3.1-2.8-1.55-2.8 1.55.6-3.1-2.3-2.2 3.15-.4z'; };
const ear = () => { let d = 'M11.3 9h1.4v12.6h-1.4z' + leaf(12, 4.6, Math.PI / 2, 3, 2.7); for (let i = 0; i < 3; i++) { const y = 8.4 + i * 4; d += leaf(15.1, y, -.95, 3.1, 2.5) + leaf(8.9, y, Math.PI + .95, 3.1, 2.5); } return d; };
const SYM = {
  renown: wreath(),
  load: 'M8.2 2.8h7.6l-1.9 3.6c3.8 1.9 6 5.4 6 9 0 4-2.9 6-7.9 6s-7.9-2-7.9-6c0-3.6 2.2-7.1 6-9zM8.6 7.6h6.8v1.3H8.6z',
  tie: 'M12 2a6.2 6.2 0 0 1 4.2 10.8L18.6 22l-4.2-1.9L12 22l-2.4-1.9L5.4 22l2.4-9.2A6.2 6.2 0 0 1 12 2zM12 5a3.2 3.2 0 1 0 0 6.4A3.2 3.2 0 0 0 12 5z',
  'ld-grain': ear(),
  'ld-physic': 'M9 2.4h6v2.2h-.9v4.1l4.3 8.2c1.2 2.3-.3 4.7-2.8 4.7H8.4c-2.5 0-4-2.4-2.8-4.7l4.3-8.2V4.6H9zM9.2 14.4h5.6L12 9.4z',
  'ld-arms': 'M13.4 3.2c3.6-1 6.8 1.6 7.4 6.2-2 .1-3.6-.4-4.9-1.6L6.1 20.6l-2.7-2.3L14 6.6c-.6-1-.8-2.1-.6-3.4zM3.6 5.4l2-1.9 5 5.3-2 2.2zM14.6 14.2l1.9-2 4 5.9-2.3 2.2z' };
if (K) { for (const k in SYM) K.icons[k] = `<path fill="currentColor" fill-rule="evenodd" stroke="none" d="${SYM[k]}"/>`; K.kinds.market = ['load', 'gain']; }

// env: what run-view.js hands over { R, S (the state, asked anew), esc, plural, outTiles, sheet, stat, cost }
function make(env) { const { R, esc, plural } = env, S = () => env.S(), ic = (n, c) => K.icon(n, c), sg = n => n ? K.signed(n) : '0';
  const rich = t => K.rich(t), sign = o => `<span class="t-label dv-k h-${o.hue || 'acc'}">${ic(o.icon, 'lv-sym')} ${esc(o.label)}</span>`;
  // the trouble before and after, with the same words
  const moves = l => (l || []).map(m => `<span class="dv-m ${m.good ? 'good' : 'ill'}"><em>${esc(m.what)}</em><span><s>${esc(m.was)}</s><i>to</i><b>${esc(m.now)}</b></span></span>`).join('');
  // a gate: what it asks, what you have, and who lends the point that is missing
  const gate = o => { const G = o.gate; if (!G) return ''; const who = [...new Set((G.rows || []).flatMap(r => r.who || []))], t = [G.rows && G.rows.length ? `${G.rows.length > 1 ? 'One of these is enough. ' : ''}One follower or one piece of gear can lend you 1 point: ${who.join(', ')}.` : null, o.free && !G.ok ? `${o.free}.` : null].filter(Boolean);
    // passed: the one that passes. Not passed: every way in, one to a line
    const all = (G.rows || []).map(r => [`${r.name} ${r.need}`, `you ${r.you}${r.lent ? `, ${/^The /.test(r.by) ? r.by.replace(/^The /, 'the ') : 'the ' + r.by} 1` : ''}`, r.ok]), l = all.length ? (all.some(r => r[2]) ? all.filter(r => r[2]).slice(0, 1) : all).map(r => `<span><b>${esc(r[0])}</b>: ${esc(r[1])}</span>`) : G.text.split(' · ').map(t => `<span>${esc(t)}</span>`); if (G.or && all.length && !all.some(r => r[2])) l.push(`<span>${esc(G.or)}</span>`);
    return `<span class="dv-gate ${G.ok ? 'ok' : G.soft ? 'soft' : 'no'}"${t.length ? K.tip({ h: `Asks ${G.need}`, k: 'Gate', t }) : ''}>${ic(G.ok ? 'tick' : 'none', 'rvmark')}<span>${l.join('')}</span></span>`; };
  const foeIn = (o, h) => { const F = o.foe && root.Fight.FOES[o.foe]; return F ? h.replace(esc(F.name), () => `<span class="term"${K.tip({ rvFoe: o.foe })}>${esc(F.name)}</span>`) : h; };
  // one deed as a rectangle of a town
  function tile(o) { const f = o.follower && R.D.followers[o.follower], rows = o.text.map(t => `<span>${foeIn(o, rich(t))}</span>`).join('');
    const price = [o.price ? `${ic('coin', 'k-coin')} <b>${o.price}</b> coin` : '', o.cost ? `${ic(o.load ? 'ld-' + o.load : 'load')} ${esc(o.cost.text)}` : ''].filter(Boolean).join(' · ') || 'No cost';
    return `<div class="tshop tdo dv h-${o.hue}${o.foul ? ' foul' : ''}"><span class="tbody">${sign(o)}<b${f ? ` class="term"${K.tip({ rvFollower: o.follower })}` : ''}>${esc(o.name)}</b><i>${esc(o.line)}</i></span><span class="thas">${rows}${o.foul ? `<span class="tfoul">${ic('s-foul')}Foul</span>` : ''}</span>${o.moves.length ? `<span class="dv-ms">${moves(o.moves)}</span>` : ''}<span class="tbuy">${gate(o)}<span class="price${o.cost ? ' kcost' : ''}">${price}</span>${K.btn(esc(o.def.verb || 'Do it'), { quiet: true, off: !!o.off, attrs: `data-do="${o.act || 'deed'}:${o.id}"` })}${o.off && !/^Needs [A-Z]\w+ [+\d]/.test(o.off) ? `<em>${esc(o.off)}</em>` : ''}</span></div>`; }
  const marketTile = M => { const V = R.market(S(), M.site); if (!V || !V.rows.some(r => r.buy != null || r.held)) return ''; const buy = V.rows.filter(r => r.buy != null);
    return `<button type="button" class="tshop dv-mk" data-do="market"><span class="tbody"><span class="t-label">${K.kind('market')} Goods to carry</span><b>The market</b><i>Sacks, jars and axe heads, and a scale nobody trusts.</i></span><span class="thas">${buy.map(r => `<span>${ic(r.icon)}<b>${esc(r.name)}</b> for ${r.buy} coin</span>`).join('')}${V.rows.filter(r => r.held).map(r => `<span class="twant">${ic('coin')}Pays ${r.sell} coin for your ${esc(r.name)}</span>`).join('')}</span><span class="tgo">Enter</span></button>`; };
  // the sheet of a town: the deeds come first, the market stands with the services
  function town(M, h) { const l = R.deeds(S(), M), mk = marketTile(M); if (!l.length && !mk) return h; const at = '<div class="tshops">', i = h.indexOf(at); if (i < 0) return h;
    h = h.slice(0, i + at.length) + l.map(tile).join('') + h.slice(i + at.length).replace('<p class="nil">Nobody here offers anything.</p>', '');
    if (mk) { const end = h.indexOf('<!--tidings-->'), z = h.lastIndexOf('</div>', end < 0 ? h.length : end), day = [...h.slice(0, z).matchAll(/<div class="tshop tdo(?: foul)?(?: taken)?">/g)].map(m => m.index)[0]; h = h.slice(0, day || z) + mk + h.slice(day || z); }   // behind the services, before the choice of the day and a stranger
    return shape(h); }
  // how many rectangles stand in a row: two for 2 and 4, three as a rule, four where there are 7 or more and the screen is wide
  function shape(h) { const n = (h.match(/class="tshop[ "]/g) || []).length; return h.replace(/<div class="rv-sheet town kt( two)?/, () => `<div class="rv-sheet town kt${n === 2 || n === 4 ? ' two' : n >= 7 ? ' four' : ''}`); }
  // a shut gate: what could be done there, on the same sheet
  function shut(M, h) { const l = R.deeds(S(), M); if (!l.length) return h; const n = l.length;
    return h.replace('<div class="rv-sheet result">', () => `<div class="rv-sheet result town kt dv-shut${n === 4 ? ' four' : n === 2 ? ' two' : n === 1 ? ' one' : ''}">`).replace(/<div class="foot">(?![\s\S]*<div class="foot">)/, () => `<div class="tshops">${l.map(tile).join('')}</div><div class="foot">`).replace('>Go on</button>', () => '>Turn back</button>'); }
  // what came of a deed: whose trouble it was, and what has changed in it
  function outcome(M, h) { const d = M.deed; h = h.replace(/<div class="t-label">[^<]*<\/div>/, () => `<div>${sign(d)}</div>`); if (!d.moves || !d.moves.length) return h;
    return h.replace(/(<p class="text">(?:(?!<\/p>)[\s\S])*<\/p>)/, all => `${all}<div class="dv-ms out">${moves(d.moves)}</div>`); }
  // the two dealings in tidings, at the foot of the block of tidings
  function dealings(M, h) { const V = R.tidings(S(), M); if (!V || !h.includes('<div class="lv-tid">')) return h; const b = V.buy, s = V.sell, T = R.D.deeds.TIDINGS;
    const one = (id, label, price, off, tip) => `<span class="dv-t"${K.tip(tip)}>${K.btn(label, { quiet: true, off: !!off, attrs: `data-do="tell:${id}"` })}<span class="${off ? 'no' : ''}">${off ? esc(off) : price}</span></span>`;
    const row = `<div class="dv-tid">${one('buy', 'Buy tidings', b.price ? `${ic('coin', 'k-coin')} ${b.price} coin, for ${plural(b.n, 'trouble')}` : `The Raven brings ${plural(b.n, 'tiding')}`, b.off, { h: 'Buy tidings', t: [`You are told of up to ${T.most} troubles within ${T.far} days of road: where each is, and how it stands.`, 'With the Raven as a follower it costs nothing.'] })}${one('sell', 'Sell tidings', `${ic('coin', 'k-coin')} ${sg(s.coin)} coin${s.warns ? ', and a warning' : ''}`, s.off, { h: 'Sell tidings', t: [`A town pays ${T.sell} coin for each trouble you have seen yourself in the last ${T.fresh} days, if word of it has not come here.`, s.warns].filter(Boolean) })}</div>`;
    return h.includes('<p class="lv-tid-foot">') ? h.replace('<p class="lv-tid-foot">', () => row + '<p class="lv-tid-foot">') : h.replace(/(<p class="lv-nil">[^<]*<\/p>)/, all => all + row); }
  // the market
  const limitLine = V => `<p class="dv-lim">${ic('load')} You carry <b class="term"${K.tip({ h: 'What you can carry', k: 'Loads', t: V.rule.split(/(?<=\.) /) })}>${V.held} of ${plural(V.limit, 'load')}</b>. Each load lies in your deck as a card.</p>`;
  const age = n => n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`;
  function good(r) { const why = r.why.length ? K.tip({ h: `${r.name} here`, k: 'Price', t: r.why }) : '';
    return `<div class="tshop tdo dv-good${r.held ? ' held' : ''}"><span class="tbody"><span class="t-label">${r.held ? `You carry ${r.held}` : 'A load'}</span><b>${ic(r.icon)} ${esc(r.name)}</b></span><span class="dv-card">${K.card({ id: r.card }, S())}</span>
      <span class="thas dv-far"><span class="tlabel"><b>Known of other towns</b></span>${r.far.length ? r.far.map(f => `<span><b>${esc(f.name)}</b> pays <b>${f.n}</b><i>${plural(Math.max(1, f.dist), 'day')} ${esc(f.dir)}, ${f.how === 'seen' ? 'seen' : 'told'} ${age(f.ago)}</i></span>`).join('') : '<span class="nil">Nothing. Tidings and your own visits tell what other towns pay.</span>'}</span>
      <span class="tbuy dv-deal"><span class="side"><span class="price"${why}>${r.buy == null ? 'Not for sale' : `Costs ${ic('coin', 'k-coin')} <b class="${why ? 'term' : ''}">${r.buy}</b>`}</span>${K.btn('Buy', { quiet: true, off: !!r.offBuy, attrs: `data-do="buy:${r.good}"` })}</span><span class="side"><span class="price"${why}>Pays ${ic('coin', 'k-coin')} <b class="${why ? 'term' : ''}">${r.sell}</b></span>${K.btn('Sell', { quiet: true, off: !!r.offSell, attrs: `data-do="sell:${r.good}"` })}</span>${r.offBuy && r.buy != null ? `<em>${esc(r.offBuy)}</em>` : ''}${r.gouge && r.held ? `<em>${esc(r.gouge)}</em>` : ''}</span></div>`; }
  function market(M) { const s = S(), V = R.market(s, M.site), m = s.me, note = s.note && s.note.length;
    return env.sheet('town kt dv-market', `<div class="ehead"><div><div class="t-label">${K.kind('market')} Goods to carry</div><h3>${esc(M.title)}</h3><p class="text">What is dear here is cheap somewhere. Somebody has to walk it there.</p></div><div class="purse">${K.val('coin', m.coin, { label: 'coin' })}${K.val('body', `${m.body} / ${m.max}`, { label: 'Health' })}</div></div>
      ${limitLine(V)}<div class="tshops">${V.rows.map(good).join('')}</div>
      <div class="foot${note ? ' with' : ''}">${note ? `<div class="bought"><span class="t-label">Done</span>${env.outTiles(s.note)}</div>` : ''}${K.btn(M.town ? `Back to ${esc(M.town.title)}` : 'Leave', { attrs: 'data-do="next"' })}</div>`); }
  // Renown: the number, and on hover what it does where you stand
  function renown() { const V = R.renownView(S()); if (!V) return ''; const here = V.here !== V.n ? `Here they have heard of ${sg(V.here)}.${V.wait ? ` The rest comes in ${plural(V.wait, 'day')}.` : ''}` : null;
    const t = V.rule.concat(here || [], V.does.length ? ['Here, now: ' + V.does.join(' ')] : V.n ? [] : ['Nothing is told of you yet.'], V.n >= 0 && V.next ? [V.next] : [], V.last.map(x => `${sg(x.n)}: ${x.text}, ${x.where}, day ${x.day}`));
    return env.stat('renown', 'k-renown', sg(V.n), 'Renown', { h: 'Renown', k: V.n > 0 ? 'What is told of you' : V.n < 0 ? 'Ill fame' : 'What is told of you', t }); }
  const intoStats = (h, cls) => { const r = renown(); if (!r) return h; const i = h.indexOf(`<div class="${cls}">`); if (i < 0) return h; let j = h.indexOf('</div>', i); h = h.replace('<i>Fight deck</i>', '<i>Deck</i>'); j = h.indexOf('</div>', i); return h.slice(0, i) + `<div class="${cls} dv-four">` + h.slice(i + `<div class="${cls}">`.length, j) + r + h.slice(j); };
  // the ties, with what each holds you to
  const tieRows = () => R.ties(S()).map(t => `<div class="dv-tie"><span class="term"${K.tip({ card: t.card })}>${ic('tie')}<b>${esc(t.name)}</b></span><i>${esc(t.of)}</i><p>${rich(t.holds)}</p></div>`).join('');
  function character(h) { const s = S(); if (!s.map || !R.renownView(s)) return h; h = intoStats(h, 'stats'); const L = R.loadLimit(s), l = R.loads(s), ties = tieRows();
    const cards = l.map(c => { const g = R.D.deeds.LOADS[(root.Fight.CARDS[c.id] || {}).load]; return `<span class="dv-ld"${K.tip({ card: c.id, up: !!c.up })}>${ic(g.icon)}<b>${esc(g.name)}</b></span>`; }).join('');
    const more = `${ties ? `<h3>Ties</h3><div class="dv-ties">${ties}</div>` : ''}<h3>Loads<span class="term"${K.tip({ h: 'What you can carry', t: L.rule.split(/(?<=\.) /) })}>${l.length} of ${L.n}</span></h3><div class="dv-lds">${cards || '<i>You carry no load.</i>'}</div>`;
    return h.replace(/<h3>Gear<\/h3>/, all => more + all); }
  function journal(h) { const t = tieRows(), mark = '<section class="jsec"><div class="t-label">Favour</div>'; return t && h.includes(mark) ? h.replace(mark, () => `<section class="jsec"><div class="t-label">Ties</div><div class="dv-ties">${t}</div></section>${mark}`) : h; }
  // the panel of the map: what could be done at a place whose trouble you know, and what it paid for what you carry
  function describe(s, out) { const st = S(), l = R.deedsAt(st, s.id), p = R.priceAt(st, s.id); if (!l.length && !p.length) return out; out.notes = out.notes || [];
    if (l.length) out.notes.push({ html: `<div class="lv-note dv-note"><span class="t-label">What you could do there</span>${l.slice(0, 5).map(d => `<p class="h-${d.hue}">${ic(d.icon, 'lv-sym')}<b>${esc(d.name)}</b></p>`).join('')}</div>` });
    if (p.length) out.notes.push({ html: `<div class="lv-note dv-note"><span class="t-label">What it pays for your loads</span>${p.map(x => `<p>${ic(x.icon)}<b>${esc(x.name)}</b> ${x.n} coin <i>${age(x.ago)}</i></p>`).join('')}</div>` }); return out; }
  return { tile, moves, shape, town, shut, outcome, dealings, market, renown, intoStats, character, journal, describe, sign }; }

const api = { SYM, make };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DeedsView = api;
})(typeof self !== 'undefined' ? self : this);
