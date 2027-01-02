// Gravitas — a market of the Gauntlet: who stands there on the left, and the one that is open beside it (the user, 2 January: too much at once on one sheet).
//
//   The list     everybody with the large sign of the trade, their name, and under it each thing they have: its sign and its price. What you cannot have now is dimmed, so nobody has to be opened
//                to learn that. Where nothing at all can be had, the row stands back and says so. Below: what is offered here today, a stranger, and a place you hear of.
//   The open one the sheet of a service in a town (ui/place-view.js, ui/place-view.css): the head, their picture, one row to each offer.
//
// Read by ui/gauntlet-view.js. The rules know nothing of it: every offer keeps its number in the market (buy:<number>).
(function (root) {
'use strict';
const K = root.Kit, R = root.Run; if (!K || !root.Signs) return; const esc = K.esc, TITLE = { rest: 'Rest', healer: 'Healer', smith: 'Smith', trader: 'Trader', trainer: 'Trainer', shrine: 'Shrine' };
const parse = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };
// v: the page (run-view.js). o: { said(S, keeper), brief(offer, html), face(stranger), gone(M, i) }
function make(v, o) { const ui = v.ui; let list = [], open = null;
  const spot = () => v.S.g.n + ':' + v.S.g.at;
  // ---- one thing in the list: its sign, and what it costs ----
  const icon = h => { const e = parse(h).querySelector('.svc ul .ic:not(.k-nerve), .svc .fxl .ic, .svc p .ic, .svc li .ic, .gives .ic'); return e ? e.outerHTML : K.icon('trait'); };
  const name = x => x.ware === 'card' ? root.Fight.def({ id: x.id, up: x.up }).name : x.ware === 'gear' ? R.D.gear[x.id].name : x.label;
  function chip([x, j, h]) { const ic = x.ware === 'card' ? K.icon('card') : x.ware === 'gear' ? K.icon({ off: 'guard', body: 'mail' }[R.D.gear[x.id].slot] || R.D.gear[x.id].slot) : icon(h), P = x.price || x.fare ? null : parse(h).querySelector('.buy .price'), other = P && P.querySelector('.ic'), n = P ? (P.textContent.match(/\d+/) || [''])[0] : '', cost = x.fare ? K.icon('card') : x.price ? `<b>${x.price}</b>` : other ? `${n ? `<b>${n}</b>` : ''}${other.outerHTML}` : '<b class="free">free</b>';   // what is paid in something else than coin shows its sign
    return `<span class="st-c${x.off ? ' no' : ''}"${K.tip({ h: name(x), k: x.price ? x.price + ' coin' : x.fare || (P ? P.textContent.trim() : ''), t: x.off ? [x.off] : [] })}>${ic}${cost}</span>`; }
  // ---- everybody, in the order of the list ----
  function everybody(M, off) { const of = f => off.map((x, j) => [x, j]).filter(([x]) => f(x)).map(([x, j]) => [x, j, v.offer(x, j)]), l = [];
    M.stands.forEach((T, i) => l.push({ key: String(i), sign: T.sort, title: TITLE[T.sort] || 'Service', who: T.name, T, gone: o.gone(M, i), offers: of(x => x.kp === i) }));
    const day = of(x => x.x6 === 'day'); if (M.day && day.length) l.push({ key: 'day', sign: 'today', title: M.day.name, who: 'Today', small: true, offers: day });
    const s = M.stranger, his = of(x => x.x6 === 'stranger'); if (s) l.push({ key: 'stranger', sign: 'stranger', title: s.name, who: his.length > 1 ? 'A stranger. You may choose one thing' : 'A stranger beside the market', small: true, offers: his });
    if (M.lead6) l.push({ key: 'lead', sign: 'lead', title: M.lead6.name, who: 'You hear of a place', small: true, offers: [] });
    for (const x of l) { x.can = x.offers.some(([y]) => !y.off); x.no = x.gone ? 'Gone' : x.can || !x.offers.length ? '' : !left(x).length ? 'Nothing left' : left(x).some(([y]) => /^Costs \d+ coin/.test(y.off)) ? 'You cannot pay' : 'Nothing for you'; } return l; }
  const left = x => x.offers.filter(([y]) => !/^Already taken|^Taken/.test(y.off || ''));   // what you took is gone from the list
  const row = x => `<button type="button" class="pl-row st-row${x.no ? ' none' : ''}${x.small ? ' sm' : ''}${x.small && x.title.length > 22 ? ' long' : ''}${x === open ? ' on' : ''}" aria-pressed="${x === open}" data-do="stand:${x.key}">${root.Signs.html(x.sign, x.small ? 43 : 57)}<span class="t"><b>${esc(x.title)}</b><i>${esc(x.who)}</i></span>${x.no ? `<span class="nope">${x.no}</span>` : ''}${left(x).length && !x.gone ? `<span class="st-cs">${left(x).map(chip).join('')}</span>` : ''}</button>`;
  // ---- whoever is open ----
  function beside(x, M) { const d = M.day, s = M.stranger, T = x.T, cards = x.offers.filter(([y]) => y.ware === 'card'), rest = x.offers.filter(([y]) => y.ware !== 'card'), draw = l => l.map(([y, , h]) => y.ware === 'gear' ? o.brief(y, h) : h).join('');
    const head = T ? { title: TITLE[T.sort] || esc(T.name), who: TITLE[T.sort] ? esc(T.name) : '', line: o.said(v.S, T.keeper) || T.line, more: v.keeperLine(T.keeper) } : x.key === 'day' ? { title: esc(d.name), who: 'Today', line: d.line, more: d.does ? K.lines(d.does, { tips: true }) : '' } : x.key === 'lead' ? { title: esc(M.lead6.name), who: 'You hear of a place', line: '', more: '' } : { title: esc(s.name), who: x.offers.length > 1 ? 'You may choose one thing' : 'A stranger beside the market', line: s.line, more: '' };
    const fig = T ? T.keeper && T.keeper.pic && K.final('figure/' + T.keeper.pic) ? T.keeper.pic : T.who : x.key === 'stranger' ? o.face(s) : null, p = T && !(fig && K.final('figure/' + fig)) ? v.svcPic(T.sid, T.sort, v.S.g.kind) : null, pic = fig && K.scene('figure/' + fig) || (p ? K.scene(p.name, p.key) : '') || '';
    return `<div class="pl-open svc${pic ? ' pic' : ''}${cards.length ? ' st-k' + Math.min(2, cards.length) : ''}${rest.length ? '' : ' st-only'}"><div class="pl-main">${pic}<div class="pl-hd">${root.Signs.html(x.sign, 104)}<div><h3>${head.title}</h3>${head.who ? `<div class="pl-who">${head.who}</div>` : ''}${head.line ? `<p class="fl">${esc(head.line)}</p>` : ''}${head.more}</div></div>
      <div class="pl-of">${x.key === 'lead' ? `<p class="st-tell">${K.rich(M.lead6.say)}</p>` : ''}${cards.length ? `<div class="wcards">${draw(cards)}</div>` : ''}${rest.length ? `<div class="offers">${draw(rest)}</div>` : ''}</div><i class="pl-more"></i></div></div>`; }
  // ---- the whole. laid: the sheet of a service as run-view.js draws it, whose foot is kept (the way out, and what you got) ----
  function sheet(M, laid) { const off = R.offersOf(v.S), q = parse(laid), d = M.day, got = q.querySelector('.foot .bought'), leave = q.querySelector('.foot [data-do="next"]'); list = everybody(M, off);
    const want = ui.stand && ui.stand.at === spot() ? ui.stand.key : null; open = list.find(x => x.key === want) || list.find(x => x.can && !x.gone) || list[0]; if (!want) ui.stand = { at: spot(), key: open.key };   // who is open stays open when the last thing was bought
    const big = list.filter(x => !x.small), few = list.filter(x => x.small), facts = [M.line && esc(M.line), d && !list.some(x => x.key === 'day') ? `<b>${esc(d.name)}.</b> ${esc(d.line)}${d.does ? ' ' + d.does.split('\n').map(x => K.rich(x)).join(' · ') : ''}` : '', M.o6said && K.rich(M.o6said)].filter(Boolean), pic = K.final('place/' + v.S.g.kind);
    return v.sheet('shop place gstalls', `<div class="pl-two"><div class="pl-side">${pic ? `<div class="pl-soft town" aria-hidden="true"><div style="width:452px;height:301px">${K.pix('', 452, 301, 1, '', '', 'place/' + v.S.g.kind, 'stalls')}</div></div>` : ''}<div class="pl-name"><div class="t-label">${esc(v.S.g.name)}</div><h3>${esc(M.title)}</h3></div>
      <div class="pl-list">${big.map(row).join('')}${few.length ? `<div class="pl-hdl">Here today</div>${few.map(row).join('')}` : ''}<i class="pl-more"></i></div>${facts.length ? `<div class="pl-facts">${facts.map(t => `<p>${t}</p>`).join('')}</div>` : ''}${got ? `<div class="pl-got">${got.outerHTML}</div>` : ''}
      <div class="foot">${leave ? leave.outerHTML : ''}</div></div>${beside(open, M)}</div>`); }
  function act(key) { if (!v.S || !v.S.modal || !v.S.modal.stands) return; ui.stand = { at: spot(), key }; K.tip.hide(); v.render(); }
  // what does not fit is drawn closer: the list (many), the open one (near, then close)
  function fit(rv) { const s = rv.querySelector('.rv-sheet.gstalls'); if (!s) return; const over = q => { const e = s.querySelector(q); return e.scrollHeight - e.clientHeight > 1; }; if (over('.pl-list')) s.classList.add('many'); if (over('.pl-main')) s.classList.add('near'); if (over('.pl-main')) s.classList.add('close'); for (const e of s.querySelectorAll('.pl-list, .pl-main')) e.classList.toggle('more', e.scrollHeight - e.scrollTop - e.clientHeight > 14); }
  return { sheet, act, fit }; }
root.StandsView = { make };
})(typeof self !== 'undefined' ? self : this);
