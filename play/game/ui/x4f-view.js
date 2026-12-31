// Gravitas — what the page shows of the run of the Gauntlet (expansion 4, part F; the rules: x4f.js). Read by ui/gauntlet-view.js, which asks for:
//   strip(T, S)   the small fixed place in the strip: the rival, the Year, and what else lasts (a hardship, a load, a price still owed, a bet), each to be read again by hovering
//   sign(s)       the sign of a step of ours in the strip
//   fight(M, S)   what stands on the sheet of a fight beside the rest · win(e) what a win gives, for the effects of this part · start(M) the Year and the hardship on the first sheet of a stretch
//   says(S)       what of all this counts in the fight that is under way, as sentences · modal(M, S, api) the sheets of this part (M.g begins with 'r4-')
//   opts(o)       what a new run is handed: the pairs of the last runs, and the one who came before · ended(S) keeps the record of a run that is over · wake(S, data) a run is handed to the page: the enemies that belong to this run alone are put where the page looks for them
(function (root) {
'use strict';
const K = root.Kit; if (!K) return; const esc = K.esc, X4 = () => root.X4F, F = () => root.Fight, D = () => root.Run.D;
const add = (id, d, tone) => { if (!K.kinds[id]) K.kinds[id] = [d, tone]; };
add('rival', 'M4 3.5l7 7.4-1.6 1.6-6.9-6zM20 3.5l-7 7.4 1.6 1.6 6.9-6zM8.6 13.3l2.1 2.1-3.4 3.3 1.3 1.3-1.7 1.6-4.3-4.3 1.6-1.6 1.2 1.1zM15.4 13.3l-2.1 2.1 3.4 3.3-1.3 1.3 1.7 1.6 4.3-4.3-1.6-1.6-1.2 1.1z', 'foe');
add('back', { d: 'M9 4L4 9l5 5M4.5 9H14a5.5 5.5 0 0 1 0 11H8', line: 2.2 }, 'foe'); add('friend', { d: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16.5 11.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM2.5 20c.4-3.6 2.4-5.8 5.5-5.8s5.1 2.2 5.5 5.800M15.5 14.600c3.2-.4 5.4 1.7 5.9 5.4', line: 1.9 }, 'aid');
add('load', { d: 'M9 6.500C7 4.5 8.5 3 10 4c1.2-1.6 2.8-1.6 4 0 1.5-1 3 .5 1 2.500M9 6.500h6c3 3 5 6.5 5 9.5 0 3-2.5 4.5-8 4.500S4 19 4 16c0-3 2-6.5 5-9.500z', line: 1.9 }, 'gain'); add('before', 'M6 21V9.500a6 6 0 0 1 12 0V21h-2.300V9.500a3.7 3.7 0 0 0-7.4 0V21zM4 19h16v2.200H4zM10.9 10h2.200v2h1.700v1.900h-1.700v3.600h-2.200v-3.600H9.200V12h1.700z', 'foe');
add('year', 'M12 2.500a9.5 9.5 0 1 0 9.5 9.500c0-.6-.1-1.2-.2-1.800A7 7 0 0 1 13.8 2.700c-.6-.1-1.2-.2-1.8-.2z', 'calm'); add('hardship', 'M12 2.500L22 20.500H2zM11 9v5.500h2V9zM11 16.300v2h2v-2z', 'foe'); add('debt', { d: 'M12 4v16M6 20h12M4.5 7.500h15M4.5 7.500L2 14h5zM19.5 7.500L17 14h5z', line: 1.8 }, 'calm'); add('bet', { d: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', line: 1.8 }, 'gain'); add('ripe', { d: 'M12 21V10M12 13c-4 0-6.5-2-6.5-6C9.5 7 12 9 12 13zM12 10c0-3.5 2-5.5 6-5.5 0 4-2 6-6 6z', line: 1.9 }, 'gain');
const name = id => (F().CARDS[id] || { name: id }).name, FROM = { left: 'you left it', begin: 'you left it at the beginning', yours: 'learned from you' }, plain = t => String(t || '').replace(/\*\*/g, '');
const lines = t => String(t || '').split('\n').map(x => `<p>${K.rich(x)}</p>`).join(''), rules = t => String(t || '').split('\n');

// ---- the strip ----
function rivalCell(r) { const tip = r.dead ? { h: r.name, k: 'Your rival', t: 'Beaten for good.' } : { h: r.name, k: 'Your rival for the whole run', t: [r.line, r.rule].concat(r.deck.length ? `${r.by}’s deck, beside the old cards: ${r.deck.map(c => `**${name(c.id)}**` + (FROM[c.from] ? ` (${FROM[c.from]})` : '')).join(', ')}.` : [], r.wants ? `Of the cards before you, ${r.by} wants **${name(r.wants)}**. If you do not take it, ${r.by} has it.` : [], r.took ? `${r.by} took **${name(r.took)}**.` : []) };
  const now = r.dead ? 'beaten' : r.wants ? `wants <em>${esc(name(r.wants))}</em>` : r.took ? `has <em>${esc(name(r.took))}</em>` : r.met ? `met ${r.met === 1 ? 'once' : 'twice'}` : 'not met yet';
  return `<div class="grival${r.wants ? ' wants' : ''}${r.dead ? ' gone' : ''}"${K.tip(tip)}>${K.plate('foe', r.foe, 36, 46)}<div><span class="t-label">${esc(r.by)}</span><small>${now}</small></div></div>`; }
const cell = (kind, tip, n) => `<span class="gr4"${K.tip(tip)}>${K.kind(kind)}${n ? `<i>${n}</i>` : ''}</span>`;
function strip(T) { const R = T.run; if (!R) return ''; const l = [];
  if (R.year) l.push(cell('year', { h: R.year.name, k: 'The Year', t: rules(R.year.rule).concat(R.year.turns ? 'It turns into another after the third lord.' : []), foot: R.year.line }));
  for (const h of R.hard || []) l.push(cell('hardship', { h: h.name, k: 'A hardship, until it is lifted', t: rules(h.rule).concat(`To lift it: ${h.deed.replace(/^./, c => c.toLowerCase())}${h.need > 1 ? ` (${h.done} of ${h.need})` : ''}`) }));
  for (const x of R.loads || []) l.push(cell('load', { h: x.name, k: 'You carry this', t: [`It pays after ${x.left === 1 ? 'the next lord' : `${x.left} more lords`}, if you still have it.`, x.gives] }));
  for (const d of R.debts || []) l.push(cell('debt', { h: d.name, k: 'What you still owe', t: [d.price] }));
  for (const x of R.ripe || []) l.push(cell('ripe', { h: name(x.id), k: 'A card that is not finished', t: [`Played ${x.n} of ${x.of} times. Then it becomes ${name(x.to)}.`] }, `${x.n}/${x.of}`));
  if (R.bet) l.push(cell('bet', { h: R.bet.name, k: 'Your bet', t: [R.bet.ask] }));
  return R.rival || l.length ? `<div class="grun">${R.rival ? rivalCell(R.rival) : ''}${l.length ? `<div class="gr4s${l.length > 2 ? ' many' : ''}">${l.join('')}</div>` : ''}</div>` : ''; }
const sign = s => s.r4 && K.kinds[s.r4] ? s.r4 : null;

// ---- the sheets that are there already ----
const minis = (l, S, side) => `<div class="gminis">${l.map(c => K.mini(typeof c === 'string' ? { id: c } : { id: c.id, up: c.up }, S, side ? { side } : {})).join('')}</div>`;
function fight(M, S) { const r = M.r4; if (!r || !r.deck || !r.deck.length) return ''; return `<div class="gdeck"><span class="t-label">${r.rival ? `In ${esc(r.by)}’s deck, beside the old cards` : 'The deck of that day'}</span>${minis(r.deck, S, 'foe')}</div>`; }
function win(e) { if (e[0] === 'r4deck') return `<span>${K.icon('card')} ${e[1].n > 1 ? `1 of ${e[1].n}` : 'One of the'} ${e[1].up ? 'upgraded ' : ''}cards out of ${esc(e[1].of)}’s deck</span>`; if (e[0] === 'r4grave') return `${e[1].cards ? `<span>${K.icon('card')} ${e[1].cards > 1 ? `1 of ${e[1].cards} cards` : 'A card'} of that deck</span>` : ''}${e[1].gear ? `<span>${K.icon('hand')} ${e[1].gear > 1 ? '1 of 2 pieces' : 'A piece'} of that gear</span>` : ''}`; return null; }
function start(M) { const y = M.year, h = M.hard; return (y ? `<div class="gterm year"><span class="t-label">${K.kind('year')}${y.turns ? 'The Year has turned: ' : /Year/.test(y.name) ? '' : 'The Year: '}${esc(y.name)}</span><p class="fl">${esc(y.line)}</p>${lines(y.rule)}</div>` : '') + (h ? `<div class="gterm"><span class="t-label">${K.kind('hardship')}A hardship: ${esc(h.name)}</span>${lines(h.rule)}<p><b>To lift it:</b> ${K.rich(h.deed.replace(/^./, c => c.toLowerCase()))}</p></div>` : ''); }
function says(S) { const x = X4(), l = []; if (!x || !S || !S.g || !S.g.r4) return l; const T = (S.fight || {}).terms || {}, y = x.yearOf(S), DATA = root.X4FData; if (y) l.push(`${DATA.YEARS[y].name}: ${DATA.YEARS[y].rule.split('\n').join('. ')}.`); for (const h of x.hards(S)) l.push(`${DATA.HARDSHIPS[h.id].name}: ${DATA.HARDSHIPS[h.id].rule}.`); if (T.quits) l.push(`The fight is over when the enemy has a quarter of all Health left.`); const b = x.betNow(S), s = S.g.steps[S.g.at] || {}; if (b && s.k === 'lord') l.push(`Your bet: ${root.Gauntlet.strip(S).run.bet.ask}.`); return l.map(t => plain(t).replace(/\[([^\]]+)\]/g, '$1')); }
const title = S => { const x = X4(), y = x && S && S.g && x.yearOf(S); return y ? root.X4FData.YEARS[y].name : null; };

// ---- the sheets of the run: what you choose from stands side by side, each a rectangle with its own button. All of one row are of one height, and nothing moves after a click ----
const box = (j, h, body, label, o) => `<section class="r4box${o && o.cls ? ' ' + o.cls : ''}">${h}<div class="r4body">${body}</div><div class="foot">${K.btn(label, { attrs: `data-do="choose:${j}"`, off: o && o.off })}</div></section>`;
const head = (M, face, extra) => `<header class="r4head">${face || ''}<div><span class="t-label">${esc(M.from)}</span><h3>${esc(M.title)}</h3><p>${K.rich(M.text)}</p></div>${extra || ''}</header>`;
const none = (M, j) => `<div class="r4none">${K.btn(M.options[j].label, { quiet: true, attrs: `data-do="choose:${j}"` })}</div>`;
const card = (id, S, z) => `<span class="gc" style="--z:${z}">${K.card({ id }, S)}</span>`;
const SHEETS = {
  'r4-begin': (M, S) => head(M) + `<div class="r4row n3">${M.ways.map((w, j) => box(j, `<h4>${esc(w.name)}</h4><span class="t-label sch">${w.cards.map(id => F().CARDS[id].school).filter((x, i, l) => l.indexOf(x) === i).map(s => `<span class="${S.me.schools.includes(s) ? 'own' : ''}">${esc((D().schools[s] || {}).name || s)}</span>`).join(' · ')}</span>`,
    w.cards.map(id => `<div class="r4card">${K.mini({ id }, S)}<p>${K.lines(F().text ? F().text({ id, uid: -1 }, S) : F().CARDS[id].text, { tips: true })}</p></div>`).join('') + `<p class="r4out">In place of ${Object.entries(w.out).filter(([, n]) => n).map(([k, n]) => `<b>${n}</b> ${k === 'strike' ? 'Strike' : 'Guard'}${n > 1 ? 's' : ''}`).join(' and ')}</p>`, 'Begin with this')).join('')}</div>`,
  'r4-meet': (M, S) => head(M, K.plate('foe', M.foe, 92, 118)) + `<div class="r4row n3">${[
    box(0, `<h4>A warning</h4>`, `<span class="gsign">${K.icon('sight')}</span><p>${K.rich(M.options[0].hint)}</p>`, 'Ask about the lord'),
    box(1, `<h4>A card</h4>`, M.card ? card(M.card, S, .72) : `<span class="gsign">${K.icon('card')}</span><p>${esc(M.options[1].off || '')}</p>`, 'Take the card', { off: !!M.options[1].off }),
    box(2, `<h4>A companion</h4>`, `<span class="gsign">${K.kind('friend')}</span><p>${K.rich(M.options[2].hint.replace(/: [^:]*$/, '.'))}</p>${minis(M.cards, S)}`, esc(M.options[2].label))].join('')}</div>`,
  'r4-load': (M, S) => head(M) + `<div class="r4row n2">${M.ways.map((w, j) => box(j, `<h4>${esc(w.who)}</h4><p class="fl">${esc(w.asks)}</p>`, `<div class="r4load">${card(w.id, S, .86)}<div><span class="t-label">Where it belongs</span><p>${w.after === 1 ? 'Beyond the next lord' : 'Beyond the second lord from here'}</p><span class="t-label good">What it pays</span>${lines(w.gives)}</div></div>`, esc(M.options[j].label))).join('')}</div>${none(M, 2)}`,
  'r4-bargain': (M, S) => head(M) + `<div class="r4row n2">${M.ways.map((w, j) => box(j, `<h4>${esc(w.name)}</h4><p class="fl">${esc(w.who)}</p>`, `<div class="gterm good"><span class="t-label">You get now</span>${lines(w.gives)}</div><div class="gterm"><span class="t-label">The price, later</span>${lines(w.price)}</div>`, 'Agree')).join('')}</div>${none(M, 2)}`,
  'r4-bet': (M, S) => head(M, K.plate('foe', M.foe, 92, 118)) + `<div class="r4row n3">${M.ways.map((w, j) => box(j, `<h4>${esc(w.name)}</h4>`, `<p class="r4ask">${K.rich(w.ask)}</p><div class="gterm good"><span class="t-label">If you win the bet</span>${lines(w.win)}</div><div class="gterm"><span class="t-label">If you lose it</span>${lines(w.lose)}</div>`, 'Bet on this')).join('')}</div>${none(M, 3)}` };
function modal(M, S, api) { const f = SHEETS[M.g]; if (!f) return null; return api.sheet(`event gfight r4sheet of-${M.g}`, f(M, S)); }

// ---- what the page keeps between two runs: the pairs of rival and Year of the last nine runs, and the record of the last character who died in the Gauntlet ----
const PAST = 'gravitas-gauntlet-past', DEAD = 'gravitas-gauntlet-before', read = k => { try { return JSON.parse(root.localStorage.getItem(k)); } catch (e) { return null; } }, write = (k, x) => { try { root.localStorage.setItem(k, JSON.stringify(x)); } catch (e) { /* no storage here */ } };
const opts = o => Object.assign({}, o, { past: (l => Array.isArray(l) ? l.slice(-9) : [])(read(PAST)), before: read(DEAD) });
function begun(S) { const R = S && S.g && S.g.r4; if (!R || R.pair == null) return; const l = read(PAST); write(PAST, (Array.isArray(l) ? l : []).concat(R.pair).slice(-9)); }
function ended(S) { const R = S && S.g && S.g.r4; if (!R || !S.over || R.kept) return; R.kept = true; const x = X4() && X4().recordOf(S); if (x) write(DEAD, x); else if (R.before && R.before.met) { try { root.localStorage.removeItem(DEAD); } catch (e) { /* no storage here */ } } }
// A run that is handed to the page may stand in the middle of a fight with somebody whose plan belongs to this run
function wake(S, data) { const R = S && S.g && S.g.r4, x = X4(); if (!R || !x) return; if (R.before) { const E = x.stand(R.before); if (data && data.foes && data.foes[x.BEFORE] !== E) Object.defineProperty(data.foes, x.BEFORE, { value: E, enumerable: false, configurable: true, writable: true }); const P = (root.GRAVITAS_FINAL || {}).pictures, h = P && P['hero/' + R.before.hero]; if (h) P['enemy/' + x.BEFORE] = h; } if (S.fight && root.Fight.lend) root.Fight.lend(S.fight.foe.id, S.fight.terms); }
root.X4FView = { strip, sign, fight, win, start, says, title, modal, opts, begun, ended, wake };
})(typeof self !== 'undefined' ? self : this);
