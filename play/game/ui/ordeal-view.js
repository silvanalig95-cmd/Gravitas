// Gravitas: the Ordeal on the page. The rules are in ../ordeal.js, every word is in ../data/stories/.
//
//   the plate    small, at the left of the map under your character: what it is called, what to do, how far it is, and the one thing you watch. Select it, and the panel says the rest
//   the window   in the middle, over the darkened map, with the picture across it. It opens by itself for what is new, and once: large when an Ordeal is dealt (at the
//                start of a run, when the next one begins, and when you choose between two), smaller for a decision, for a scene you have not read yet, and for the end.
//                What was read does not come again by itself, neither after an event of the Ordeal nor when a run is loaded: S.map.ordeal.read keeps it
//                A decision has no way out of it: it must be answered (the designer, 1 January). Only where none of its choices can be paid, or where a step waits for more, may you go on.
//   the panel    at the right, where the map says what a place is: only when you select the plate. All that is known of the Ordeal, and what is still to choose
//   the map      a gold flag at each place to go to, and the way to the nearest one
//
// EXPANSION 4A: a new step that brings a rule you have not read yet opens the window and shows the rule, so that no rule begins without a word.
//   OrdealView.make({ R, S, K, esc, ui, sheet, evArt, told, pickRow, away }) → { look(), plate(), panel(), marks(l), act(d), sig(), marksOf() }
(function (root) { 'use strict';
function make({ R, S, K, esc, ui, sheet, evArt, told, pickRow, began = () => '' }) {
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, ic = K.icon, rich = t => K.rich(String(t || ''));
  let N = null, key = null, story = null;   // what the rules say now, what the panel last opened for, and the story it stood in
  const bare = t => String(t || '').replace(/\d+/g, '#');
  const isTwo = n => !n.id && n.choices.length > 0 && !n.choices.every(c => c.card);   // you choose between two Ordeals
  let fresh = [];   // EXPANSION 4A: the rules that are new with this step
  const mark = t => { let h = 7; for (const c of bare(t)) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h.toString(36); };   // what was read, in few letters: a scene, or a rule
  const keyOf = n => [n.id, n.over ? 'over' : '', bare(n.ask || n.goal), n.choices.map(c => bare(c.say)).join('/')].join('|');
  const read = () => { const s = S(); N = s && s.map && !s.over && R.ordealNow ? R.ordealNow(s) : null; return N; };
  // asked for after each step of the run: does the panel open by itself?
  // Which Ordeal the large window has shown stands in the run itself, so that it does not come again when a run is taken up later.
  function look() { const n = read(), o = n && S().map.ordeal; if (!n) { ui.od = null; key = null; return; } const k = keyOf(n), first = !!n.id && n.id !== story && !n.over && o.seen !== n.id, two = isTwo(n), asks = n.choices.length > 0; if (n.holds && ui.od !== 'new') ui.od = two ? 'new' : 'asks';
    if (k === key) { if (ui.od === 'asks' && !n.choices.length && !n.over && !n.passage) ui.od = null; return; }
    // EXPANSION 4A: what is new among the rules; after a decision it is still new, for it was not shown there
    // a run from before this was kept: what stands now has been read
    const rules = n.rules || [], all = rules.map(mark).concat(n.passage ? [mark(n.passage.text)] : []); if (first) o.read = []; else if (!o.read) o.read = asks || n.over ? [] : all;
    const unread = t => !o.read.includes(mark(t)), scene = !!n.passage && unread(n.passage.text); fresh = first || asks || n.over ? [] : rules.filter(unread);
    key = k; ui.od = first || two ? 'new' : asks || n.over ? 'asks' : scene || fresh.length ? 'asks' : null; if (n.id) story = n.id; if (first) o.seen = n.id;
    // a decision shows its scene and not the rules, so a rule that comes with it is told at the next step
    for (const m of asks ? all.slice(rules.length) : all) if (!o.read.includes(m)) o.read.push(m); }
  const busy = () => { const s = S(); return !!(s.modal || s.pending || s.fight || ui.moving || ui.fault); };

  // ---- the one thing you watch, in a few words ----
  function measure(m) { if (!m) return ''; const n = x => `<b class="num">${x}</b>`;
    if (m.form === 'scales') return `<span class="od-m">${ic('law')}<span>${esc(m.sides[0])} ${n(m.l[0].length)}<i></i>${esc(m.sides[1])} ${n(m.l[1].length)}</span></span>`;
    if (m.form === 'collection') return `<span class="od-m">${ic('card')}<span>${esc(m.name)} ${n(m.n)} ${m.n === 1 ? m.unit : m.unit + 's'}</span></span>`;
    return `<span class="od-m">${ic(m.form === 'person' ? 'body' : 'pile', m.form === 'person' ? 'k-body' : '')}<span>${esc(m.name)} ${n(m.n)}${m.max ? ` of ${n(m.max)}` : ''}</span></span>`; }
  const daysOf = g => g.days == null ? 'no way there now' : g.days === 0 ? 'you are here' : `${plural(g.days, 'day')} away`;
  const where = l => l.map(g => `<span class="od-w">${ic('road')}<span><b>${esc(g.name)}</b>, ${daysOf(g)}</span></span>`).join('');

  // ---- the plate ----
  function plate() { const n = N; if (!n || !n.id && !n.choices.length) return ''; const asks = n.choices.length > 0, art = n.art && artOf(n.art, 128);
    return `<button type="button" class="od-plate${asks ? ' od-asks' : ''}${n.over ? ' over' : ''}" data-do="ordeal:open"><span class="od-pic"><i>${art || `<span class="od-sign">${ic('trait')}</span>`}</i></span>
      <span class="od-t"><span class="t-label">Your Ordeal${n.over ? ' is over' : ''}</span><b class="od-name">${esc(n.over ? n.goal : n.title)}</b>${n.over ? '' : `<span class="od-goal">${rich(n.goal || n.ask)}</span>`}${n.over ? '' : where(n.where.slice(0, 3))}${n.over ? '' : measure(n.measure)}${asks && !n.over ? '<span class="od-you">You have to choose</span>' : ''}</span></button>`; }
  // a picture of the events: the first of those named that has been painted
  const artOf = (id, w) => { for (const x of String(id).split('|')) { const h = evArt(x, w); if (h) return h; } return ''; };

  // ---- the panel and the windows ----
  const list = (label, l, cls) => l.length ? `<div class="od-l${cls ? ' ' + cls : ''}"><div class="t-label">${label}</div>${l.map(t => `<p>${rich(t)}</p>`).join('')}</div>` : '';
  const passage = p => p ? `<div class="od-pass">${String(p.text).split(/\n+/).map((t, i, l) => `<p>${esc(t)}${i === l.length - 1 && p.source && root.Sources ? root.Sources.behind(p.source, p.original) : ''}</p>`).join('')}</div>` : '';
  const optsOf = n => `<div class="opts side" data-n="${n.choices.length}">${n.choices.map((c, i) => `<button type="button" class="opt${c.off ? ' off' : ''}"${c.off ? ' aria-disabled="true"' : ` data-do="ordeal:do:${i}"`}><span class="otext"><b>${esc(c.say)}</b>${c.does.length ? `<span class="hint">${told(c.does.join('\n'), { tips: false })}</span>` : ''}${c.off ? `<em>${esc(c.off)}</em>` : ''}</span></button>`).join('')}</div>`;
  const pic = (art, w) => art && artOf(art, w) || '', cardsOf = n => n.choices.length > 0 && n.choices.every(c => c.card);
  // ---- the large window: an Ordeal is dealt, or you choose between two ----
  // What asks must be answered (the designer, 1 January), so a window with an answer that you can give has no way out. Three things stand in its foot all the same:
  // the town you have come to, which you may enter first; 'later' where a step waits for more; and the way on where nothing can be paid
  function footOf(n, word, bare) { const asks = n.choices.length > 0, st = asks && !n.ask && R.standing ? R.standing(S()) : null, l = [];
    if (st && st.again === 'town') l.push(K.btn(`Enter ${esc(st.name || 'the town')} first`, { quiet: true, attrs: 'data-do="ordeal:visit"' }));
    if (!n.holds) l.push(K.btn(!asks ? word : n.leave === 'later' ? 'Come back with more' : n.ask ? 'Go on' : 'Come back later', { quiet: asks && n.leave === 'later' || word === 'To the map', attrs: 'data-do="ordeal:close"' }));
    return l.length || !bare ? `<div class="foot">${l.join('')}</div>` : ''; }
  function dealt() { const n = N, two = isTwo(n);
    if (two) return `<div class="rv-veil od-veil"><div class="rv-sheet ordeal od-new two"><div class="odn-head"><h2>${esc(n.title)}</h2><p>${rich(n.goal)}</p></div><div class="odn-two">${n.choices.map((c, i) => `<button type="button" class="odn-one" data-do="ordeal:do:${i}"><span class="odn-pic">${pic(c.art, 640)}</span><b>${esc(c.say)}</b><span class="odn-asks">${c.does.map(rich).join(' ')}</span></button>`).join('')}</div><div class="foot"></div></div></div>`;
    const asks = n.choices.length > 0;
    return `<div class="rv-veil od-veil"><div class="rv-sheet ordeal od-new${pic(n.art, 1216) ? '' : ' bare'}"><div class="odn-art">${pic(n.art, 1216)}</div><div class="odn-face"><div class="t-label">Your Ordeal</div><h2>${esc(n.title)}</h2><div class="odn-cols"><div>${passage(n.passage)}</div><div>${n.line ? `<p class="od-line">${esc(n.line)}</p>` : ''}<div class="t-label">What to do</div><p class="od-do">${rich(n.goal || n.ask)}</p>${where(n.where.slice(0, 3))}${!asks && n.rules.length ? `<div class="t-label odn-while">While it lasts</div>${n.rules.map(t => `<p class="odn-rule">${rich(t)}</p>`).join('')}` : ''}${began()}</div></div>${asks ? `${n.goal && n.ask ? `<p class="odn-ask">${rich(n.ask)}</p>` : ''}${optsOf(n)}` : ''}</div>${footOf(n, 'Begin')}</div></div>`; }
  // ---- the window: a decision, a scene, or the end ----
  function asked() { const n = N, art = pic(n.art, 1000), asks = n.choices.length > 0;
    const says = n.over ? list('From now on', n.facts) : asks ? `<p class="odn-ask">${rich(n.ask || n.goal)}</p>${cardsOf(n) ? pickRow({ cards: n.choices.map(c => c.card) }, 'ordeal:do') : optsOf(n)}` : `<div class="t-label odn-next">What to do</div><p class="od-do">${rich(n.goal)}</p>${where(n.where.slice(0, 3))}${fresh.length ? `<div class="t-label odn-while">From now on</div>${fresh.map(t => `<p class="odn-rule">${rich(t)}</p>`).join('')}` : ''}`;
    return `<div class="rv-veil od-veil mid"><div class="rv-sheet ordeal od-new mid${art ? '' : ' bare'}"><div class="odn-art">${art}</div><i class="odn-gap"></i><div class="odn-face"><div class="t-label">Your Ordeal${n.over ? ' is over' : ''}</div><h2>${esc(n.over ? n.goal : n.title)}</h2>${passage(n.passage)}${n.line ? `<p class="od-line">${esc(n.line)}</p>` : ''}${says}</div>${footOf(n, 'Go on')}</div></div>`; }
  // ---- the panel: the Ordeal whole ----
  function panel() { const n = N; if (!n || !ui.od || busy()) return ''; if (ui.od === 'new' && !n.over) return dealt(); if (ui.od !== 'whole' || n.over || cardsOf(n)) return asked(); const art = pic(n.art, 400);
    return sheet('event ordeal' + (art ? ' painted' : ''), `${art}<div class="ehead"><div><div class="t-label">Your Ordeal</div><h3>${esc(n.title)}</h3></div></div>${passage(n.passage)}${n.line ? `<p class="od-line">${esc(n.line)}</p>` : ''}${n.ask || n.goal ? `<p class="text od-do">${rich(n.ask || n.goal)}</p>` : ''}${n.choices.length ? optsOf(n) : ''}${n.ask || n.where.length < 4 ? '' : `<div class="od-l">${where(n.where)}</div>`}${list('What you know', n.facts)}${list('While it lasts', n.rules)}${n.truth ? `<div class="od-l"><div class="t-label">${n.truth.known ? 'You know the answer' : 'What you do not know'}</div><p>${rich(n.truth.ask)}</p><ul>${n.truth.left.map(t => `<li>${rich(t)}</li>`).join('')}</ul></div>` : ''}${n.log.length ? `<div class="od-l log"><div class="t-label">What happened</div>${n.log.slice(-6).reverse().map(l => `<p><span>Day ${l.day}</span> ${rich(l.text)}${l.n ? ` <b class="num ${l.n > 0 ? 'up' : 'down'}">${l.n > 0 ? '+' + l.n : '−' + -l.n}</b>` : ''}</p>`).join('')}</div>` : ''}${footOf(n, 'To the map', true)}`); }

  // ---- on the map: a gold flag with the days at each place, and the way to the nearest one ----
  function marks(l) { const n = N, s = S(); if (!n || n.over) return l; const mine = n.where.filter(g => g.site !== s.map.at && g.days != null).map((g, i) => ({ title: n.title, label: g.name, left: g.days, late: false, offer: true, chosen: i === 0, to: g.site, land: null, maybe: null, way: R.wayTo(s, g.site) })); return mine.length ? mine.concat(l.map(p => Object.assign({}, p, { chosen: false }))) : l; }
  function act(d) { const [k, a] = String(d).split(':'); if (k === 'open') { ui.od = !N || !N.id ? 'new' : N.over || cardsOf(N) ? 'asks' : 'whole'; return 'draw'; } if (k === 'visit') return N && N.choices.length && R.visit(S()) ? 'did' : null; if (k === 'close') { if (N && N.holds) return null; ui.od = null; return 'draw'; } if (k === 'do') { if (!N || busy() || !R.ordealDo(S(), +a)) return null; return 'did'; } return null; }
  return { look, read, plate, panel, marks, act, large: () => !!ui.od && !!N && (ui.od !== 'whole' || N.over || cardsOf(N)), sig: () => N ? [N.id, N.where.map(g => g.site + ':' + g.days).join(), ui.od || ''].join('|') : '' }; }

// the stories of the last three runs, so that a new run begins with others
const KEY = 'gravitas.ordeals';
const kept = () => { try { const l = JSON.parse(root.localStorage.getItem(KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
const recent = () => [...new Set(kept().flatMap(x => x.ids || []))];
function keep(seed, ids) { if (!ids || !ids.length) return; const l = kept(), was = l.find(x => x.seed === seed); if (was && was.ids.join() === ids.join()) return; try { root.localStorage.setItem(KEY, JSON.stringify(l.filter(x => x.seed !== seed).concat({ seed, ids }).slice(-3))); } catch (e) { /* no store: the next run may begin with the same story */ } }
root.OrdealView = { make, recent, keep };
})(typeof self !== 'undefined' ? self : this);
