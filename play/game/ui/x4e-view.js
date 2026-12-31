// Gravitas — the screens of what is new in a stretch of the Gauntlet (x4e.js; design/gauntlet/GAUNTLET.md, WHAT IS NEW IN A STRETCH).
// ui/gauntlet-view.js asks for these parts and sets them into its own sheets, strip and head. Without this file it draws as it did before.
//   turn    a decision before a step: two to four choices side by side, one thing to a line, the button under each
//   picks   the same, small, on the sheet of a fight (how you begin, where you stand)
//   part    the same under what a fight brought: what you take from the dead, a name, the dear card, what the enemy showed you. Beside them the six cards on the table
//   lands   two lands side by side
(function (root) {
'use strict';
// H: { pays, wins, level, habit, termBox, side, sides, shapeBox }: parts of ui/gauntlet-view.js
function lay(v, H) { const K = root.Kit, R = root.Run, X = root.X4E, Fight = root.Fight, { D, esc, ic, plural, sheet } = v, sign = n => K.icons[n] ? ic(n) : K.kind(n), WAYS = { dear: ['card', 'The dear card', 'If you win, 1 card lies before you, better than you could expect. It has a price: Health, cards of yours, or a burden. You see both, and may leave it.'], table: ['card', 'Six on the table', 'If you win, 6 cards lie on a table. You take 1, then the lord of this stretch takes 1, until each has 2. The lord plays the 2 cards against you.'], showed: ['eye', 'What the enemy shows you', 'If you win, you may learn 1 card that does what a card of the enemy did in this fight. The more it shows you, the more you can choose from.'] };
  const term = (t, h, text) => `<span class="term"${K.tip({ h, t: text })}>${t}</span>`, clean = t => String(t).replace(/\*\*/g, ''), low = n => String(n).replace(/^The /, 'the ');

  // ---- one choice, as a column. c: what x4e.js says it is, o: its option, foot: the button, z: the size of its cards ----
  const lines = c => (c.lines || []).length ? `<div class="g4l">${c.lines.map((t, j) => `<p${(c.good || []).includes(j) ? ' class="up"' : (c.bad || []).includes(j) ? ' class="down"' : ''}>${K.rich(t)}</p>`).join('')}</div>` : '';
  const goods = (c, z) => { const l = []; if (c.seen) l.push(`<span class="g4pair"><span class="gc" style="--z:${(z * .66).toFixed(3)}">${K.card({ id: c.seen }, v.S, { side: 'foe' })}</span><i></i><span class="gc" style="--z:${z}">${K.card(c.cards[0], v.S)}</span></span>`); else for (const k of c.cards || []) l.push(`<span class="gc" style="--z:${z}">${K.card(k, v.S)}</span>`);
    if (c.gear) l.push(v.gearCard(c.gear)); const n = []; if (c.coin) n.push(`<span>${ic('coin', 'k-coin')} <b class="kn">${c.coin}</b> coin</span>`); if (c.heal) n.push(`<span>${ic('body', 'k-body')} Heals you by <b class="kn">${c.heal}</b></span>`); return (l.length ? `<div class="gduo">${l.join('')}</div>` : '') + (n.length ? `<div class="g4v${l.length ? '' : ' big'}">${n.join('')}</div>` : ''); };
  const column = (c, o, foot, z, cls) => `<section class="gset g4c${cls || ''}${o && o.off ? ' shut' : ''}"><div class="gst"><h4>${c.sign ? sign(c.sign) : ''}${esc(c.title || '')}</h4></div>${lines(c)}${goods(c, z)}${foot}</section>`;
  const lackOf = o => o.off === true ? 'You cannot choose this.' : o.off || R.lack(v.S, o) || null;
  const button = (o, j, quiet) => { const no = lackOf(o); return `${no ? `<em class="g4no">${esc(no)}</em>` : ''}${K.btn(esc(o.label), { off: !!no, quiet, attrs: no ? '' : `data-do="choose:${j}"` })}`; };

  // ---- a decision before a step ----
  const painted = id => id && K.final('event/' + id) ? `<div class="evart">${K.pix('', 500, 342, 1, '', '', 'event/' + id)}</div>` : '';
  function turn(M) { const n = M.cols.length, foot = M.options.slice(n), art = painted(M.art), gate = M.gate, many = M.cols.some(c => (c.cards || []).length > 1), z = many ? .7 : .8;
    // at a gate the way through is a fight: whoever keeps it stands beside what else you can leave there, one to a row
    if (gate) return sheet(`event gfight g4toll d-${M.dec}`, `<div class="gface">${K.plate('foe', gate.foe, 268, 340)}</div><div class="gsay"><span class="t-label">${esc(M.from || '')}</span><h3>${esc(M.title)}</h3><p class="text">${K.rich(M.text || '')}</p>
      <div class="g4rows">${M.cols.map((c, j) => `<section class="g4way${lackOf(M.options[j]) ? ' shut' : ''}"><h4>${sign(c.sign)}${esc(c.title)}</h4>${lines(c)}<div>${button(M.options[j], j)}</div></section>`).join('')}
      <section class="g4way fight"><h4>${K.kind('fight')}${esc(gate.title)}</h4><div class="g4l">${(gate.notes || []).map(x => `<p>${K.rich(x.t)}</p>`).join('')}<div class="gpays"><div>${H.level(gate.lvl)}${H.pays(gate.pays, gate.lvl)}${H.wins(gate.win)}</div></div></div><div>${K.btn('Fight', { attrs: `data-do="choose:${n}"` })}</div></section></div></div>`);
    return sheet(`event gturn d-${M.dec}${many ? ' many' : ''}${art ? ' painted' : ''}`, `${art}<div class="ehead">${M.foe ? K.plate('foe', M.foe, 110, 142) : ''}<div><div class="t-label">${esc(M.from || '')}</div><h3>${esc(M.title)}</h3><p class="text">${K.rich(M.text || '')}</p></div></div>
      <div class="gsets n${n}">${M.cols.map((c, j) => column(c, M.options[j], button(M.options[j], j), z)).join('')}</div>${foot.length ? `<div class="foot">${foot.map((o, j) => K.btn(esc(o.label), { quiet: true, attrs: `data-do="choose:${n + j}"` })).join('')}</div>` : ''}`); }

  // ---- two lands: the lord at the end of each, and what kind of stretch leads there ----
  function lands(M) { return sheet('event gfight gpair glords', `<header class="gph"><span class="t-label">${esc(M.from)}</span><h3>${esc(M.title)}</h3><p class="fl">${esc(M.text)}</p></header>
      ${H.sides(M.lands.map((L, j) => H.side(L.foe, L.name, L.lvl, L.title, D.foes[L.foe].line, `${H.shapeBox(L.shape)}<p class="g4steps">${plural(L.steps, 'fight')} lie${L.steps === 1 ? 's' : ''} on this road, the lord’s among them.</p>`, M.options[j].label, j)))}`); }

  // ---- on the sheet of a fight: how you begin, where you stand ----
  const picks = M => `<div class="g4picks"><span class="t-label">${esc(M.picks)}</span><div class="g4row n${M.cols.length}">${M.cols.map((c, j) => `<section class="g4p"><h4>${c.sign ? sign(c.sign) : ''}${esc(c.title)}</h4>${lines(c)}${K.btn(esc(M.options[j].label), { attrs: `data-do="choose:${j}"` })}</section>`).join('')}</div></div>`;

  // ---- under what a fight brought (the sheet of the draft draws the head, and asks for these) ----
  const HEAD = { table: ['Six on the table', () => 'You take 1 card, then the lord takes 1, until each of you has 2. The lord plays them against you at the end of this stretch.'] };
  const says = N => N.kind === 'table' ? [HEAD.table[0], `You take 1 card, then ${N.lord} takes 1, until each of you has 2. The lord’s 2 cards are played against you at the end of this stretch.`] : [N.title, N.text || ''];
  function part(N, q, took, z) { const done = !!took;
    if (N.kind === 'table') { const w = Math.min(z, .72); return `<div class="g4table">${N.cards.map((c, j) => { const by = c.by, open = !by && !done; return `<section class="g4t${by ? ' by-' + by : ''}${done && !by ? ' gone' : ''}">${open ? `<button type="button" class="cardpick" data-do="gdraft:${q}:${j}">` : '<div class="cardpick">'}<span class="gc" style="--z:${w}">${K.card({ id: c.id }, v.S, by === 'lord' ? { side: 'foe' } : undefined)}</span>${open ? '</button>' : '</div>'}${by || done ? `<span class="gmark">${by === 'you' ? 'Yours' : by === 'lord' ? 'The lord’s' : 'Left'}</span>` : `<p class="g4if"><span>In the lord’s hand</span>${K.rich(Fight.text({ id: c.id }, v.S, 'foe'), { foe: true, kinds: (Fight.def({ id: c.id }).foeText.match(/\{[aghcf]\d+\}|\[\d+\]/g) || []).map(x => x[0] === '{' ? x[1] : null) })}</p>`}</section>`; }).join('')}</div>`; }
    return N.cols.map((c, j) => { const o = N.options[j], no = !done && lackOf(o); return column(c, o, done ? `<span class="gmark">${took.j === j ? 'Taken' : 'Left'}</span>` : `${no ? `<em class="g4no">${esc(no)}</em>` : ''}${K.btn(esc(o.label), { off: !!no, attrs: no ? '' : `data-do="gdraft:${q}:${j}"` })}`, c.seen ? .74 : z, `${done ? took.j === j ? ' took' : ' gone' : ''}${N.cols.length === 1 ? ' alone' : ''}`); }).join(''); }
  // what the page needs to draw a part again once it is answered: the rules forget it
  const keep = (N, j) => N.kind === 'table' ? { kind: 'table', cards: N.cards, lord: N.lord, ids: (N.mine || []).slice() } : { kind: 'g4', dec: N.dec, title: N.title, text: N.text, cols: N.cols, options: N.options.map(o => ({ label: o.label })), j, ids: j == null ? [] : (N.cols[j].cards || []).map(c => c.id) };

  // ---- what a fight pays, in words ----
  function pays(p, out) { const G = X.GIFTS[p.gift && p.gift.id]; if (p.none) { out.length = 0; out.push(`${ic('hourglass')} ${term('Nothing yet', 'Three at the gate', 'Only the third enemy at the gate pays, and pays for all 3.')}`); return; }
    if (p.less && p.coin[0]) out[0] = `${ic('coin', 'k-coin')} <b class="kn">${Math.max(1, p.coin[0] + p.coin[1] - p.less)}</b> coin`; if (!p.coin[0]) out.shift(); if (p.scars) out.unshift(`${ic('coin', 'k-coin')} ${term(`Up to <b class="kn">${p.scars}</b> coin`, 'Paid in scars', `${p.each || 1} coin for each Health this fight costs you.`)}`);
    if (p.dead) out.push(`${ic('skull')} ${term('1 of 3 things from the dead', X.TURNS['g4-dead'].title, clean(X.TURNS['g4-dead'].pay) + ' If the enemy gets away, you choose 1 of the usual cards.')}`);
    if (G) { const W = X.MARKS[p.gift.mark]; out.push(`${sign(G.sign)} ${term(W ? `${G.short}: ${W.name}` : G.short, W ? `A mark: ${W.name}` : G.short, W ? `${G.tip} ${W.say.replace('From now on it', 'The card')}` : G.tip)}`); }
    if (p.name) out.push(`${ic('trait')} ${term('A name', X.TURNS['g4-name'].title, clean(X.TURNS['g4-name'].pay))}`); }
  const way = p => { const W = WAYS[p.way]; return W ? `${ic(W[0])} ${term(W[1], W[1], W[2])}` : null; };

  // ---- what the lord makes ready: three orders, and whose hands each of them is in ----
  const ready = l => l && l.length ? `<div class="gterm g4ready"><span class="t-label">The lord makes ready</span><ul>${l.map(x => `<li class="${x.undone ? 'undone' : x.past ? 'past' : ''}"><span>${K.rich(x.text)}</span><i>${x.undone ? `Not carried out: you slew ${esc(low(x.foe))}` : x.past ? `${esc(x.foe)} got away with it` : `Slay ${esc(low(x.foe))} to stop this`}</i></li>`).join('')}</ul></div>` : '';
  const rule = r => r ? `<div class="gterm shape"><span class="t-label">A rule of this stretch: ${esc(r.name)}</span><p>${K.rich(r.rule)}</p></div>` : '';

  // ---- on the strip: the rule beside the name of the shape, what they call you, and what is on its way to you ----
  const where = T => T.rule ? ` · <span class="term gshape"${K.tip({ h: T.rule.name, k: 'The rule of this stretch', t: clean(T.rule.rule) })}>${esc(T.rule.name)}</span>` : '';
  const strip = T => (T.names || []).length || (T.later || []).length ? `<div class="gjobs g4names"><span class="t-label">${(T.names || []).length ? 'They call you' : 'On its way'}</span>${(T.names || []).map(N => `<b class="term"${K.tip({ h: N.name, k: 'What they call you', t: clean(N.rule) })}>${sign(N.sign)}</b>`).join('')}${(T.later || []).map(x => `<b class="term"${K.tip({ card: x.id, up: true, t: `It comes to you after ${plural(x.wins, 'more win')}.` })}>${ic('hourglass')}</b>`).join('')}</div>` : '';
  const lord = T => (T.lord || []).concat((T.ready || []).filter(x => !x.undone).map(x => clean(x.text)));

  // the sheet of a small thing on the way is that of an event, with its painting
  const hap = (M, h) => { const art = painted(M.art); return art ? h.replace('rv-sheet event', 'rv-sheet event painted').replace('<div class="ehead">', () => art + '<div class="ehead">') : h; };
  // a sheet of your deck that x4e.js asks for: what is to be chosen, in words. A card that is about to become one with another says which that is
  const deck = (M, h) => h.replace('<div class="t-label"></div>', () => `<div class="t-label g4say">${K.rich(M.say || '')}</div>`);
  // a market in the rain: who is gone
  const rain = (M, i) => !!M.rain && M.stayed != null && M.stayed !== i;
  return { turn, lands, picks, part, says, keep, pays, way, ready, rule, where, strip, lord, hap, deck, rain, KINDS: ['g4', 'table'] }; }

root.GauntletNew = { lay };
})(typeof self !== 'undefined' ? self : this);
