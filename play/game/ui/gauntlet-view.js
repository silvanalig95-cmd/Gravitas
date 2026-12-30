// Gravitas — the screens of the Gauntlet (gauntlet.js, design/gauntlet/GAUNTLET.md): the choice of mode, the strip of the stretch, the sheets that begin a stretch
// and announce a fight, the end of such a run, and the slot its save lies in. Everything else is drawn by run-view.js as it is.
// Of its own too: two ways on, two lords, the raised stake, and the two further ways of laying out cards after a fight (three sets, three piles: draft.js).
// run-view.js hands its own functions over once, before it draws for the first time (GauntletView.lay), and gets them back with this mode laid over them. Each of them
// does what it did where the run at hand is a Journey (a run without S.g). index.html adds the slot: saves.gauntlet = GauntletView.slot(key, ...).
(function (root) {
'use strict';
const SIGN = { fight: 'fight', elite: 'elite', lord: 'lord', market: 'trader', doors: 'door', event: 'event', camp: 'camp', job: 'job', road: 'unknown', hunt: 'lord', rest: 'camp', ways: 'fight' };   // a keeper by the road has the sign of his trade

// a slot of its own for the save, beside the one of the Journey
function slot(key, version, fits) { const read = () => { try { const s = JSON.parse(localStorage.getItem(key) || 'null'); return s && s.v === version && s.g && !s.over && fits(s) ? s : null; } catch (e) { return null; } };
  return { load: read, save(S) { try { localStorage.setItem(key, JSON.stringify(S)); } catch (e) { /* no storage here */ } }, clear() { try { localStorage.removeItem(key); } catch (e) { /* nothing to clear */ } } }; }

// v: { S (get and set), ui, store, opts, el, rv, doc, fighting(), was: the functions of run-view.js, and its helpers }. Returns the functions that take their place.
function lay(v) { const G = root.Gauntlet, K = root.Kit, R = root.Run, { ui, store, was, D, esc, ic, plural, tile, outTiles, backdrop, sheet, choosing } = v, D_ = D, on = () => !!(v.S && v.S.g);
  if (!G) return was;
  const mine = store.gauntlet || { load: () => null, save() {}, clear() {} };
  { const save = store.save, clear = store.clear; store.save = S => { if (!S || !S.g) return save.call(store, S); if (K.look) K.look(S.seed); mine.save(S); }; store.clear = () => on() ? mine.clear() : clear.call(store); }
  const mode = () => ui.mode || 'journey', kept = () => mine.load(), begins = { journey: 'The Journey', gauntlet: 'The Gauntlet' };
  const LINE = { journey: 'You travel a map, and you choose where to walk.', gauntlet: 'Fight after fight, with no map. What lies between them comes to you.' };

  // ---- the first screen: which of the two, and to go on with either ----
  function front() { const S = store.load(), old = store.old ? store.old() : null, g = kept(), going = S && !S.over;
    const panel = (k, sign, go, start) => `<section class="gm">${K.kind(sign, 'big')}<h2>${begins[k]}</h2><p>${LINE[k]}</p><div class="gmgo">${go}${start}</div></section>`;
    return `<div class="rv-front gmodes"><h1>GRAVITAS</h1><p class="sub">Two ways to play</p><div class="gmrow">${panel('journey', 'start', going ? K.btn(`Go on: ${esc(S.me.name)}, day ${S.map.day}`, { attrs: 'data-do="resume"' }) : '', K.btn('Take the road', { quiet: !!going, attrs: 'data-do="roads"' }))}
      ${panel('gauntlet', 'fight', g ? K.btn(`Go on: ${esc(g.me.name)}, stretch ${g.g.n}`, { attrs: 'data-do="gresume"' }) : '', K.btn('Enter the Gauntlet', { quiet: !!g, attrs: 'data-do="gauntlet"' }))}</div>
      ${old ? '<p class="small old">The run you saved with an earlier version of the game cannot be continued.</p>' : ''}<p class="small">An early build. The game saves itself after every step.</p></div>`; }
  // the choice of a character is the same for both. At its head the mode, which can still be changed there
  function choice() { let h = was.choice(); const g = kept(), tab = k => `<button type="button" class="gtab${mode() === k ? ' on' : ''}" aria-pressed="${mode() === k}" data-do="mode:${k}"${K.tip({ h: begins[k], t: LINE[k] })}>${K.kind(k === 'journey' ? 'start' : 'fight')}${begins[k]}</button>`;
    h = h.replace('</header>', () => `<span class="gtabs">${tab('journey')}${tab('gauntlet')}</span></header>`);
    if (mode() === 'gauntlet') { h = h.replace(/<button[^>]*data-do="resume"[^>]*>.*?<\/button>/, ''); const go = '<div class="cfoot"><div class="go">', name = 'data-do="begin"'; if (g && h.includes(go) && h.includes(name) && !K.final('screen/title')) h = h.replace(go, () => go + K.btn(`Go on: ${esc(g.me.name)}, stretch ${g.g.n}`, { attrs: 'data-do="gresume"' })); h = h.replace('Take the road as', 'Enter the Gauntlet as'); }
    return h; }
  const startRow = () => mode() === 'gauntlet' ? '' : was.startRow();

  // how an enemy fights is told only once you have fought it in this run
  const knows = id => !!(v.S.met && v.S.met[id]) || (v.S.g.told || []).includes(id);   // or once somebody on the road has told you
  // ---- the strip of the stretch: one sign for each step, those behind you dimmed, the one you are at lit, the lord by name at the end ----
  function strip() { const T = G.strip(v.S), L = T.steps[T.steps.length - 1], sign = s => { const lines = [s.text, s.foe && D.foes[s.foe].line, s.lvl != null ? `The enemy has level ${s.lvl}.` : ''].filter(Boolean); return `<span class="gs s-${s.state}${s.k === 'lord' || s.k === 'hunt' ? ' lord' : ''}${s.k === 'rest' ? ' rest' : ''}${s.k === 'ways' ? ' ways' : ''}"${s.state === 'now' ? ' aria-current="step"' : ''}${K.tip({ h: s.title, k: s.title === s.what ? (s.state === 'done' ? 'Behind you' : null) : s.what + (s.state === 'done' ? ', behind you' : ''), t: s.state === 'done' ? undefined : lines })}>${K.kind(s.sort || SIGN[s.k])}${s.k === 'ways' ? K.kind('fight') : ''}</span>`; };
    return `<div class="gstrip"><div class="gwhere"><span class="t-label">Stretch ${T.n}${T.shape ? ` · <span class="term gshape"${K.tip({ h: T.shape.name, k: 'The kind of this stretch', t: T.shape.rule })}>${esc(T.shape.name)}</span>` : ''}</span><b>${esc(T.name)}</b></div><div class="gsteps">${T.steps.map(sign).join('<i></i>')}</div>
      <div class="glord"><span class="t-label">The lord</span><b class="term"${K.tip(L.foe ? { h: L.title, k: 'The lord of this stretch', t: [D.foes[L.foe].line, knows(L.foe) ? D.foes[L.foe].habit : null, `The enemy has level ${L.lvl}.`].filter(Boolean) } : { h: L.title, t: 'You choose which of the two you meet at the end of this stretch.' })}>${esc(L.title)}</b></div>
      ${T.jobs.length ? `<div class="gjobs"><span class="t-label">${T.jobs.length > 1 ? 'Your jobs' : 'Your job'}</span>${T.jobs.map(J => `<b class="term"${K.tip({ h: J.name, t: [J.asks, J.gives ? `If you keep it: ${J.gives}` : null].filter(Boolean) })}>${K.kind('job')}</b>`).join('')}</div>` : ''}
      <div class="glevel"><span class="t-label">Enemies</span><b class="term"${K.tip({ h: 'How strong enemies are', k: T.level.text, t: [T.level.rule] })}>Level <span class="kn">${T.level.n}</span></b></div></div>`; }

  // ---- the two sheets of the mode's own: a stretch begins, a fight is announced ----
  const pays = (p, lvl, lord) => { if (!p) return ''; const back = (tier, n, w) => { const lo = K.RARITY[tier[0]], hi = K.RARITY[tier[1]]; return lo === hi ? `${lo} ${w}` : `${lo} to ${hi} ${w}`; }, term = (t, spec) => `<span class="term"${K.tip(spec)}>${t}</span>`, out = [`${ic('coin', 'k-coin')} <b class="kn">${p.coin[0] + p.coin[1] * lvl}</b> coin`];
    if (p.cards && p.way) out.push(`${ic('card')} ${p.way === 'sets' ? term('1 of 3 sets of 2 cards', { h: 'Three sets', t: 'If you win, 3 sets lie before you, each of 2 cards that belong together. You may add 1 whole set to your deck.' }) : term('1 of 3 piles of cards', { h: 'Three piles', t: 'If you win, you look at 3 piles, one after another. You may take all of a pile. What you leave grows by 1 card, and lies there again the next time.' })}`);
    else if (p.cards && p.cards.take > 1) out.push(`${ic('card')} ${term(`${p.cards.take} of ${plural(p.cards.n, 'card')}`, { h: 'Cards on offer', t: `If you win, you are offered ${plural(p.cards.n, 'card')} (${back(p.cards.tier, p.cards.n, 'cards')}) and may add ${p.cards.take} of them to your deck.` })}`);
    else if (p.cards && p.cards.n) out.push(`${ic('card')} ${term(`1 of ${plural(p.cards.n, 'card')}`, { h: 'Cards on offer', t: `If you win, you are offered ${plural(p.cards.n, 'card')} (${back(p.cards.tier, p.cards.n, 'cards')}) and may add 1 of them to your deck.` })}`);
    if (p.gear && p.gear.n) out.push(`${ic('armour')} ${term(p.gear.take > 1 ? `${p.gear.take} of ${p.gear.n} pieces of gear` : p.gear.n > 1 ? `1 of ${p.gear.n} pieces of gear` : 'A piece of gear', { h: 'Gear on offer', t: `If you win, you are offered ${plural(p.gear.n, 'piece')} of gear (${back(p.gear.tier, p.gear.n, 'gear')}) and may take ${p.gear.take > 1 ? p.gear.take : 1} of them.` })}`);
    if (p.trophy > 0) out.push(`${ic('find')} ${term(p.trophy >= 1 ? 'A trophy' : 'Perhaps a trophy', { h: 'A trophy', t: 'If the enemy has shown its strongest card in the fight, 1 of the enemy’s own cards can be among the cards you are offered.' })}`);
    return out.map(x => `<span>${x}</span>`).join(''); };
  const habit = t => String(t || '').split(/(?<=\.)\s+(?=[A-Z*])/).slice(0, 3).map(s => `<p>${K.rich(s)}</p>`).join('');
  const wins = l => (l || []).map(([k, n]) => k === 'heal' ? `<span>${ic('body', 'k-body')} Heals you by <b class="kn">${n}</b></span>` : `<span>${ic('upgrade')} ${n && n.n > 1 ? `<b class="kn">${n.n}</b> of your cards are upgraded, by chance` : '1 of your cards is upgraded, by chance'}</span>`).join('');
  const go = (label, note) => `<div class="foot">${note || ''}${K.btn(`${label} <span class="key">Enter</span>`, { attrs: 'data-do="choose:0"' })}</div>`;
  const level = n => `<span class="t-label glv"${K.tip({ h: 'Enemy level', k: `Level ${n}`, t: ['With each level the enemy has more Health and deals more damage.', G.level(v.S).rule] })}>Level <b class="kn">${n}</b></span>`;
  const termBox = id => { const T = id && D.terms.find(t => t.id === id); return T ? `<div class="gterm"><span class="t-label">A condition: ${esc(T.name)}</span><p>${K.rich(T.rule || T.line)}</p></div>` : ''; };
  const jobBox = J => `<div class="gterm job"><span class="t-label">${K.kind('job')}Your job: ${esc(J.name)}</span><p>${K.rich(J.asks)}${J.gives ? ` <i>If you keep it: ${K.rich(J.gives)}</i>` : ''}</p></div>`;
  // the stake: the hardship and the prize side by side, and how many you have won in a row
  const stakeBox = X => `<div class="gstake"><div class="gsh"><span class="t-label">Raise the stake</span><span class="mpips"${K.tip({ h: 'In a row', t: ['With each raised stake you win in a row, the next prize is better, up to the fourth.', 'If you fight without raising it, or lose, the row begins anew.'] })}><span class="t-label">${X.row ? `${X.row} won in a row` : 'None won yet'}</span>${[0, 1, 2, 3].map(i => `<i${i < X.row ? ' class="on"' : ''}></i>`).join('')}</span></div>
    <div class="graise"><div class="hard"><span class="t-label">The hardship</span><p>${K.rich(X.hard)}</p></div><div class="prize"><span class="t-label">The prize, if you win</span><p>${K.rich(X.prize)}</p></div></div></div>`;
  function fightSheet(M) { const X = M.stake;
    return sheet(`event gfight r-${M.role}${X ? ' staked' : ''}`, `<div class="gface">${K.plate('foe', M.foe, 268, 340)}</div><div class="gsay"><div class="ghead"><span class="t-label">${esc(M.from)}</span>${level(M.lvl)}</div><h3>${esc(M.title)}</h3><p class="fl">${esc(M.flavour || '')}</p>
      ${M.text ? `<div class="ghabit"><span class="t-label">How the enemy fights</span>${habit(M.text)}</div>` : ''}${(M.notes || []).map(n => `<div class="gterm"><span class="t-label">${esc(n.k)}</span><p>${K.rich(n.t)}</p></div>`).join('')}${termBox(M.term)}${(M.jobs || []).map(jobBox).join('')}
      <div class="gpays"><span class="t-label">If you win</span><div>${pays(M.pays, M.lvl)}${wins(M.win)}</div></div>${X ? stakeBox(X) + `<div class="foot two">${K.btn('Fight as it is', { quiet: true, attrs: 'data-do="choose:0"' })}${K.btn('Raise, and fight', { attrs: 'data-do="choose:1"' })}</div>` : go('Fight')}</div>`); }
  // ---- two enemies side by side, of whom you choose one: two ways on, and the two lords ----
  const sides = l => `<div class="gtwo">${l.join('')}</div>`;
  const side = (foe, from, lvl, title, line, rest, label, j) => `<section class="gway"><div class="gface">${K.plate('foe', foe, 190, 246)}</div><div class="gsay"><div class="ghead"><span class="t-label">${esc(from)}</span>${level(lvl)}</div><h3>${esc(title)}</h3><p class="fl">${esc(line || '')}</p>${rest}<div class="foot">${K.btn(label, { attrs: `data-do="choose:${j}"` })}</div></div></section>`;
  const said = () => v.S.g.said && v.S.g.said.length ? `<div class="gterm good"><span class="t-label">After the last lord</span>${outTiles(v.S.g.said)}</div>` : '';
  function waysSheet(M) { return sheet('event gfight gpair', `<header class="gph"><h3>${esc(M.title)}</h3><p>${esc(M.text)}</p></header>
      ${sides(M.ways.map((W, j) => side(W.foe, W.from, W.lvl, W.title, W.flavour, `${W.text ? `<div class="ghabit"><span class="t-label">How the enemy fights</span>${habit(W.text)}</div>` : ''}${termBox(W.term)}<div class="gpays"><span class="t-label">If you win</span><div>${pays(W.pays, W.lvl)}${wins(W.win)}</div></div>`, 'Fight', j)))}${(M.jobs || []).map(jobBox).join('')}`); }
  const shapeBox = X => X ? `<div class="gterm shape"><span class="t-label">${esc(X.name)}</span><p>${K.rich(X.rule)}</p></div>` : '';
  function startSheet(M) { const T = G.strip(v.S), L = T.steps[T.steps.length - 1], E = D.foes[M.lord];
    if (M.lords) return sheet('event gfight gpair glords', `<header class="gph"><span class="t-label">${esc(M.from)}</span><h3>${esc(M.title)}</h3><p class="fl">${esc(M.text)}</p></header>${shapeBox(M.shape)}${said()}${sides(M.lords.map((X, j) => { const E = D.foes[X.foe]; return side(X.foe, 'A lord', X.lvl, X.name, E.line, knows(X.foe) && E.habit ? `<div class="ghabit"><span class="t-label">How the enemy fights</span>${habit(E.habit)}</div>` : '', 'Meet this one at the end', j); }))}`);
    return sheet('event gfight gstart', `<div class="gface">${K.plate('foe', M.lord, 268, 340)}</div><div class="gsay"><span class="t-label">${esc(M.from)}</span><h3>${esc(M.title)}</h3><p class="fl">${esc(M.text)}</p>${shapeBox(M.shape)}
      <div class="ghabit"><span class="t-label">The lord at its end</span><p class="gname">${esc(L.title)}</p>${M.back ? `<p>You did not choose this lord in ${esc(M.back)}. The lord has followed you, and is 1 level higher.</p>` : ''}${knows(M.lord) ? habit(E.habit) : `<p>${esc(E.line || '')}</p>`}</div>${said()}
      ${go('Set out')}</div>`); }
  // ---- the draft: three sets, and three piles (draft.js). They stand under what the fight brought, on one sheet, and a trophy beside them ----
  // What you have taken stays where it was, marked, until the last choice on the sheet is made (S.modal.took: { [kind]: what the page needs to draw it again }).
  const signOf = n => K.icons['s-' + n] ? 's-' + n : n, DRAFT = ['sets', 'piles'], THINGS = root.KIN ? root.KIN.THINGS : {};
  function draftNow() { const M = v.S.modal; if (DRAFT.includes(M.kind)) return { M: null, L: [M], took: {} }; if (M.kind !== 'result') return null; const L = R.choices(v.S); return L.some(N => DRAFT.includes(N.kind)) || M.took ? { M, L, took: M.took || {} } : null; }
  const cardOf = (c, z) => `<span class="gc" style="--z:${z}">${K.card(c, v.S)}</span>`, schoolsIn = l => [...new Set(l.flatMap(c => { const C = root.Fight.CARDS[c.id]; return C.schools || [C.school]; }))].map(s => { const own = v.S.me.schools.includes(s), n = s === 'common' ? 'Common' : (D_.schools[s] || {}).name || s; return `<span class="${own ? 'own' : ''}">${esc(n)}</span>`; }).join(' · ');
  function setsPart(N, q, took, z) { return N.sets.map((X, j) => { const T = THINGS[X.t] || { title: 'Two cards', line: '' }, mine = took && took.j === j, gone = took && !mine;
    return `<section class="gset${mine ? ' took' : gone ? ' gone' : ''}"><div class="gst"><h4>${ic(signOf(T.sign))}${esc(T.title)}</h4><span class="t-label">${schoolsIn(X.cards)}</span><p>${esc(T.line)}</p></div><${took ? 'div' : `button type="button" data-do="gdraft:${q}:${j}"`} class="cardpick gduo">${X.cards.map(c => cardOf(c, z)).join('')}</${took ? 'div' : 'button'}>${took ? `<span class="gmark">${mine ? 'In your deck' : 'Left'}</span>` : K.btn('Take both', { attrs: `data-do="gdraft:${q}:${j}"` })}</section>`; }).join(''); }
  const NTH = ['The first pile', 'The second pile', 'The third pile'];
  function pilesPart(N, q, took, wide) { const P = took ? took.piles : v.S.g.piles, at = took ? took.at : N.at, out = P.map((p, i) => { const n = p.length, seen = p.filter(c => c.seen);
      if (i !== at) return `<section class="gpile shut${took ? ' gone' : ''}"><div class="gst"><h4>${NTH[i]}</h4><span class="t-label">${plural(n, 'card')}</span></div>${K.back({ scale: .62, n })}${seen.length ? `<div class="gknown"><span class="t-label">You have seen</span>${seen.map(c => K.mini({ id: c.id }, v.S)).join('')}</div>` : ''}</section>`;
      const z = Math.min(.92, (wide - 30 - (n - 1) * 12) / n / 216);
      return `<section class="gpile open${took ? ' took' : ''}"><div class="gst"><h4>${NTH[i]}</h4><span class="t-label">${plural(n, 'card')}</span></div><div class="gduo">${p.map(c => cardOf(c, z)).join('')}</div>${took ? '<span class="gmark">In your deck</span>' : `<div class="gbtns">${K.btn(n > 1 ? `Take all ${n}` : 'Take it', { attrs: `data-do="gdraft:${q}:0"` })}${K.btn('Leave it', { quiet: true, attrs: `data-do="gdraft:${q}:1"` + K.tip({ h: 'Leave this pile', t: ['1 card is added to it, and it lies there again the next time.', i < 2 ? 'You look at the next pile.' : 'You may then take 1 card nobody has seen.'] }) })}</div>`}</section>`; });
    if (at >= P.length) out.push(`<section class="gpile open${took ? ' took' : ''}"><div class="gst"><h4>A card unseen</h4><span class="t-label">1 card</span></div><div class="gduo">${took && took.ids ? took.ids.map(id => cardOf({ id }, .92)).join('') : K.back({ scale: .92 })}</div>${took ? '<span class="gmark">In your deck</span>' : `<div class="gbtns">${K.btn('Take it unseen', { attrs: `data-do="gdraft:${q}:0"` })}</div>`}</section>`);
    return out.join(''); }
  const SAYS = { sets: ['Three sets', 'You may take 1 set, with both of its cards.'], piles: ['Three piles', 'You look at them one after another. Take all of a pile, or leave it: then 1 card is added to it, and it lies there again the next time.'] };
  function draftSheet(X) { const { M, L, took } = X, kind = took.sets ? 'sets' : took.piles ? 'piles' : L.find(N => DRAFT.includes(N.kind)).kind, N = L.find(n => n.kind === kind) || took[kind], q = L.indexOf(N), T = took.cards || L.find(n => n.kind === 'cards'), tq = L.indexOf(T), side = !!T, z = side ? .69 : .785;
    const how = M && { slain: 'The enemy is slain', broke: 'The enemy broke', left: 'The enemy withdrew' }[M.how], open = !took[kind], mine = DRAFT.concat('cards').flatMap(k => took[k] ? took[k].ids || [] : []);   // what you took is marked where it lay, and needs no picture above as well
   
    const trophy = T ? `<section class="gset gtr${took.cards ? took.cards.j == null ? ' gone' : ' took' : ''}"><div class="gst"><h4>${ic('find')}${esc(T.cards[0].trophy ? 'A trophy' : T.title)}</h4><span class="t-label">${T.cards[0].trophy ? 'Also on offer' : ''}</span><p>${T.cards[0].trophy ? 'A card of the enemy, made yours.' : ''}</p></div><div class="gduo">${T.cards.map((c, j) => took.cards ? cardOf(c, z) : `<button type="button" class="cardpick" data-do="gdraft:${tq}:${j}">${cardOf(c, z)}</button>`).join('')}</div>${took.cards ? `<span class="gmark">${took.cards.j == null ? 'Left' : 'In your deck'}</span>` : T.cards.length === 1 ? K.btn('Take it', { attrs: `data-do="gdraft:${tq}:0"` }) : ''}</section>` : '';
    return sheet(`event gfight gdraft of-${kind}${side ? ' beside' : ''}`, `${M ? `<header class="gdh">${M.foe ? K.plate('foe', M.foe, 64, 82) : ''}<div class="gdt"><span class="t-label">${how || 'What happened'}</span><h3>${esc(M.title)}</h3><p>${K.rich(M.text || '')}</p></div><div class="gdo">${outTiles((M.out || []).filter(o => o.k !== 'card' || !mine.includes(o.id)))}</div></header>` : ''}
      <div class="gdr"><h4>${SAYS[kind][0]}</h4><p>${SAYS[kind][1]}</p></div><div class="gsets">${kind === 'sets' ? setsPart(N, q, took.sets, z) : pilesPart(N, q, took.piles, side ? 560 : 770)}${trophy}</div>
      <div class="foot">${L.length ? K.btn(open ? L.length > 1 ? 'Take none of it' : 'Take none' : 'Leave it', { quiet: true, attrs: 'data-do="gdraft:none"' }) : K.btn('Go on <span class="key">Enter</span>', { attrs: 'data-do="gheld"' })}</div>`); }
  // j: which of them, or null. What is taken is kept for the page first, since the rules forget it
  function draftDo(q, j) { const S = v.S, M = S.modal, L = M.kind === 'result' ? R.choices(S) : [M], N = L[q]; if (!N) return; const leaves = N.kind === 'piles' && j === 1, keep = JSON.parse(JSON.stringify(N.kind === 'sets' ? { sets: N.sets, j, ids: j == null ? [] : N.sets[j].cards.map(c => c.id) } : N.kind === 'piles' ? { piles: S.g.piles, at: N.at } : { cards: N.cards || [], title: N.title, j, ids: j == null || !N.cards ? [] : [N.cards[j].id] }));
    if (M.kind !== 'result') { const had = S.me.deck.length; R.ALSO.sheets[N.kind](S, j); if (N.kind === 'piles' && j === 0 && keep.at >= keep.piles.length) { keep.ids = S.me.deck.slice(had).map(c => c.id); ui.gheld = { M: null, L: [], took: { piles: keep } }; } return; }
    const had = S.me.deck.length; if (!R.answer(S, q, j) || leaves) return; if (N.kind === 'piles') keep.ids = S.me.deck.slice(had).map(c => c.id); if (S.modal === M && R.choices(S).length) (M.took = M.took || {})[N.kind] = keep;
    // the card nobody had seen is shown before the road goes on, where nothing else keeps the sheet open
    else if (N.kind === 'piles' && keep.at >= keep.piles.length && keep.ids.length) ui.gheld = { M: Object.assign({}, M, { took: { piles: keep } }), L: [], took: { piles: keep } }; }
  // ---- a market: two or three who stand side by side, each with a few offers. Head, purse and foot are those of every service ----
  const face = T => { const kp = T.keeper, own = kp && kp.pic && K.final('figure/' + kp.pic) ? kp.pic : T.who; return own ? K.plate('figure', own, 76, 98) : `<span class="gsort">${K.kind(T.sort, 'big')}</span>`; };
  function marketSheet(M, h) { const off = R.offersOf(v.S), a = h.indexOf('<div class="shopbody">'), z = h.lastIndexOf('<div class="foot'); if (a < 0 || z < a) return h;
    const stand = (T, i) => { const l = off.map((o, j) => [o, j]).filter(([o]) => o.kp === i), cards = l.filter(([o]) => o.ware === 'card'), rest = l.filter(([o]) => o.ware !== 'card'), draw = l => l.map(([o, j]) => v.offer(o, j)).join('');
      return `<section class="gstand${cards.length ? ' c' + cards.length : ''}"><header>${face(T)}<div><h4>${esc(T.name)}</h4><p class="fl">${esc(T.line || '')}</p>${v.keeperLine(T.keeper)}</div></header><div class="goods">${cards.length ? `<div class="wcards">${draw(cards)}</div>` : ''}${rest.length ? `<div class="offers">${draw(rest)}</div>` : ''}</div></section>`; };
    return h.slice(0, a).replace('>A service<', () => `>${esc(v.S.g.name)}<`).replace('rv-sheet shop', 'rv-sheet shop gmarket').replace('<p class="text"></p>', '') + `<div class="gstands">${M.stands.map(stand).join('')}</div>` + h.slice(z); }
  function modal() { const M = v.S && v.S.modal; if (!on() || !M) return was.modal();
    if (ui.gheld) return draftSheet(ui.gheld); if (M.stands) return marketSheet(M, was.modal());
    if (M.g === 'job' && M.pic && K.final('figure/' + M.pic)) { const who = M.who; M.who = M.pic; try { return was.modal(); } finally { M.who = who; } }
    if (M.g === 'stall') return was.modal().replace('>A service<', () => `>${M.keeper ? esc(M.keeper.trade) + ' by the road' : 'By the road'}<`);
    if (M.g === 'fight') return fightSheet(M); if (M.g === 'start') return startSheet(M); if (M.g === 'ways') return waysSheet(M);
    const X = draftNow(); if (X) return draftSheet(X);
    let h = was.modal(), n = 0; if (M.g === 'market') h = h.replace('>A service<', () => `>${esc(v.S.g.name)}<`);
    if (M.g === 'camp' || M.g === 'rest') h = h.replace('rv-sheet event', 'rv-sheet event gcamp').replace(/<button[^>]*class="opt[^>]*>/g, b => { const w = (M.signs || [])[n++]; return w ? b + `<span class="gsign">${w === 'camp' ? K.kind('camp') : ic({ health: 'body' }[w] || w)}</span>` : b; });
    return h; }

  // ---- drawing: the picture of the place under everything, the strip over it ----
  function render() { was.render(); if (v.fighting()) return; const { rv, S } = v; rv.classList.toggle('gaunt', on() && !S.over); if (!on() || S.over || ui.wait) return; const main = rv.querySelector('.rv-main'), s = S.g.steps[S.g.at], M = S.modal, won = s && (s.k === 'lord' || s.fell) && s.s === 2 && !(M && M.how === 'yield'), b = won && backdrop('screen/victory', 'full') || backdrop('place/' + S.g.kind, 'full');
    // the market shows six to eight offers on one sheet: what does not fit beside the cards stands under them, two in a row
    const body = S.modal && S.modal.g === 'market' && !S.modal.stands && rv.querySelector('.rv-sheet.shop > .shopbody'); if (body) { const l = [...body.querySelectorAll('.offers > .offer')], wide = body.querySelectorAll('.wcards > *').length > 2, more = wide ? l.slice(2) : l.slice(Math.max(3, l.length - (l.length > 5 ? 3 : 2))); if (more.length) { const box = v.doc.createElement('div'); box.className = 'gmore'; box.append(...more); body.after(box); } }
    if (main) main.insertAdjacentHTML('beforeend', strip()); if (b) { rv.insertAdjacentHTML('afterbegin', b); rv.classList.add('backed'); K.paint(rv.firstElementChild); } if (v.artFit) v.artFit(rv); }
  function over() { if (!on()) return was.over(); const S = v.S, O = S.over, st = O.stats || {}, g = O.g || {}, cell = ([a, b]) => `<div><span>${a}</span><b>${b || 0}</b></div>`;
    return `<div class="rv-over"><div class="t-label">The Gauntlet ends here, in ${esc(S.g.name)}</div><h2 class="big">${esc(S.me.name)} is dead</h2><p class="fl">${esc(O.cause || '')}</p>
      <div class="tally three">${[['Stretch reached', g.stretch], ['Lords beaten', g.lords], ['Fights won', g.won]].map(cell).join('')}</div>
      <div class="tally">${[['Died at step', `${g.step} of ${g.of}`], ['Level of enemies', g.level], ['Cards in your deck', S.me.deck.length], ['Enemies slain', st.slain], ['Enemies that got away', st.broke - (st.spared || 0)], ['Enemies you let go', st.spared || 0], ['Coin earned', st.coin], ['Cards taken', st.cards]].map(cell).join('')}<div class="score"><span>Reckoning</span><b>${O.score || 0}</b></div></div>
      <div class="go">${K.btn('Another enters', { attrs: 'data-do="gauntlet"' })}${K.btn('Back to the title', { quiet: true, attrs: 'data-do="gtitle"' })}${K.btn('See the deck', { quiet: true, attrs: 'data-do="deck"' })}</div></div>`; }
  const menuSheet = () => on() ? was.menuSheet().replace('Back to the map', 'Back to the run') : was.menuSheet();

  // ---- doing: whenever nothing is open, the next step of the stretch is laid ----
  function settle() { const S = v.S; if (S && S.g && !(S.fight && S.fight.done)) { v.closed(); G.step(S); } was.settle(); }
  function mountFight(pl, P, T) { const g = v.S && v.S.g; if (!g) return was.mountFight(pl, P, T);
    // what the mode adds to this fight is named among its terms: the cards the enemy plays more, the hardship you took on, the wounds of the Hunt. Beside its condition, where it has one
    const F = v.S.fight, t = F && F.terms || {}, n = t.pace, less = n ? -(t.extraHit || 0) : 0, s = g.steps[g.at] || {}, X = s.raised && s.stake, says = [T ? T.rule || T.line : '', X ? `You raised the stake: ${X.hard.text} If you win: ${X.prize.text}` : '', n ? `The enemy plays ${plural(n, 'card')} more each round than at the start of the run${less > 0 ? `, and each of its attacks deals ${less} less damage` : ''}.` : '', s.k === 'hunt' ? `The lord leaves after round ${G.RULES.hunt.rounds}, and keeps the wounds you deal.` : '', t.wounds ? `The lord began this fight with ${t.wounds} less Health, from the wounds you dealt before.` : ''].filter(Boolean);
    return was.mountFight({ name: g.name, kind: g.kind }, null, says.length > (T ? 1 : 0) ? { name: T ? T.name : X ? 'A raised stake' : s.k === 'hunt' ? 'The Hunt' : t.wounds ? 'Old wounds' : 'A longer round', rule: says.join(' ').replace(/\*\*/g, ''), what: 'condition on this fight' } : T); }
  function act(d) { const i = d.indexOf(':'), k = i < 0 ? d : d.slice(0, i), a = i < 0 ? '' : d.slice(i + 1);
    if (k === 'gdraft') { K.tip.hide(); const [q, j] = a.split(':'); if (q === 'none') { for (let n = v.S.modal.kind === 'result' ? R.choices(v.S).length : 1; n > 0; n--) draftDo(0, null); } else draftDo(+q, +j); return v.settle(); }
    if (k === 'gheld') { ui.gheld = null; K.tip.hide(); return v.render(); }
    if (k === 'roads') ui.mode = 'journey';
    if (k === 'mode') { K.tip.hide(); ui.mode = a === 'gauntlet' ? a : 'journey'; return v.render(); }
    if (k === 'gauntlet') { K.tip.hide(); v.S = null; ui.sheet = ui.gheld = null; ui.front = false; ui.mode = 'gauntlet'; return v.render(); }
    if (k === 'gtitle') { K.tip.hide(); v.S = null; ui.sheet = null; ui.front = true; return v.render(); }
    if (k === 'gresume') { K.tip.hide(); const S = kept(); if (!S) return; ui.front = false; ui.mode = 'gauntlet'; ui.gheld = null; v.S = S; return v.settle(); }
    if (k === 'begin' && mode() === 'gauntlet') { K.tip.hide(); ui.front = false; v.S = G.newRun(Math.floor(Math.random() * 2147483647), ui.hero, { given: v.givenOf(ui.hero) }); return v.settle(); }
    return was.act(d); }
  // Space or Enter goes on from a sheet that has one button and asks nothing
  v.doc.addEventListener('keydown', e => { if (!v.rv.isConnected || !on() || v.fighting() || ui.sheet || ui.fault || e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'Enter' && e.key !== ' ')) return; const M = v.S.modal; if (ui.gheld) { e.preventDefault(); e.stopImmediatePropagation(); return v.act('gheld'); } if (!M || (M.g !== 'fight' && M.g !== 'start') || M.options.length > 1 || (e.target && e.target.closest && e.target.closest('button, input'))) return; e.preventDefault(); e.stopImmediatePropagation(); v.act('choose:0'); });
  return { front, choice, startRow, modal, render, over, menuSheet, settle, mountFight, act }; }

root.GauntletView = { lay, slot, SIGN };
})(typeof self !== 'undefined' ? self : this);
