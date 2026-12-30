// Gravitas — the screens of the Gauntlet (gauntlet.js, design/gauntlet/GAUNTLET.md): the choice of mode, the strip of the stretch, the sheets that begin a stretch
// and announce a fight, the end of such a run, and the slot its save lies in. Everything else is drawn by run-view.js as it is.
// run-view.js hands its own functions over once, before it draws for the first time (GauntletView.lay), and gets them back with this mode laid over them. Each of them
// does what it did where the run at hand is a Journey (a run without S.g). index.html adds the slot: saves.gauntlet = GauntletView.slot(key, ...).
(function (root) {
'use strict';
const SIGN = { fight: 'fight', elite: 'elite', lord: 'lord', market: 'trader', doors: 'door', event: 'event', camp: 'camp', job: 'job', road: 'unknown' };   // a keeper by the road has the sign of his trade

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
  function strip() { const T = G.strip(v.S), L = T.steps[T.steps.length - 1], sign = s => { const lines = [s.text, s.foe && D.foes[s.foe].line, s.lvl != null ? `The enemy has level ${s.lvl} and plays ${s.cards} each round.` : ''].filter(Boolean); return `<span class="gs s-${s.state}${s.k === 'lord' ? ' lord' : ''}"${s.state === 'now' ? ' aria-current="step"' : ''}${K.tip({ h: s.title, k: s.title === s.what ? (s.state === 'done' ? 'Behind you' : null) : s.what + (s.state === 'done' ? ', behind you' : ''), t: s.state === 'done' ? undefined : lines })}>${K.kind(s.sort || SIGN[s.k])}</span>`; };
    return `<div class="gstrip"><div class="gwhere"><span class="t-label">Stretch ${T.n}</span><b>${esc(T.name)}</b></div><div class="gsteps">${T.steps.map(sign).join('<i></i>')}</div>
      <div class="glord"><span class="t-label">The lord</span><b class="term"${K.tip({ h: L.title, k: 'The lord of this stretch', t: [D.foes[L.foe].line, knows(L.foe) ? D.foes[L.foe].habit : null, `The enemy has level ${L.lvl} and plays ${L.cards} each round.`].filter(Boolean) })}>${esc(L.title)}</b></div>
      ${T.jobs.length ? `<div class="gjobs"><span class="t-label">${T.jobs.length > 1 ? 'Your jobs' : 'Your job'}</span>${T.jobs.map(J => `<b class="term"${K.tip({ h: J.name, t: [J.asks, J.gives ? `If you keep it: ${J.gives}` : null].filter(Boolean) })}>${K.kind('job')}</b>`).join('')}</div>` : ''}
      <div class="glevel"><span class="t-label">Enemies</span><b class="term"${K.tip({ h: 'How strong enemies are', k: T.level.text, t: [T.level.rule] })}>Level <span class="kn">${T.level.n}</span></b></div></div>`; }

  // ---- the two sheets of the mode's own: a stretch begins, a fight is announced ----
  const pays = (p, lvl, lord) => { if (!p) return ''; const back = (tier, n, w) => { const lo = K.RARITY[tier[0]], hi = K.RARITY[tier[1]]; return lo === hi ? `${lo} ${w}` : `${lo} to ${hi} ${w}`; }, term = (t, spec) => `<span class="term"${K.tip(spec)}>${t}</span>`, out = [`${ic('coin', 'k-coin')} <b class="kn">${p.coin[0] + p.coin[1] * lvl}</b> coin`];
    if (p.cards && p.cards.n) out.push(`${ic('card')} ${term(`1 of ${plural(p.cards.n, 'card')}`, { h: 'Cards on offer', t: `If you win, you are offered ${plural(p.cards.n, 'card')} (${back(p.cards.tier, p.cards.n, 'cards')}) and may add 1 of them to your deck.` })}`);
    if (p.gear && p.gear.n) out.push(`${ic('armour')} ${term(p.gear.n > 1 ? `1 of ${p.gear.n} pieces of gear` : 'A piece of gear', { h: 'Gear on offer', t: `If you win, you are offered ${plural(p.gear.n, 'piece')} of gear (${back(p.gear.tier, p.gear.n, 'gear')}) and may take 1 of them.` })}`);
    if (p.trophy > 0) out.push(`${ic('find')} ${term(p.trophy >= 1 ? 'A trophy' : 'Perhaps a trophy', { h: 'A trophy', t: 'If the enemy has shown its strongest card in the fight, 1 of the enemy’s own cards can be among the cards you are offered.' })}`);
    return out.map(x => `<span>${x}</span>`).join(''); };
  const habit = t => String(t || '').split(/(?<=\.)\s+(?=[A-Z*])/).slice(0, 3).map(s => `<p>${K.rich(s)}</p>`).join('');
  const count = says => `<b class="term"${K.tip({ h: 'Cards each round', t: ['The enemy shows its cards at the start of each round and plays them at its end.', 'In later stretches enemies play more cards each round.'] })}>${says.replace(/\d+/g, n => `<span class="kn">${n}</span>`)}</b>`;
  const wins = l => (l || []).map(([k, n]) => k === 'heal' ? `<span>${ic('body', 'k-body')} Heals you by <b class="kn">${n}</b></span>` : `<span>${ic('upgrade')} 1 of your cards is upgraded, by chance</span>`).join('');
  const go = (label, note) => `<div class="foot">${note || ''}${K.btn(`${label} <span class="key">Enter</span>`, { attrs: 'data-do="choose:0"' })}</div>`;
  function fightSheet(M) { const E = D.foes[M.foe], T = M.term && D.terms.find(t => t.id === M.term);
    return sheet(`event gfight r-${M.role}`, `<div class="gface">${K.plate('foe', M.foe, 268, 340)}</div><div class="gsay"><div class="ghead"><span class="t-label">${esc(M.from)}</span><span class="t-label glv"${K.tip({ h: 'Enemy level', k: `Level ${M.lvl}`, t: ['With each level the enemy has more Health and deals more damage.', G.level(v.S).rule] })}>Level <b class="kn">${M.lvl}</b></span></div><h3>${esc(M.title)}</h3><p class="fl">${esc(M.flavour || '')}</p>
      <div class="gcards">${ic('card')}<span>The enemy plays ${count(M.says)} each round.</span></div>
      ${M.text ? `<div class="ghabit"><span class="t-label">How the enemy fights</span>${habit(M.text)}</div>` : ''}${T ? `<div class="gterm"><span class="t-label">A condition: ${esc(T.name)}</span><p>${K.rich(T.rule || T.line)}</p></div>` : ''}
      ${(M.jobs || []).map(J => `<div class="gterm job"><span class="t-label">${K.kind('job')}Your job: ${esc(J.name)}</span><p>${K.rich(J.asks)}${J.gives ? ` <i>If you keep it: ${K.rich(J.gives)}</i>` : ''}</p></div>`).join('')}
      <div class="gpays"><span class="t-label">If you win</span><div>${pays(M.pays, M.lvl)}${wins(M.win)}</div></div>${go('Fight')}</div>`); }
  function startSheet(M) { const T = G.strip(v.S), L = T.steps[T.steps.length - 1], E = D.foes[M.lord], said = v.S.g.said && v.S.g.said.length ? outTiles(v.S.g.said) : '', n = k => T.steps.filter(s => s.k === k).length;
    return sheet('event gfight gstart', `<div class="gface">${K.plate('foe', M.lord, 268, 340)}</div><div class="gsay"><span class="t-label">${esc(M.from)}</span><h3>${esc(M.title)}</h3><p class="fl">${esc(M.text)}</p>
      <div class="ghabit"><span class="t-label">The lord at its end</span><p class="gname">${esc(L.title)}</p>${knows(M.lord) ? habit(E.habit) : `<p>${esc(E.line || '')}</p>`}</div>${said ? `<div class="gterm good"><span class="t-label">After the last lord</span>${said}</div>` : ''}
      ${go('Set out')}</div>`); }
  // ---- a market: two or three who stand side by side, each with a few offers. Head, purse and foot are those of every service ----
  const face = T => { const kp = T.keeper, own = kp && kp.pic && K.final('figure/' + kp.pic) ? kp.pic : T.who; return own ? K.plate('figure', own, 76, 98) : `<span class="gsort">${K.kind(T.sort, 'big')}</span>`; };
  function marketSheet(M, h) { const off = R.offersOf(v.S), a = h.indexOf('<div class="shopbody">'), z = h.lastIndexOf('<div class="foot'); if (a < 0 || z < a) return h;
    const stand = (T, i) => { const l = off.map((o, j) => [o, j]).filter(([o]) => o.kp === i), cards = l.filter(([o]) => o.ware === 'card'), rest = l.filter(([o]) => o.ware !== 'card'), draw = l => l.map(([o, j]) => v.offer(o, j)).join('');
      return `<section class="gstand${cards.length ? ' c' + cards.length : ''}"><header>${face(T)}<div><h4>${esc(T.name)}</h4><p class="fl">${esc(T.line || '')}</p>${v.keeperLine(T.keeper)}</div></header><div class="goods">${cards.length ? `<div class="wcards">${draw(cards)}</div>` : ''}${rest.length ? `<div class="offers">${draw(rest)}</div>` : ''}</div></section>`; };
    return h.slice(0, a).replace('>A service<', () => `>${esc(v.S.g.name)}<`).replace('rv-sheet shop', 'rv-sheet shop gmarket').replace('<p class="text"></p>', '') + `<div class="gstands">${M.stands.map(stand).join('')}</div>` + h.slice(z); }
  function modal() { const M = v.S && v.S.modal; if (!on() || !M) return was.modal();
    if (M.stands) return marketSheet(M, was.modal());
    if (M.g === 'job' && M.pic && K.final('figure/' + M.pic)) { const who = M.who; M.who = M.pic; try { return was.modal(); } finally { M.who = who; } }
    if (M.g === 'stall') return was.modal().replace('>A service<', () => `>${M.keeper ? esc(M.keeper.trade) + ' by the road' : 'By the road'}<`);
    if (M.g === 'fight') return fightSheet(M); if (M.g === 'start') return startSheet(M);
    let h = was.modal(), n = 0; if (M.g === 'market') h = h.replace('>A service<', () => `>${esc(v.S.g.name)}<`);
    if (M.g === 'camp') h = h.replace('rv-sheet event', 'rv-sheet event gcamp').replace(/<button[^>]*class="opt[^>]*>/g, b => { const w = (M.signs || [])[n++]; return w ? b + `<span class="gsign">${w === 'camp' ? K.kind('camp') : ic({ health: 'body' }[w] || w)}</span>` : b; });
    return h; }

  // ---- drawing: the picture of the place under everything, the strip over it ----
  function render() { was.render(); if (v.fighting()) return; const { rv, S } = v; rv.classList.toggle('gaunt', on() && !S.over); if (!on() || S.over || ui.wait) return; const main = rv.querySelector('.rv-main'), s = S.g.steps[S.g.at], M = S.modal, won = s && s.k === 'lord' && s.s === 2 && !(M && M.how === 'yield'), b = won && backdrop('screen/victory', 'full') || backdrop('place/' + S.g.kind, 'full');
    // the market shows six to eight offers on one sheet: what does not fit beside the cards stands under them, two in a row
    const body = S.modal && S.modal.g === 'market' && !S.modal.stands && rv.querySelector('.rv-sheet.shop > .shopbody'); if (body) { const l = [...body.querySelectorAll('.offers > .offer')], wide = body.querySelectorAll('.wcards > *').length > 2, more = wide ? l.slice(2) : l.slice(Math.max(3, l.length - (l.length > 5 ? 3 : 2))); if (more.length) { const box = v.doc.createElement('div'); box.className = 'gmore'; box.append(...more); body.after(box); } }
    if (main) main.insertAdjacentHTML('beforeend', strip()); if (b) { rv.insertAdjacentHTML('afterbegin', b); rv.classList.add('backed'); K.paint(rv.firstElementChild); } }
  function over() { if (!on()) return was.over(); const S = v.S, O = S.over, st = O.stats || {}, g = O.g || {}, cell = ([a, b]) => `<div><span>${a}</span><b>${b || 0}</b></div>`;
    return `<div class="rv-over"><div class="t-label">The Gauntlet ends here, in ${esc(S.g.name)}</div><h2 class="big">${esc(S.me.name)} is dead</h2><p class="fl">${esc(O.cause || '')}</p>
      <div class="tally three">${[['Stretch reached', g.stretch], ['Lords beaten', g.lords], ['Fights won', g.won]].map(cell).join('')}</div>
      <div class="tally">${[['Died at step', `${g.step} of ${g.of}`], ['Level of enemies', g.level], ['Cards in your deck', S.me.deck.length], ['Enemies slain', st.slain], ['Enemies broken', st.broke], ['Coin earned', st.coin], ['Cards taken', st.cards]].map(cell).join('')}<div class="score"><span>Reckoning</span><b>${O.score || 0}</b></div></div>
      <div class="go">${K.btn('Another enters', { attrs: 'data-do="gauntlet"' })}${K.btn('Back to the title', { quiet: true, attrs: 'data-do="gtitle"' })}${K.btn('See the deck', { quiet: true, attrs: 'data-do="deck"' })}</div></div>`; }
  const menuSheet = () => on() ? was.menuSheet().replace('Back to the map', 'Back to the run') : was.menuSheet();

  // ---- doing: whenever nothing is open, the next step of the stretch is laid ----
  function settle() { const S = v.S; if (S && S.g && !(S.fight && S.fight.done)) { v.closed(); G.step(S); } was.settle(); }
  function mountFight(pl, P, T) { const g = v.S && v.S.g; if (!g) return was.mountFight(pl, P, T);
    // the cards the enemy plays more are named among the terms of the fight, beside its condition where it has one
    const F = v.S.fight, n = F && F.terms && F.terms.pace, less = n ? -(F.terms.extraHit || 0) : 0, more = n ? `The enemy plays ${plural(n, 'card')} more each round than at the start of the run${less ? `, and each of its attacks deals ${less} less damage` : ''}.` : ''; return was.mountFight({ name: g.name, kind: g.kind }, null, more ? { name: T ? T.name : 'A longer round', rule: T ? `${T.rule || T.line} ${more}` : more, what: 'condition on this fight' } : T); }
  function act(d) { const i = d.indexOf(':'), k = i < 0 ? d : d.slice(0, i), a = i < 0 ? '' : d.slice(i + 1);
    if (k === 'roads') ui.mode = 'journey';
    if (k === 'mode') { K.tip.hide(); ui.mode = a === 'gauntlet' ? a : 'journey'; return v.render(); }
    if (k === 'gauntlet') { K.tip.hide(); v.S = null; ui.sheet = null; ui.front = false; ui.mode = 'gauntlet'; return v.render(); }
    if (k === 'gtitle') { K.tip.hide(); v.S = null; ui.sheet = null; ui.front = true; return v.render(); }
    if (k === 'gresume') { K.tip.hide(); const S = kept(); if (!S) return; ui.front = false; ui.mode = 'gauntlet'; v.S = S; return v.settle(); }
    if (k === 'begin' && mode() === 'gauntlet') { K.tip.hide(); ui.front = false; v.S = G.newRun(Math.floor(Math.random() * 2147483647), ui.hero, { given: v.givenOf(ui.hero) }); return v.settle(); }
    return was.act(d); }
  // Space or Enter goes on from a sheet that has one button and asks nothing
  v.doc.addEventListener('keydown', e => { if (!v.rv.isConnected || !on() || v.fighting() || ui.sheet || ui.fault || e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'Enter' && e.key !== ' ')) return; const M = v.S.modal; if (!M || (M.g !== 'fight' && M.g !== 'start') || (e.target && e.target.closest && e.target.closest('button, input'))) return; e.preventDefault(); e.stopImmediatePropagation(); v.act('choose:0'); });
  return { front, choice, startRow, modal, render, over, menuSheet, settle, mountFight, act }; }

root.GauntletView = { lay, slot, SIGN };
})(typeof self !== 'undefined' ? self : this);
