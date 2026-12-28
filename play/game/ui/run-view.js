// Gravitas — the screens of a run: the title, the roads, a place and what happens in it, and the end.
// RunView.start(el, { data, art, store }) runs the whole game in el. Every rule is asked of Run and Fight; nothing is decided here.
// Load fight.js, run.js, the data, kit.js and fight-view.js first.
(function (root) {
'use strict';
const doc = root.document, K = root.Kit, esc = K.esc, ic = (k, c) => K.icon(k, c);
const DESIGN = { w: 1600, h: 900, minW: 1600, minH: 880 };   // the layout is 1600 wide; smaller windows scale it down whole
const ATTR = { might: ['Might', 'Every 2 points add 1 to each of your attacks.'], finesse: ['Finesse', 'Every 2 points add 1 to the Guard your cards give.'], wits: ['Wits', 'Every 2 points add 1 to the Hex your cards give, and to how much a Weakened enemy loses.'],
  will: ['Will', 'Every 2 points add 1 to your Nerve.'], presence: ['Presence', 'Every 2 points add 1 to what companions do and to the Fear you cause, and make room for one more follower.'] };
const NODE = { gate: ['fight', 'The gate'], fight: ['fight', 'A fight'], boss: ['skull', 'The way out'], door: ['doors', 'Three doors'], service: ['shop', 'A service'], unknown: [null, 'Unknown'], gone: ['tick', ''] };
const skulls = n => `<span class="skulls"${K.tip({ h: 'Danger', t: ['One skull: a fight a fresh character should win.', 'Three: one that kills.'][n > 2 ? 1 : 0] })}>${[0, 1, 2].map(i => ic('skull', i < n ? '' : 'off')).join('')}</span>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
// a price or a gain written in words gets its symbol: "4 coin", "3 Body", "1 Nerve"
const SYM = { coin: ['coin', 'k-coin'], body: ['body', 'k-body'], nerve: ['nerve', 'k-nerve'] };
const marked = html => html.replace(/(^|[\s(>])(\d+) (coin|Body|Nerve)\b/g, (m, a, n, w) => `${a}${ic(SYM[w.toLowerCase()][0], SYM[w.toLowerCase()][1])} <b class="num">${n}</b> ${w}`);

function start(el, opts) {
  const R = root.Run, X = root.Fight, D = opts.data, store = opts.store || { load: () => null, save() {}, clear() {} };
  let S = null, fight = null, ui = { sel: null, sheet: null, hero: Object.keys(D.heroes)[0], seen: null };
  const rv = doc.createElement('div'); rv.className = 'rv'; el.appendChild(rv);
  K.config({ art: opts.art, state: () => S });
  const danger = id => { const f = D.foes[id]; return f ? Math.max(1, Math.min(3, f.stage || 1)) : 0; };
  const fig = (id, mul, o) => K.figure(id, mul, o);
  const tipOf = (h, t, k) => K.tip({ h, t, k });

  // ------------------------------------------------------------------------------------------------ small pieces
  const gearTip = id => { const G = D.gear[id]; return G ? { h: G.name, k: `${K.RARITY[G.tier] || ''} · ${R.SLOTS[G.slot] || G.slot}`, t: [G.text, G.line && `_${G.line}_`].filter(Boolean), card: null } : null; };
  const cardsOf = G => [].concat(G.card || [], G.cards || []).filter(id => X.CARDS[id]);
  const thing = (kind, id) => { const G = (kind === 'gear' ? D.gear : kind === 'follower' ? D.followers : D.traits)[id]; if (!G) return esc(id); const c = cardsOf(G)[0];
    return `<span class="thing r${G.tier == null ? 'n' : G.tier}"${K.tip({ h: G.name, k: kind === 'gear' ? `${K.RARITY[G.tier] || ''} · ${R.SLOTS[G.slot] || ''}` : kind === 'follower' ? 'Follower' : 'Trait', t: [G.text, G.line].filter(Boolean) })}>${esc(G.name)}</span>${c ? ` ${K.mini({ id: c })}` : ''}`; };
  const outLine = o => { const n = o.n, sg = v => K.signed(v);
    switch (o.k) {
      case 'coin': return n ? `${ic('coin', 'k-coin')} <b>${sg(n)}</b> coin` : '';
      case 'body': return n ? `${ic('body', 'k-body')} <b>${sg(n)}</b> Body` : '';
      case 'max': return `${ic('max', 'k-body')} Greatest Body <b>${sg(n)}</b>`;
      case 'nerve': return n ? `${ic('nerve', 'k-nerve')} <b>${sg(n)}</b> Nerve` : '';
      case 'nerveMax': return `${ic('nerve', 'k-nerve')} Greatest Nerve <b>${sg(n)}</b>`;
      case 'attr': return `<b>${esc((ATTR[o.id] || [o.id])[0])} ${sg(n)}</b>`;
      case 'card': return `${ic('card')} Into your deck: ${K.mini({ id: o.id, up: o.up })}`;
      case 'burden': return `${ic('burden', 'k-wound')} A burden${n > 1 ? ` ×${n}` : ''}: ${K.mini({ id: o.id })}`;
      case 'mended': return `${ic('tick', 'k-good')} Lifted from you: ${K.mini({ id: o.id })}`;
      case 'lost': return `${ic('none')} Gone from your deck: ${K.mini({ id: o.id, up: o.up })}`;
      case 'left': return `${ic('none')} Left behind: ${K.mini({ id: o.id })}`;
      case 'upgraded': return `${ic('tick', 'k-good')} Made better: ${K.mini({ id: o.id, up: true })}`;
      case 'held': return `${ic('tick', 'k-good')} Now Held: ${K.mini({ id: o.id })}`;
      case 'gear': return `${ic('armour', 'k-armour')} You carry ${thing('gear', o.id)}`;
      case 'dropped': return `${ic('none')} Put down: ${thing('gear', o.id)}`;
      case 'follower': return `${ic('companion')} With you now: ${thing('follower', o.id)}`;
      case 'trait': return `${ic('law')} You are now ${thing('trait', o.id)}`;
      case 'untrait': return `${ic('none')} No longer ${thing('trait', o.id)}`;
      case 'school': return `${ic('law', 'k-coin')} A school opens to you: <b>${esc((D.schools[o.id] || { name: o.id }).name)}</b>`;
      default: return o.say ? `<i>${esc(o.say)}</i>` : ''; } };
  const outList = out => { const l = (out || []).map(outLine).filter(Boolean); return l.length ? `<ul class="out">${l.map(x => `<li>${x}</li>`).join('')}</ul>` : ''; };
  const banner = (kind, mul) => { const src = opts.art('place', kind); return src ? K.pix(src, 364, 150, mul || 1, 'ban') : `<div class="ban none"></div>`; };

  // ------------------------------------------------------------------------------------------------ the side panel: who you are
  function side() { const m = S.me, b = R.burdens(S).length, g = Object.keys(R.SLOTS).filter(s => m.gear[s]);
    const row = (a, b, o) => `<div class="row"${o && o.do ? ` data-do="${o.do}" role="button"` : ''}><span>${a}</span>${b}</div>`;
    return `<aside class="rv-side">${fig(m.fig, 1.5)}<div class="t-name who">${esc(m.name)}</div>${K.bar(Math.max(0, m.body), m.max, { me: 1 })}<div class="barnum">${K.val('body', `${Math.max(0, m.body)} / ${m.max}`)}</div><div class="scroll">
      <h3>You carry</h3>${row(`${ic('coin', 'k-coin')} Coin`, `<b>${m.coin}</b>`)}${row(`${ic('nerve', 'k-nerve')} <span class="term"${K.tip('nerve')}>Nerve</span>`, K.pips(m.nerve, m.nerveMax))}
      ${row(`${ic('card')} Fight deck`, `<b class="link">${plural(m.deck.length, 'card')}</b>`, { do: 'deck' })}${b ? row(`${ic('burden', 'k-wound')} Burdens`, `<b>${b}</b>`) : ''}
      <h3>You are</h3><div class="attrs">${Object.keys(ATTR).map(a => `<span class="attr"${tipOf(ATTR[a][0], ATTR[a][1], 'Attribute')}><i>${ATTR[a][0].slice(0, 3)}</i><b>${m.attr[a] || 0}</b></span>`).join('')}</div>
      ${m.traits.length ? `<div class="things">${m.traits.map(t => `<div>${thing('trait', t)}</div>`).join('')}</div>` : ''}
      <h3>Your schools</h3><div class="things">${m.schools.map(s => `<div><span class="thing"${tipOf((D.schools[s] || {}).name || s, [(D.schools[s] || {}).line, (D.schools[s] || {}).plays], 'School')}>${esc((D.schools[s] || { name: s }).name)}</span></div>`).join('')}</div>
      ${g.length ? `<h3>Gear</h3><div class="things">${g.map(s => `<div><em>${esc(R.SLOTS[s])}</em> ${thing('gear', m.gear[s])}</div>`).join('')}</div>` : ''}
      ${m.followers.length ? `<h3>With you</h3><div class="things">${m.followers.map(f => `<div>${thing('follower', f)}</div>`).join('')}</div>` : ''}</div>
      <div class="foot"><span class="t-label">${S.depth ? plural(S.depth, 'place') + ' behind you' : 'The first road'}</span>${K.btn('Menu', { quiet: true, attrs: 'data-do="menu"' })}</div></aside>`; }

  // ------------------------------------------------------------------------------------------------ the title: who takes the road
  function title() { const saved = store.load(), H = D.heroes[ui.hero];
    const school = s => { const C = D.schools[s] || { name: s }; return `<div class="sch"><b>${esc(C.name)}</b><span>${esc(C.line || '')}</span></div>`; };
    return `<div class="rv-title"><header><h1>GRAVITAS</h1><span class="sub">A road with no end, and three ways to walk it</span></header>
      <div class="heroes">${Object.entries(D.heroes).map(([id, h]) => `<button type="button" class="hero${id === ui.hero ? ' on' : ''}" data-do="hero:${id}">${fig(h.fig, 1.5)}<span class="t-name">${esc(h.name)}</span><span class="fl">${esc(h.line || '')}</span>
        <span class="vals">${K.val('body', h.body)}${K.val('coin', h.coin)}</span></button>`).join('')}</div>
      <div class="about"><div><div class="t-label">Attributes</div><div class="attrs">${Object.keys(ATTR).map(a => `<span class="attr"${tipOf(ATTR[a][0], ATTR[a][1], 'Attribute')}><i>${ATTR[a][0].slice(0, 3)}</i><b>${H.attr[a] || 0}</b></span>`).join('')}</div>
          <div class="t-label" style="margin-top:18px">Begins with</div><div class="minis">${Object.entries(H.deck.concat(startCards(H)).reduce((a, id) => (a[id] = (a[id] || 0) + 1, a), {})).map(([id, n]) => K.mini({ id }, null, { n })).join('')}</div></div>
        <div><div class="t-label">Two schools are open to this character</div>${H.schools.map(school).join('')}</div>
        <div><div class="t-label">What is hard</div><p class="hard">${esc(H.hard || '')}</p></div></div>
      <div class="go">${saved && !saved.over ? K.btn(`Go on: ${esc(saved.me.name)}, ${plural(saved.depth, 'place')} in`, { attrs: 'data-do="resume"' }) : ''}${K.btn(`Take the road as ${esc(H.name)}`, { quiet: !!(saved && !saved.over), attrs: 'data-do="begin"' })}</div>
      <p class="small">An early build. Pictures are placeholders. The game saves itself after every step.</p></div>`; }
  const startCards = H => [].concat((H.gear || []).flatMap(g => cardsOf(D.gear[g] || {})), (H.traits || []).flatMap(t => cardsOf(D.traits[t] || {})), (H.followers || []).flatMap(f => cardsOf(D.followers[f] || {})));

  // ------------------------------------------------------------------------------------------------ three roads
  function roads() { const been = S.been.map(k => (D.places[k] || {}).name || k);
    return `<div class="rv-roads"><div class="t-label">${S.depth ? plural(S.depth, 'place') + ' behind you' : 'The start of the road'}</div><h2 class="big">Three roads lead on</h2><p class="fl">Each takes you to its place, and each place has a law of its own.</p>
      <div class="ways">${S.roads.map((r, i) => { const P = D.places[r.kind], f = D.foes[r.gate] || {};
        return `<div class="way">${banner(r.kind)}<div class="t-label kind">${esc(P.name)} ${skulls(P.danger || 1)}</div><h3>${esc(r.name)}</h3><p class="fl">${esc(P.line || '')}</p>
          <div class="sec"><div class="t-label">At the gate</div><div class="gate">${fig(f.fig, .75)}<div><div class="t-name">${esc(f.name || 'Nobody')}</div><p>${esc(f.line || '')}</p>${skulls(danger(r.gate))}</div></div></div>
          <div class="sec law"><div class="t-label">The law of the place</div><div class="lawname">${esc(P.lawName || '')}</div><p>${K.rich(P.law || '')}</p></div>
          ${K.btn('Take this road', { quiet: true, attrs: `data-do="road:${i}"` })}</div>`; }).join('')}</div>
      <div class="trail"><span class="t-label">The road so far</span>${been.length ? been.slice(-6).map(n => `<span>${esc(n)}</span>`).join('') : '<span>Nothing yet. That changes.</span>'}</div>
      ${S.note && S.note.length ? `<div class="notes">${outList(S.note)}</div>` : ''}</div>`; }

  // ------------------------------------------------------------------------------------------------ a place: its map
  const nodeKind = n => n.type === 'go' ? n.step : n.type;
  const nodeName = (pl, P, ci, ni, n) => n.type === 'gate' ? P.gateAt || 'The Gate' : n.type === 'boss' ? P.wayoutAt || 'The Way Out' : n.type === 'fight' ? ((P.fightsAt || [])[(ci + ni) % Math.max(1, (P.fightsAt || []).length)] || 'A Fight') : n.name || '';
  function placeScreen() { const pl = S.place, P = D.places[pl.kind], L = R.law(S), n = pl.cols.length, open = !S.modal && !pl.busy && pl.at < n;
    const W = 1196, Hh = 350, cx = i => n === 1 ? W / 2 : 92 + i * (W - 184) / (n - 1), cy = (k, j) => k === 1 ? 180 : k === 2 ? [116, 250][j] : [82, 182, 282][j];
    const pos = (i, j) => [cx(i), cy(pl.cols[i].nodes.length, j)], took = i => pl.cols[i].nodes.findIndex(x => x.done);
    let lines = '';
    for (let i = 0; i + 1 < n; i++) pl.cols[i].nodes.forEach((a, j) => pl.cols[i + 1].nodes.forEach((b, k) => { const [x1, y1] = pos(i, j), [x2, y2] = pos(i + 1, k), walked = a.done && (b.done || (i + 1 === pl.at && pl.pos === k && pl.busy)), ahead = a.done && i + 1 === pl.at;
      if (i < pl.at && !a.done) return; lines += `<path d="M${x1} ${y1}L${x2} ${y2}" class="${walked ? 'walked' : ahead ? 'ahead' : ''}"/>`; }));
    if (ui.sel == null || !open || !pl.cols[pl.at].nodes[ui.sel]) ui.sel = open ? 0 : null;
    const nodes = pl.cols.map((c, i) => c.nodes.map((x, j) => { const [px, py] = pos(i, j), kind = nodeKind(x), can = open && i === pl.at, sel = can && ui.sel === j, gone = i < pl.at && !x.done, f = x.foe && D.foes[x.foe];
      return `<button type="button" class="nd k-${kind}${x.done ? ' done' : ''}${can ? ' can' : ''}${sel ? ' sel' : ''}${gone ? ' gone' : ''}${x.type === 'boss' ? ' out' : ''}" style="left:${px}px;top:${py}px"${can ? ` data-do="sel:${j}"` : ' disabled'}>${x.done ? ic('tick') : NODE[kind][0] ? ic(NODE[kind][0]) : '?'}</button>
        <div class="ndl${can || x.done ? ' on' : ''}${gone ? ' gone' : ''}" style="left:${px}px;top:${py + (x.type === 'boss' ? 48 : 40)}px">${esc(nodeName(pl, P, i, j, x))}${f && !x.done ? `<br>${skulls(danger(x.foe))}` : ''}</div>`; }).join('')).join('');
    const heads = pl.cols.map((c, i) => `<div class="colh${i === pl.at ? ' on' : ''}" style="left:${cx(i)}px">${i + 1} · ${c.type === 'gate' ? 'Arrive' : c.type === 'go' ? 'A place to go' : c.type === 'fight' ? 'A fight' : c.type === 'wayout' ? 'The way out' : 'Last call'}</div>`).join('');
    return `<div class="rv-place"><div class="phead">${banner(pl.kind, 2)}<div class="ptext"><div class="t-label">${esc(P.name)} · a stay of ${n} steps ${skulls(P.danger || 1)}</div><h2 class="big">${esc(pl.name)}</h2><p class="fl">${esc(P.line || '')}</p>
        <div class="law"><div class="t-label">The law of the place · ${esc(P.lawName || '')}</div><p>${K.rich(P.law || '')}</p>${lawState(pl, L)}</div></div></div>
      <div class="pmap"><svg viewBox="0 0 ${W} ${Hh}">${lines}</svg>${heads}${nodes}</div>
      ${open ? detail(pl, P, L) : `<div class="detail idle"><p class="fl">${S.modal ? '' : 'The road goes on.'}</p></div>`}</div>`; }
  // what the law has counted so far, where a law counts
  function lawState(pl, L) { const v = pl.vars || {}, bits = [];
    if (L.buyOff) bits.push(v.bought ? 'The peace has been bought once. It is not for sale twice.' : `A fight can be bought off for ${ic('coin', 'k-coin')} <b>${L.buyOff(S) || '?'}</b>.`);
    if (v.wake != null) bits.push(`Wake: <b>${v.wake}</b>`); if (v.level) bits.push(`Level below: <b>${v.level}</b>`); if (v.stations) bits.push(`Stations passed: <b>${v.stations}</b>`); if (v.met) bits.push(`Meetings: <b>${v.met}</b>`);
    return bits.length ? `<p class="state">${bits.join(' · ')}</p>` : ''; }
  function detail(pl, P, L) { const j = ui.sel, x = pl.cols[pl.at].nodes[j], kind = nodeKind(x), name = nodeName(pl, P, pl.at, j, x);
    if (x.foe) { const f = D.foes[x.foe] || {}, T = x.term && D.terms.find(t => t.id === x.term), price = L.buyOff && x.type !== 'gate' && !(pl.vars || {}).bought ? L.buyOff(S) : 0, known = (S.met || {})[x.foe];
      return `<div class="detail">${fig(f.fig, .75)}<div class="dmain"><div class="t-label">${x.type === 'gate' ? 'At the gate' : x.type === 'boss' ? 'At the way out' : 'A fight on the way'} · ${esc(name)}</div>
          <h4>${esc(f.name || 'Nobody')} ${skulls(danger(x.foe))}</h4><p class="fl">${esc(f.line || '')}${known && f.habit ? ` <span class="habit">${esc(f.habit)}</span>` : ''}</p></div>
        <div class="dside">${T ? `<div class="t-label">A harder fight, for more</div><p><b>${esc(T.name)}.</b> ${K.rich(T.rule || T.line || '')}</p>` : x.type === 'boss' && (P.wayoutLine || P.twist) ? `<div class="t-label">The way out</div><p>${K.rich(P.wayoutLine || P.twist)}</p>` : x.type === 'gate' && P.gateLine ? `<div class="t-label">The gate</div><p>${esc(P.gateLine)}</p>` : ''}</div>
        <div class="dbtn">${K.btn('Fight', { attrs: `data-do="enter:${j}"` })}${price ? K.btn(`Buy it off · ${price}`, { quiet: true, off: S.me.coin < price, attrs: `data-do="buyoff:${j}"` }) : ''}</div></div>`; }
    const what = kind === 'door' ? 'Three doors · you take one, and the others close' : kind === 'service' ? 'A service · take what you can pay for' : 'Unknown · whatever is there';
    return `<div class="detail">${x.who ? fig(x.who, .75) : `<span class="nd sel k-${kind} still">${NODE[kind][0] ? ic(NODE[kind][0]) : '?'}</span>`}<div class="dmain"><div class="t-label">${what}</div><h4>${esc(name)}</h4><p class="fl">${esc(kind === 'service' && D.services[x.service] ? D.services[x.service].line || '' : '')}</p></div>
      <div class="dside"><div class="t-label">It may hold</div><p>${esc(x.holds || 'Nobody can say.')}</p></div><div class="dbtn">${K.btn('Go there', { attrs: `data-do="enter:${j}"` })}</div></div>`; }

  // ------------------------------------------------------------------------------------------------ what happens: the sheets over the place
  const whoFig = id => id && opts.art('figure', id) ? fig(id, 1) : '';
  const need = o => R.lack(S, o);
  function modal() { const M = S.modal; if (!M) return '';
    if (M.kind === 'doors') { const ev = M.ids.map(id => D.events.find(e => e.id === id));
      return sheet('doors', `<div class="t-label">${esc(M.title)} · three doors, and you take one</div><div class="doors">${ev.map((e, j) => `<div class="door"><div class="top">${e.who ? fig(e.who, .75) : '<span class="unk">?</span>'}<div><h4>${esc(e.name)}</h4><p class="fl">${esc(e.line || '')}</p></div></div>
        <div class="hold"><div class="t-label">${M.reveal ? 'Behind it' : 'It may hold'}</div><p>${esc(M.reveal ? e.behind || e.hint || '' : e.hint || 'Nobody can say.')}</p></div>${K.btn('Go in', { quiet: true, attrs: `data-do="door:${j}"` })}</div>`).join('')}</div>`); }
    if (M.kind === 'event') return sheet('event', `<div class="ehead">${whoFig(M.who)}<div><div class="t-label">${esc(M.from || (M.parting ? 'Before you leave' : 'On the way'))}</div><h3>${esc(M.title)}</h3><p class="text">${K.rich(M.text || '')}</p></div></div>
      <div class="opts">${M.options.map((o, j) => { const no = o.off || need(o); return `<button type="button" class="opt${o.foul ? ' foul' : ''}" data-do="choose:${j}"${no ? ' disabled' : ''}><b>${esc(o.label)}</b>${o.hint ? `<span>${marked(K.rich(o.hint, { tips: false }))}</span>` : ''}${no ? `<em>${esc(no === true ? 'Not for you.' : no)}</em>` : ''}</button>`; }).join('')}</div>`);
    if (M.kind === 'result') return sheet('result', `<div class="ehead">${whoFig(M.who)}<div><div class="t-label">${M.how ? ({ slain: 'Slain', broke: 'Broken', yield: 'You yielded', left: 'It withdrew' }[M.how] || '') : 'What came of it'}</div><h3>${esc(M.title)}</h3><p class="text">${K.rich(M.text || '')}</p>${outList(M.out)}</div></div>
      <div class="foot">${K.btn('Go on', { attrs: 'data-do="next"' })}</div>`);
    if (M.kind === 'cards') return sheet('cards', `<div class="t-label">${M.price ? `For ${M.price} coin` : 'Take one into your deck, or none'}</div><h3>${esc(M.title)}</h3>
      <div class="pick">${M.cards.map((c, j) => `<button type="button" class="cardpick${c.trophy ? ' trophy' : ''}" data-do="card:${j}">${K.card(c, S)}${c.trophy ? '<span class="t-label">A trophy: its own card, turned to your hand</span>' : ''}</button>`).join('')}</div>
      <div class="foot">${K.btn('Take none', { quiet: true, attrs: 'data-do="card:none"' })}</div>`);
    if (M.kind === 'gear') return sheet('gearpick', `<div class="t-label">${M.left > 1 ? `Take up to ${M.left}` : 'Take one, or leave them'}</div><h3>${esc(M.title)}</h3>
      <div class="gears">${M.ids.map((id, j) => gearCard(id, `<span class="btnrow">${K.btn('Take it', { quiet: true, attrs: `data-do="gear:${j}"` })}</span>`)).join('')}</div><div class="foot">${K.btn('Leave them', { quiet: true, attrs: 'data-do="gear:none"' })}</div>`);
    if (M.kind === 'deck') { const why = { upgrade: ['Make one card better', 'It keeps its name and gains a plus.'], remove: ['Take one card out of your deck', 'For good.'], hold: ['Make one card Held', 'It stays in your hand until you play it.'], fare: ['The fare', 'The ferryman takes a card, for good.'], leave: ['Leave one card behind', 'For good.'] }[M.why] || ['Choose a card', ''];
      const list = S.me.deck.map((c, i) => [c, i]).filter(([c]) => R.eligible(S, c));
      return sheet('deckpick', `<div class="t-label">${esc(why[1])}</div><h3>${esc(M.title || why[0])}</h3><div class="grid">${list.map(([c, i]) => `<button type="button" class="cardpick" data-do="pick:${i}">${K.card(M.why === 'upgrade' ? { id: c.id, up: true } : c, S)}</button>`).join('')}</div>
        <div class="foot">${M.must ? '' : K.btn('None of them', { quiet: true, attrs: 'data-do="pick:none"' })}</div>`); }
    if (M.kind === 'shop') { const off = R.offersOf(S);
      return sheet('shop', `<div class="ehead">${whoFig(M.who)}<div><div class="t-label">A service</div><h3>${esc(M.title)}</h3><p class="text">${esc(M.line || '')}</p></div><div class="purse">${K.val('coin', S.me.coin)}${K.val('body', `${S.me.body} / ${S.me.max}`)}</div></div>
        <div class="shopbody"><div class="offers">${off.map((o, j) => o.ware === 'card' ? '' : offer(o, j)).join('')}</div>${off.some(o => o.ware === 'card') ? `<div class="wcards">${off.map((o, j) => o.ware === 'card' ? offer(o, j) : '').join('')}</div>` : ''}</div>
        ${S.note && S.note.length ? outList(S.note) : ''}<div class="foot">${K.btn('Leave', { attrs: 'data-do="next"' })}</div>`); }
    return ''; }
  const sheet = (cls, body) => `<div class="rv-veil"><div class="rv-sheet ${cls}">${body}</div></div>`;
  function gearCard(id, foot) { const G = D.gear[id], old = S.me.gear[G.slot], c = cardsOf(G)[0], src = G.art && opts.art('item', G.art, G.tier);
    return `<div class="gear r${G.tier}">${src ? K.pix(src, 96, 96, 1) : '<span class="noitem"></span>'}<div class="gbody"><div class="t-label">${esc(K.RARITY[G.tier] || '')} · ${esc(R.SLOTS[G.slot] || G.slot)}</div><h4>${esc(G.name)}</h4><p>${K.rich(G.text || '')}</p>${G.line ? `<p class="fl">${esc(G.line)}</p>` : ''}
      ${c ? `<div class="brings">${K.mini({ id: c })}</div>` : ''}${old && old !== id ? `<p class="swap">In place of ${thing('gear', old)}</p>` : ''}</div>${foot || ''}</div>`; }
  function offer(o, j) { const price = o.fare ? esc(o.fare) : o.price ? `${ic('coin', 'k-coin')} <b>${o.price}</b>` : 'No coin';
    let body; if (o.ware === 'card') return `<div class="wcard${o.off ? ' off' : ''}">${K.card({ id: o.id, up: o.up }, S)}<div class="buy"><span class="price">${price}</span>${K.btn('Buy', { quiet: true, off: !!o.off, attrs: `data-do="buy:${j}"` })}${o.off ? `<em>${esc(o.off)}</em>` : ''}</div></div>`; else if (o.ware === 'gear') return `<div class="offer ware${o.off ? ' off' : ''}">${gearCard(o.id, '')}<div class="buy"><span class="price">${price}</span>${K.btn('Buy', { quiet: true, off: !!o.off, attrs: `data-do="buy:${j}"` })}${o.off ? `<em>${esc(o.off)}</em>` : ''}</div></div>`;
    else body = `<div class="svc"><h4>${esc(o.label || 'An offer')}</h4><p>${marked(K.rich(o.text || ''))}</p></div>`;
    return `<div class="offer${o.ware ? ' ware' : ''}${o.off ? ' off' : ''}">${body}<div class="buy"><span class="price">${price}</span>${K.btn(o.ware ? 'Buy' : 'Take it', { quiet: true, off: !!o.off, attrs: `data-do="buy:${j}"` })}${o.off ? `<em>${esc(o.off)}</em>` : ''}</div></div>`; }

  // ------------------------------------------------------------------------------------------------ the end of a run
  function over() { const O = S.over, st = O.stats || {};
    return `<div class="rv-over"><div class="t-label">The road ends here</div><h2 class="big">${esc(S.me.name)} is dead</h2><p class="fl">${esc(O.cause || '')}</p>
      <div class="tally">${[['Places passed', st.places], ['Fights', st.fights], ['Slain', st.slain], ['Broken', st.broke], ['Ways out forced', st.bosses], ['Coin earned', st.coin], ['Cards taken', st.cards]].map(([a, b]) => `<div><span>${a}</span><b>${b || 0}</b></div>`).join('')}<div class="score"><span>Reckoning</span><b>${O.score || 0}</b></div></div>
      <div class="go">${K.btn('Another takes the road', { attrs: 'data-do="title"' })}${K.btn('See the deck', { quiet: true, attrs: 'data-do="deck"' })}</div></div>`; }

  // ------------------------------------------------------------------------------------------------ the deck, laid out
  function deckSheet() { const order = { attack: 0, guard: 1, trick: 2, curse: 3, companion: 4, burden: 5 }, l = S.me.deck.slice().sort((a, b) => (order[X.def(a).type] - order[X.def(b).type]) || X.def(a).name.localeCompare(X.def(b).name));
    return K.sheet({ title: 'Your fight deck', sub: plural(l.length, 'card'), body: `<div class="kit-grid">${l.map(c => K.card(c, S)).join('')}</div>` }); }
  function faultSheet() { return K.sheet({ title: 'The fight would not open', sub: 'A fault in the game, not in your play', close: false, body: `<div class="menu wide"><p>Your run is saved, with this fight still to be fought. The fault, for the report: <b>${esc(ui.fault)}</b></p>${K.btn('Try again', { attrs: 'data-do="retry"' })}${K.btn('Give up this run', { quiet: true, attrs: 'data-do="abandon"' })}</div>` }); }
  function menuSheet() { return K.sheet({ title: 'Gravitas', sub: 'The game saves itself after every step', body: `<div class="menu">${K.btn('Back to the road', { attrs: 'data-close="1"' })}${K.btn('Give up this run', { quiet: true, attrs: 'data-do="abandon"' })}</div>` }); }

  // ------------------------------------------------------------------------------------------------ drawing and doing
  function render() { if (fight) return; const f = K.fit(el, DESIGN); rv.style.width = f.w + 'px'; rv.style.height = f.h + 'px'; rv.style.transform = `scale(${f.z})`;
    const main = !S ? title() : S.over ? over() : S.phase === 'roads' ? roads() : S.phase === 'place' ? placeScreen() + modal() : '';
    rv.className = 'rv' + (!S ? ' bare' : ''); rv.innerHTML = `<div class="rv-main">${main}</div>${S ? side() : ''}${ui.fault ? faultSheet() : ui.sheet === 'deck' && S ? deckSheet() : ui.sheet === 'menu' ? menuSheet() : ''}`; K.paint(rv); }
  function settle() { if (S) { if (S.over) store.clear(); else store.save(S); } if (S && S.fight && !S.fight.done) return openFight(); if (S && S.fight && S.fight.done) { R.fightOver(S); return settle(); } render(); }
  function openFight() { const pl = S.place, P = pl && D.places[pl.kind], T = S.ctx && S.ctx.term && D.terms.find(t => t.id === S.ctx.term); K.tip.hide(); rv.style.display = 'none';
    // a fault in the fight screen must never leave the player before a blank page: say so, keep the run, offer another try
    try { mountFight(pl, P, T); } catch (e) { fight = null; [...el.children].forEach(c => { if (c !== rv) c.remove(); }); rv.style.display = ''; K.config({ art: opts.art, state: () => S }); ui.fault = String(e && e.message || e); if (root.console) root.console.error(e); render(); } }
  function mountFight(pl, P, T) {
    fight = root.FightView.mount(el, S, { art: opts.art, fast: !!opts.fast, you: { name: S.me.name, fig: S.me.fig }, place: pl ? { name: pl.name, src: opts.art('place', pl.kind) } : null,
      terms: T ? { name: T.name, rule: T.rule || T.line } : P && P.lawName ? { name: P.lawName, rule: P.law } : null, onEnd: closeFight }); }
  function closeFight() { const v = fight; fight = null; if (v) v.destroy(); rv.style.display = ''; K.config({ art: opts.art, state: () => S }); if (S && S.fight && S.fight.done) R.fightOver(S); settle(); }
  function act(d) { const [k, a] = d.split(':'), i = a === 'none' ? null : +a; K.tip.hide();
    switch (k) {
      case 'hero': ui.hero = a; return render();
      case 'begin': S = R.newRun(Math.floor(Math.random() * 2147483647), ui.hero); ui.sel = null; return settle();
      case 'resume': S = store.load(); return settle();
      case 'title': S = null; ui.sheet = null; return render();
      case 'retry': ui.fault = null; return settle();
      case 'abandon': store.clear(); S = null; ui.sheet = null; ui.fault = null; return render();
      case 'deck': case 'menu': ui.sheet = k; return render();
      case 'road': R.takeRoad(S, i); ui.sel = null; break;
      case 'sel': if (ui.sel === i) { R.enter(S, i); ui.sel = null; break; } ui.sel = i; return render();
      case 'enter': R.enter(S, i); ui.sel = null; break;
      case 'buyoff': R.buyOff(S, i); break;
      case 'door': R.door(S, i); break;
      case 'choose': R.choose(S, i); break;
      case 'next': R.next(S); break;
      case 'card': R.takeCard(S, i); break;
      case 'gear': R.takeGear(S, i); break;
      case 'pick': R.pickCard(S, i); break;
      case 'buy': R.buy(S, i); break;
      default: return; }
    settle(); }
  rv.addEventListener('click', e => { const c = e.target.closest('[data-close]'); if (c && (c.dataset.close !== 'veil' || e.target === c)) { if (ui.fault) return; ui.sheet = null; return render(); } const d = e.target.closest('[data-do]'); if (d && !d.disabled) act(d.dataset.do); });
  doc.addEventListener('keydown', e => { if (fight || !rv.isConnected) return; if (e.key === 'Escape' && ui.sheet && !ui.fault) { ui.sheet = null; render(); } });
  let sizing = 0; root.addEventListener('resize', () => { clearTimeout(sizing); sizing = setTimeout(() => { if (!fight) render(); }, 90); });
  render();
  return { get state() { return S; }, set state(s) { S = s; settle(); }, get fight() { return fight; }, render, act, closeFight };
}

root.RunView = { start };
})(typeof self !== 'undefined' ? self : this);
