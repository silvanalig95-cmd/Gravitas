// Gravitas: the Ordeal on the page. The rules are in ../ordeal.js, every word is in ../data/stories/.
//
//   the plate    small, at the left of the map under your character: what it is called, what to do, how far it is, and the one thing you watch. Select it, and the panel says the rest
//   the panel    at the right, where the map says what a place is, as an event of the road: a scene, a sentence, the choices under one another. No sheet lies over the map
//   the map      a gold flag at each place to go to, and the way to the nearest one
//
// The panel opens by itself where something is asked of you, where a scene comes with a new step, and where an Ordeal begins or ends. Otherwise it stays shut, and only the plate changes.
//
//   OrdealView.make({ R, S, K, esc, ui, sheet, evArt, told, pickRow, away }) → { look(), plate(), panel(), marks(l), act(d), sig(), marksOf() }
(function (root) { 'use strict';
function make({ R, S, K, esc, ui, sheet, evArt, told, pickRow }) {
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, ic = K.icon, rich = t => K.rich(String(t || ''));
  let N = null, key = null, story = null;   // what the rules say now, what the panel last opened for, and the story it stood in
  const bare = t => String(t || '').replace(/\d+/g, '#');
  const keyOf = n => [n.id, n.over ? 'over' : '', bare(n.ask || n.goal), n.choices.map(c => bare(c.say)).join('/')].join('|');
  const read = () => { const s = S(); N = s && s.map && !s.over && R.ordealNow ? R.ordealNow(s) : null; return N; };
  // asked for after each step of the run: does the panel open by itself?
  function look() { const n = read(); if (!n) { ui.od = null; key = null; return; } const k = keyOf(n), first = !!n.id && n.id !== story && !n.over; if (n.holds) ui.od = 'asks';
    if (k === key) { if (ui.od === 'asks' && !n.choices.length && !n.over && !n.passage) ui.od = null; return; }
    key = k; ui.od = n.choices.length || n.over ? 'asks' : first ? 'whole' : n.passage ? 'asks' : null; if (n.id) story = n.id; }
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

  // ---- the panel ----
  const list = (label, l, cls) => l.length ? `<div class="od-l${cls ? ' ' + cls : ''}"><div class="t-label">${label}</div>${l.map(t => `<p>${rich(t)}</p>`).join('')}</div>` : '';
  const passage = p => p ? `<div class="od-pass">${String(p.text).split(/\n+/).map(t => `<p>${esc(t)}</p>`).join('')}${p.source && root.Sources ? root.Sources.below(p.source, p.text, p.original) : ''}</div>` : '';
  function panel() { const n = N; if (!n || !ui.od || busy()) return ''; const whole = ui.od === 'whole' && !n.over, cards = n.choices.length && n.choices.every(c => c.card), art = n.art ? artOf(n.art, 400) : '';
    const head = (label, title, text) => `${art}<div class="ehead"><div><div class="t-label">${label}</div><h3>${esc(title)}</h3>${text}</div></div>`, foot = (t, quiet) => `<div class="foot">${K.btn(t, { quiet, attrs: 'data-do="ordeal:close"' })}</div>`, cls = 'event ordeal' + (art ? ' painted' : '');
    const line = n.line ? `<p class="od-line">${esc(n.line)}</p>` : '', open = !whole || n.choices.length > 0;
    if (n.over) return sheet(cls, `${head('Your Ordeal is over', n.goal, `<p class="text sub">${esc(n.title)}</p>`)}${passage(n.passage)}${list('From now on', n.facts)}${foot('Go on')}`);
    const body = `${passage(n.passage)}${line}${n.ask || n.goal ? `<p class="text od-do">${rich(n.ask || n.goal)}</p>` : ''}`;
    const opts = !cards && n.choices.length ? `<div class="opts side" data-n="${n.choices.length}">${n.choices.map((c, i) => `<button type="button" class="opt${c.off ? ' off' : ''}"${c.off ? ' aria-disabled="true"' : ` data-do="ordeal:do:${i}"`}><span class="otext"><b>${esc(c.say)}</b>${c.does.length ? `<span class="hint">${told(c.does.join('\n'), { tips: false })}</span>` : ''}${c.off ? `<em>${esc(c.off)}</em>` : ''}</span></button>`).join('')}</div>` : '';
    const more = whole ? `${n.ask || n.where.length < 4 ? '' : `<div class="od-l">${where(n.where)}</div>`}${list('What you know', n.facts)}${list('While it lasts', n.rules)}${n.truth ? `<div class="od-l"><div class="t-label">${n.truth.known ? 'You know the answer' : 'What you do not know'}</div><p>${rich(n.truth.ask)}</p><ul>${n.truth.left.map(t => `<li>${rich(t)}</li>`).join('')}</ul></div>` : ''}${n.log.length ? `<div class="od-l log"><div class="t-label">What happened</div>${n.log.slice(-6).reverse().map(l => `<p><span>Day ${l.day}</span> ${rich(l.text)}${l.n ? ` <b class="num ${l.n > 0 ? 'up' : 'down'}">${l.n > 0 ? '+' + l.n : '−' + -l.n}</b>` : ''}</p>`).join('')}</div>` : ''}` : '';
    const first = sheet(cls, `${head('Your Ordeal', n.title, '')}${body}${open ? opts : ''}${more}${n.holds ? '' : foot(n.choices.length ? 'Not now' : 'To the map', true)}`);
    if (!cards) return first;
    // cards to choose from lie on the map beside the panel, as after an event
    return first.replace('<div class="rv-veil">', '<div class="rv-veil spread">').replace(/<\/div>$/, `<div class="rv-sheet result joined"><div class="jparts"><section class="jpart of-cards"><div class="t-label jsub">${esc(n.ask)}</div>${pickRow({ cards: n.choices.map(c => c.card) }, 'ordeal:do')}</section></div></div></div>`); }

  // ---- on the map: a gold flag with the days at each place, and the way to the nearest one ----
  function marks(l) { const n = N, s = S(); if (!n || n.over) return l; const mine = n.where.filter(g => g.site !== s.map.at && g.days != null).map((g, i) => ({ title: n.title, label: g.name, left: g.days, late: false, offer: true, chosen: i === 0, to: g.site, land: null, maybe: null, way: R.wayTo(s, g.site) })); return mine.length ? mine.concat(l.map(p => Object.assign({}, p, { chosen: false }))) : l; }
  function act(d) { const [k, a] = String(d).split(':'); if (k === 'open') { ui.od = 'whole'; return 'draw'; } if (k === 'close') { if (N && N.holds) return null; ui.od = null; return 'draw'; } if (k === 'do') { if (!N || busy() || !R.ordealDo(S(), +a)) return null; return 'did'; } return null; }
  return { look, read, plate, panel, marks, act, sig: () => N ? [N.id, N.where.map(g => g.site + ':' + g.days).join(), ui.od || ''].join('|') : '' }; }

// the stories of the last three runs, so that a new run begins with others
const KEY = 'gravitas.ordeals';
const kept = () => { try { const l = JSON.parse(root.localStorage.getItem(KEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
const recent = () => [...new Set(kept().flatMap(x => x.ids || []))];
function keep(seed, ids) { if (!ids || !ids.length) return; const l = kept(), was = l.find(x => x.seed === seed); if (was && was.ids.join() === ids.join()) return; try { root.localStorage.setItem(KEY, JSON.stringify(l.filter(x => x.seed !== seed).concat({ seed, ids }).slice(-3))); } catch (e) { /* no store: the next run may begin with the same story */ } }
root.OrdealView = { make, recent, keep };
})(typeof self !== 'undefined' ? self : this);
