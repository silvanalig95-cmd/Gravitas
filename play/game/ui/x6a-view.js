// Gravitas — what the page shows of the people and things of the Journey in the Gauntlet (expansion 6, part A; the rules: x6a.js). Read by ui/gauntlet-view.js, which asks for:
//   today(M, off)     the day of a market, in a line under its name · band(M, off, v) a day that offers something, and a stranger beside the market, each with what they offer · modal(M, v, laid) the sheets of somebody who waits (M.g begins with 'g6-'), and what came of them
//   ways(M, laid)     the ways around a fight with somebody who is after you
//   lay(v)            once: what gear, followers, and traits say here, where their own words speak of the map (data/x6a.js, KIT)
(function (root) {
'use strict';
const K = root.Kit, R = root.Run, G = root.Gauntlet, X = G && G.X6A; if (!K || !X) return; const esc = K.esc, D = () => R.D;
if (!K.icons.g6lord && typeof K.kinds.lord[0] === 'string') K.icons.g6lord = `<path fill="currentColor" fill-rule="evenodd" stroke="none" d="${K.kinds.lord[0]}"/>`;   // the lord, as a tile

// whoever has a picture of their own is shown with it, else the figure that stands for them
const face = o => o.who && K.final('figure/' + o.who) ? o.who : o.stand || o.who, withFace = (M, f) => { const was = M.who, n = M.stand && M.stand.indexOf('/') > 0 ? null : face(M); M.who = n; try { let h = f(); if (!n && M.stand) { const s = K.scene(M.stand); if (s) h = h.replace(/(<div class="rv-sheet [^"]*">)/, (_, a) => a + s); } return h; } finally { M.who = was; } };
const small = (o, w, h) => { const f = face(o); return f ? K.plate('figure', f, w, h) : `<span class="gsort">${K.kind('stranger', 'big')}</span>`; }, marked = (o, w, h) => K.trade('stranger', face(o) ? small(o, w, h) : '').replace('k-who t-', 'k-who flat t-');   // with the sign at the foot of the picture

// ---- a market: its day above those who stand there, and a stranger beside them ----
const mine = (off, k) => off.map((o, j) => [o, j]).filter(([o]) => o.x6 === k), drawn = (l, v) => `<div class="g6offers n${Math.min(4, l.length)}">${l.map(([o, j]) => v.offer(o, j)).join('')}</div>`;
// a day that only has a rule stands in one line under the name of the market. One that offers something has a band of its own
const today = (M, off) => M.day && !mine(off, 'day').length ? `<p class="text g6today"><b>${esc(M.day.name)}.</b> <i>${esc(M.day.line)}</i>${M.day.does ? ' ' + M.day.does.split('\n').map(x => K.rich(x)).join(' · ') : ''}</p>` : '';
function band(M, off, v) { const d = M.day, s = M.stranger, a = mine(off, 'day'), b = mine(off, 'stranger');
  return (d && a.length ? `<section class="g6band day"><header><span class="gsort">${K.kind('today', 'big')}</span><div><span class="t-label">Today</span><h4>${esc(d.name)}</h4><p class="fl">${esc(d.line)}</p>${d.does ? K.lines(d.does, { tips: true }) : ''}</div></header>${drawn(a, v)}</section>` : '')
    + (s ? `<section class="g6band who"><header>${marked(s, 66, 70)}<div><span class="t-label">${b.length > 1 ? 'You may choose one' : 'Beside the market'}</span><h4>${esc(s.name)}</h4><p class="fl">${esc(s.line)}</p></div></header>${drawn(b, v)}</section>` : ''); }

// ---- somebody waits ----
const buttons = laid => laid().match(/<button type="button" class="opt[\s\S]*?<\/button>/g) || [];   // the options as the sheet of an event draws them
const MOTTO = M => M.g6 && M.g6.free ? `<p class="g6free">${esc(M.g6.free)}.</p>` : '';
// two on the road: both side by side, each with what they offer
function twoSheet(M, v, laid) { const l = buttons(laid);
  return v.sheet('event gfight gpair g6two', `<header class="gph"><div><span class="t-label">${esc(M.from)}</span><h3>${esc(M.title)}</h3><p>${esc(M.text)}</p></div></header><div class="gtwo">${M.two.map((p, i) => `<section class="g6one1"><header>${K.trade('stranger', face(p) ? small(p, 104, 144) : '')}<div><h4>${esc(p.name)}</h4><p class="fl">${esc(p.line)}</p></div></header><div class="opts">${M.options.map((o, j) => o.by === i ? l[j] : '').join('')}</div></section>`).join('')}</div>
    <div class="foot">${K.btn(M.options[M.options.length - 1].label, { quiet: true, attrs: `data-do="choose:${M.options.length - 1}"` })}</div>`); }
function modal(M, v, laid) { if (M.two) return twoSheet(M, v, laid); let h = withFace(M, laid); if (M.kind === 'event') { const q = (M.voice ? `<p class="g6says">“${esc(M.voice)}”</p>` : '') + MOTTO(M); if (q) h = h.replace(/(<p class="text">[\s\S]*?<\/p>)/, (_, a) => a + q); h = h.replace('rv-sheet event', 'rv-sheet event g6sheet'); } return h; }

// ---- somebody is after you: the ways around the fight stand over the button that begins it ----
const ways = (M, laid) => `<div class="g6ways"><span class="t-label">Or without a fight</span><div class="opts">${buttons(laid).slice(1).join('')}</div></div>`;

// what gear, followers, and traits say while a run of the Gauntlet is on the page
function lay(v) { const here = () => !!(v.S && v.S.g && !(v.S.g.x6 || {}).plain); for (const l of [D().gear, D().followers, D().traits]) for (const id in l) { const T = l[id], own = T.text; if (!own || X.X6.words(own) === own) continue; const mine = X.X6.words(own); Object.defineProperty(T, 'text', { get: () => here() ? mine : own, set() {}, enumerable: true, configurable: true }); } }
root.X6AView = { today, band, modal, ways, lay };
})(typeof self !== 'undefined' ? self : this);
