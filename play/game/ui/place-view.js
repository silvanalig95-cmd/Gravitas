// Gravitas — a place you have entered: what there is on the left, and the one that is open beside it (design/place/: draft D, the player's choice).
//
//   a town, a village, a city   The list: every service with its large sign (ui/signs.js), always in the same order, so that a healer stands where a healer stood in the last
//                               town. Under it what is here today only: people, a stranger, the choice of the day, deeds. Of these the list tells no more than who or what it
//                               is: what they offer stands on the right, once they are opened.
//                               On the right, until something is opened: the town itself, its picture, its tidings, and what it knows.
//   a service                   Its sign and what it is, who keeps it with their picture on the right, and one row to each offer: what you get, the words, the price, the button.
//   the market, a meeting       The same: head, picture, rows.
//   a service on the road       The right half alone.
//
// These screens are laid over the finished sheet: run-view.js and the views over it (deeds, wanderers, ways, realms, deaths, living) write the sheet of a town as rectangles
// (.tshop) and that of a service as offers (.offer), and this file sets the same parts in the new places. So whatever one of them adds to a town finds its row by itself.
(function (root) {
'use strict';
const K = root.Kit, G = root.Signs, doc = root.document;
const ORDER = ['rest', 'healer', 'smith', 'trader', 'trainer', 'shrine'], TITLE = { rest: 'Rest', healer: 'Healer', smith: 'Smith', trader: 'Trader', trainer: 'Trainer', shrine: 'Shrine' };
const parse = html => { const t = doc.createElement('template'); t.innerHTML = html; return t.content; }, out = e => e ? e.outerHTML : '', all = (e, q) => e ? [...e.querySelectorAll(q)] : [];
const inner = e => e ? e.innerHTML : '', words = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
const SUB = ['shop', 'market', 'road', 'lead', 'hunt'];   // what can be open beside the list of a town

// env: { R, S (the state, asked anew), esc, ui, sheet, laid (the sheet of a modal, as the other views write it), act, placePlate, placePic, site (where you stand), portrait }
function make(env) { const { R, esc, ui } = env, S = () => env.S(), ic = (n, c) => K.icon(n, c);
  const sortOf = (T, sid) => { const s = env.site(), l = ((R.sight(S(), s.id) || {}).holds || {}).shops || [], x = (T && T.shops.find(y => y.id === sid && y.sort)) || l.find(y => y.id === sid); return (x && x.sort) || s.sub || ''; };
  const townOf = M => M.kind === 'town' ? M : SUB.includes(M.kind) && M.town && M.town.kind === 'town' ? M.town : null;
  const signOf = (k, size) => G.html(G.has(k) ? k : 'place', size);

  // ---- the things of a town, read from its rectangles ----
  function things(T, town) { const no = lacking(T); return all(town, '.tshops > .tshop').map(e => { const go = e.tagName === 'BUTTON' ? e.dataset.do : '', inside = e.querySelector('[data-do]'), doing = go || (inside && inside.dataset.do) || '', [k, a] = doing.split(':');
      const label = words(e.querySelector('.tbody .t-label')), name = words(e.querySelector('.tbody > b')), icons = all(e, '.thas > span:not(.twant):not(.wv-stay):not(.off) > .ic').map(out), isNew = !!e.querySelector('.tnew'), x = { e, go, key: go || 'see:' + doing, label, name, icons, isNew };
      if (k === 'shop') { const s = T.shops[+a] || {}; return Object.assign(x, { sort: s.sort, sign: s.sort, title: TITLE[s.sort] || name, who: s.keeper || TITLE[s.sort] ? name : '', at: ORDER.indexOf(s.sort) < 0 ? 6 : ORDER.indexOf(s.sort), dim: idle(s), no: no[+a] }); }
      if (k === 'market') return Object.assign(x, { sign: 'market', title: 'Market', who: 'Goods to carry', at: 7, no: no.market });
      if (k === 'board') return Object.assign(x, { sign: 'board', title: 'Errands', who: name, at: 8 });
      const sign = k === 'lead' ? 'lead' : k === 'meet' ? /like you/.test(label) ? 'wanderer' : 'stranger' : k === 'await' ? 'wanderer' : a === 'day' ? 'today' : a === 'stranger' ? 'stranger' : k === 'fine' ? 'board' : k === 'pardon' ? 'shrine' : 'deed';
      return Object.assign(x, { sign, title: name, who: label, small: true, icons: [], at: 20, no: shut(e) }); }).sort((p, q) => p.at - q.at); }
  // what a service has that is of no use to you now stands dimmed in the list: Health and Nerve that are full, Wounds and Burdens you do not have
  function idle(s) { const m = S().me, deck = m.deck.map(c => root.Fight.def(c)), burden = deck.some(d => d && d.type === 'burden'); return (s.has || []).map(k => k === 'heal' ? m.body >= m.max : k === 'nerve' ? m.nerve >= m.nerveMax : k === 'wound' ? !m.deck.some(c => c.id === 'wound') : k === 'burden' ? !burden : false); }
  // Where nothing behind a row can be had, the row says so, and why, before it is opened: { shop index or 'market': the reason, in three words }. A keeper is asked
  // in a copy of the run, so that asking deals nothing, meets nobody, and rolls no dice. Kept until something it hangs on changes.
  const POOR = 'You cannot pay', NONE = 'Nothing for you', free = o => !o.off || !!(o.way && !o.way.off); let lacks = { key: '', no: {} };
  function lacking(T) { const s = S(), here = Object.keys(s.map.shops || {}).filter(k => k.startsWith(T.site + ':')).map(k => s.map.shops[k]), key = JSON.stringify([s.me, s.map.day, s.map.run, T.site, here]); if (lacks.key === key) return lacks.no; const no = {};
    T.shops.forEach((x, i) => { try { const C = structuredClone(s), m = C.modal; C.modal = m.kind === 'town' ? m : m.town; if (!R.shop(C, i)) return; const l = R.offersOf(C); if (!l.length || l.some(free)) return; C.me.coin = 9999; no[i] = R.offersOf(C).some(free) ? POOR : NONE; } catch (e) { /* what cannot be asked is not marked */ } });
    const V = R.market && R.market(s, T.site); if (V && !V.rows.some(r => (r.buy != null && !r.offBuy) || (r.held && !r.offSell))) no.market = V.rows.some(r => r.buy != null && r.buy > s.me.coin) ? POOR : NONE; lacks = { key, no }; return no; }
  // the same for what stands in a rectangle of its own (the day's offer, a stranger, a deed): every button of it is shut
  function shut(e) { const b = all(e, 'button[data-do]'); if (e.tagName === 'BUTTON' || !b.length || b.some(x => !x.disabled)) return ''; if (e.classList.contains('taken')) return 'Taken'; const w = all(e, '.tbuy em').map(words).join(' '); return /\d+ coin/.test(w) ? POOR : NONE; }
  function row(x, on, native) { const go = native && x.go ? x.go : 'place:' + x.key;
    return `<button type="button" class="pl-row${x.no ? ' none' : ''}${x.small ? ' sm' : ''}${x.small && x.title.length > 24 ? ' long' : ''}${on ? ' on' : ''}" data-do="${esc(go)}">${signOf(x.sign, x.small ? 43 : 57)}<span class="t"><b>${esc(x.title)}</b>${x.who ? `<i>${esc(x.who)}</i>` : ''}</span>${x.isNew ? '<em class="tnew">New</em>' : ''}${x.no ? `<span class="nope">${x.no}</span>` : x.icons.length ? `<span class="cs">${x.icons.slice(0, 4).map((h, i) => x.dim && x.dim[i] ? `<span class="no">${h}</span>` : h).join('')}</span>` : ''}</button>`; }

  // ---- the right side ----
  const MORE = '<i class="pl-more"></i>', scrolls = '.pl-list, .pl-main, .pl-open.self';
  // A picture is flavour here: it never takes a column of its own. A person's stands whole in the corner at the top right, above the first offer, and
  // nothing lies over it or under it; the place's runs out behind its name. `of`: the painting's name, `W` its width on the screen; what is seen of it is cut by the box around it.
  const soft = (cls, of, key, W, H) => of ? `<div class="pl-soft ${cls}" aria-hidden="true"><div style="width:${W}px;height:${H}px">${K.pix('', W, H, 1, '', '', of, key)}</div></div>` : '';
  const face = html => { const c = html && parse(html).querySelector('[data-of]'), of = c && c.dataset.of; return !of || of === '-' ? '' : K.scene(of, c.dataset.look); };
  const head = (sign, title, who, lines) => `<div class="pl-hd">${signOf(sign, 104)}<div><h3>${title}</h3>${who ? `<div class="pl-who">${who}</div>` : ''}${lines || ''}</div></div>`;
  const panel = (cls, top, body, pic) => { const f = face(pic); return `<div class="pl-open ${cls}${f ? ' pic' : ''}"><div class="pl-main">${f}${top}<div class="pl-of">${body}</div>${MORE}</div></div>`; };
  // the town itself: what is told in it (its picture stands behind its name, at the head of the list)
  function self(sheet, T) { const rest = [...sheet.children].filter(e => !e.matches('.ehead, .favline, .tshops, .foot')), line = T.line && !/^An? .* with (\d+|no|one) services?\b/i.test(T.line) ? `<p class="fl">${esc(T.line)}</p>` : '';   // a line that only counts the services says what the list says
    return `<div class="pl-open self"><div class="pl-tell">${line}${rest.map(out).join('')}</div>${MORE}</div>`; }
  // a rectangle that is no service: a deed, the choice of the day, a stranger
  function seen(x, T) { const e = x.e, b = e.querySelector('.tbody'), line = words(e.querySelector('.tbody > i')), name = b && b.querySelector(':scope > b'), tip = name && name.dataset.tip, lab = b && b.querySelector('.t-label'); const box = e.cloneNode(true); const bb = box.querySelector('.tbody'); if (bb) bb.remove();
    const who = x.key === 'see:ktake:stranger' ? env.portrait(T.stranger, 216, 300) : ''; if (name) { name.removeAttribute('class'); name.className = tip ? 'term' : ''; }
    return panel('see', head(x.sign, name ? `<span${tip ? ` class="term" data-tip="${esc(tip)}"` : ''}>${name.innerHTML}</span>` : esc(x.name), lab ? `<span class="${lab.className}">${lab.innerHTML}</span>` : '', line ? `<p class="fl">${esc(line)}</p>` : ''), out(box), who); }
  function service(sheet, M, T) { const sort = sortOf(T, M.service), h = sheet.querySelector('.ehead'), kept = !!M.keeper, own = TITLE[sort] || esc(M.title), line = words(h.querySelector('.text')), k = h.querySelector('.kline'), ret = h.querySelector('.rv-ret');
    const between = [...sheet.children].filter(e => !e.matches('.ehead, .shopbody, .foot')).map(out).join(''), pic = env.portrait(M.keeper || { stand: M.who }, 216, 300) || (T ? '' : env.placePlate(env.placePic(env.site(), true), 216, 300));
    return panel('svc', head(sort, own, own === esc(M.title) ? '' : esc(M.title), (line ? `<p class="fl">${esc(line)}</p>` : '') + out(k) + (T ? '' : out(ret))), between + inner(sheet.querySelector('.shopbody')), pic); }
  function market(sheet) { const rest = [...sheet.children].filter(e => !e.matches('.ehead, .tshops, .foot')).map(out).join(''); return panel('goods', head('market', 'Market', '', `<p class="fl">${esc(words(sheet.querySelector('.ehead .text')))}</p>${rest}`), out(sheet.querySelector('.tshops')), ''); }
  function meeting(sheet, M) { const h = sheet.querySelector('.wv-head'), pic = sheet.querySelector('.k-scene'), t = h.querySelector('h3'), lab = h.querySelector('.t-label'); const rest = [...h.children].filter(e => !e.matches('.purse, h3, .t-label')).map(out).join(''), one = sheet.querySelector('.foot .wv-one');
    const hue = (sheet.className.match(/\bh-[a-z]+/) || [''])[0], sign = M.kind === 'lead' ? 'lead' : /like you/.test(words(lab)) ? 'wanderer' : 'stranger';
    return panel('meet ' + hue, head(sign, `<span class="${t.className}"${t.dataset.tip ? ` data-tip="${esc(t.dataset.tip)}"` : ''}>${t.innerHTML}</span>`, out(lab), rest), out(sheet.querySelector('.tshops')) + (one && words(one) ? `<p class="pl-one">${one.innerHTML}</p>` : ''), out(pic)); }

  // ---- the whole ----
  function lay(M, h) { if (!h || !S().map) return h; const T = townOf(M), lone = !T && M.kind === 'shop'; if (!T && !lone) return h; const sheet = parse(h).querySelector('.rv-sheet'); if (!sheet) return h;
    const got = out(sheet.querySelector('.foot .bought'));
    if (lone) { const back = sheet.querySelector('.foot [data-do="next"]'); return env.sheet('place lone', `<div class="pl-two">${service(sheet, M, null)}</div><div class="foot">${out(back)}${got}</div>`); }
    const town = M === T ? sheet : parse(env.laid(T)).querySelector('.rv-sheet'), l = things(T, town), at = ui.place && ui.place.at === T.site ? ui.place.key : null, x = M === T ? l.find(y => y.key === at) || null : null;
    const now = M === T ? x && x.key : M.kind === 'shop' ? 'shop:' + T.shops.findIndex(s => s.id === M.service) : M.kind === 'market' ? 'market' : M.kind === 'road' ? 'meet:' + M.who : M.kind === 'lead' ? 'lead:' + M.id : null;
    const main = l.filter(y => !y.small), few = l.filter(y => y.small), list = p => p.map(y => row(y, y.key === now, M === T)).join('');
    const eh = town.querySelector('.ehead'), size = words(eh.querySelector('.t-label')), facts = [out(eh.querySelector('.rv-ret')), out(eh.querySelector('.tday')), ...all(town, ':scope > .favline').map(out)].filter(Boolean).join('');
    const open = M === T ? x ? seen(x, T) : self(town, T) : M.kind === 'shop' ? service(sheet, M, T) : M.kind === 'market' ? market(sheet) : meeting(sheet, M);
    const pic = env.placePic(env.site(), true), tell = K.btn('Tidings', { quiet: true, attrs: now ? `data-do="${M === T ? 'place:home' : 'next'}"` : 'data-on="1" aria-pressed="true"' });
    return env.sheet(`place${main.length * 73 + (few.length ? 26 + few.length * 57 : 0) > 470 ? ' many' : ''}`, `<div class="pl-two"><div class="pl-side">${pic ? soft('town', pic.name, pic.key, 452, 301) : ''}<div class="pl-name"><div class="t-label">${esc(size)}</div><h3>${esc(T.title)}</h3></div>
      <div class="pl-list">${list(main) || (few.length ? '' : '<p class="nil">Nobody here offers anything.</p>')}${few.length ? `<div class="pl-hdl">Here today</div>${list(few)}` : ''}${MORE}</div>${got ? `<div class="pl-got">${got}</div>` : facts ? `<div class="pl-facts">${facts}</div>` : ''}
      <div class="foot">${K.btn('Leave ' + esc(T.title), { attrs: `data-do="${M === T ? 'next' : 'place:leave'}"` })}${tell}</div></div>${open}</div>`); }
  // ---- what is pressed ----
  function act(d) { const key = String(d).slice(6), s = S(); if (!s || !s.modal) return; const T = townOf(s.modal); if (!T) return; if (s.modal !== T) env.back(); if (!S().modal || S().modal.kind !== 'town') return env.act('settle');
    ui.place = null; if (key === 'home') return env.render(); if (key === 'leave') return env.act('next'); if (key.startsWith('see:')) { ui.place = { at: T.site, key }; return env.render(); } env.act(key); }
  // after a sheet is drawn: where it was scrolled to (as long as the same thing is open), and a word at the foot of whatever goes on below
  let was = null; const markOf = rv => { const e = rv.querySelector('.rv-sheet.place'); return e ? words(e.querySelector('h3')) + '|' + ((rv.querySelector('.pl-row.on') || {}).dataset || {}).do : null; };
  const more = rv => { for (const e of all(rv, scrolls)) e.classList.toggle('more', e.scrollHeight - e.scrollTop - e.clientHeight > 14); };
  const keep = rv => { was = { mark: markOf(rv), at: all(rv, scrolls).map(e => [e.className.split(' ')[0], e.scrollTop]) }; };
  const drawn = rv => { if (!rv.querySelector('.rv-sheet.place')) return; if (was && was.mark && was.mark.split('|')[0] === (markOf(rv) || '').split('|')[0]) for (const e of all(rv, scrolls)) { const w = was.at.find(x => x[0] === e.className.split(' ')[0]); if (w && (w[0] === 'pl-list' || was.mark === markOf(rv))) e.scrollTop = w[1]; } more(rv); };
  return { lay, act, keep, drawn, more }; }
root.PlaceView = { make };
})(typeof self !== 'undefined' ? self : this);
