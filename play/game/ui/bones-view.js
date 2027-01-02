// Gravitas — The Bones: how the row of bones beside the Effort is drawn, and how a throw is seen. Global `BonesView`.
// Everything the look needs comes in one plain object, and nothing here reads the fight: the picture of a bone and its movement can be changed in this file alone.
//   html(o)      the row. o: { bones: [bone, ..], name: 'Venus' | 'Dogs' | '', sum: 14, count: 61 or null, of: 99, stake: { text, won } or null, tips: { name, sum, count } (attributes, all may be left out) }
//                bone: { id, n: the number that stands beside it (7 for a split bone), sides: [the side that lies up, and for a split bone both], spent: it has been used this round, lit: the card under the pointer
//                would use it, or it is the one a question is about, can: it may be clicked now, sel: it is marked as part of an answer, keep: it is not thrown again next round, split, temp: for this round alone,
//                hid: it has not been thrown yet, attrs: what the page hangs on it (what a click does, and its note) }
//   size(o)      { w, h } of that row at its own measure. Rows of more than `WIDE` bones are drawn closer. MOST is as many as there can ever be (Fight.RULES.bonesMost)
//   dice(l)      a small row of bones that only shows numbers, for a button or a mark
//   move(row, e, R)   plays one event of the fight on a row that already shows what came of it, and gives back a promise that ends with it. e: 'bones' { how, l: [{ id, n }] } thrown · 'boneturn' { l: [{ id, from, to, turned }] } · 'boneoff' { id, n } ·
//                'bonekeep' and 'bonesplit' { id } · 'venus' · 'dogs'. R.run(node, frames, options) moves a node and waits for it, R.anim the same without waiting, R.wait(ms) waits
(function (root) { 'use strict';
  const WIDE = 5, MOST = 8, W = { bone: 32, num: 14, two: 30, gap: 13, name: 78, sum: 44, count: 76, h: 42 }, SLIM = { bone: 24, num: 12, two: 26, gap: 8, name: 76, sum: 40, count: 68, h: 42 };
  // ---- a knucklebone has four sides it can lie on: two broad ones (3 and 4, which lie opposite each other) and two narrow ones (1 and 6) ----
  const BROAD = 'M13 8C20 0 30 3 35 10 40 3 50 0 57 8 66 17 63 30 55 37 51 41 51 47 55 51 64 59 66 72 57 80 50 87 40 84 35 78 30 84 20 87 13 80 4 72 6 59 15 51 19 47 19 41 15 37 7 30 4 17 13 8Z',
    NARROW = 'M22 6C36 -1 52 5 53 20 54 31 45 35 45 44 45 53 55 57 54 69 53 83 35 88 23 80 12 73 14 61 21 54 27 48 26 41 20 35 11 26 11 13 22 6Z';
  const line = (d, o, w) => `<path d="${d}" fill="none" stroke="#4f3a1b" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round"/>`, pit = d => `<path d="${d}" fill="#4f3a1b" fill-opacity=".62"/>`;
  const SIDE = {
    1: pit('M30 22C40 18 46 24 40 33 34 41 34 48 40 55 45 63 38 70 29 65 25 52 24 36 30 22Z'),
    3: pit('M26 30C30 26 40 26 44 30 47 36 47 52 44 58 40 62 30 62 26 58 23 52 23 36 26 30Z') + line('M35 11C34 16 35 21 35 26M35 62C35 67 36 72 35 77M10 20C13 26 17 31 21 35M10 69C13 62 17 57 21 53', .6, 2),
    4: line('M35 12V76', .35, 2.4) + line('M29 14C26 28 24 36 24 44S26 62 29 75M12 22C16 30 19 36 19 44S16 60 12 67', .65, 2.2),
    6: line('M28 14C40 12 46 20 40 30 33 42 35 48 41 56 46 66 38 74 27 72', .75, 2.6) + line('M33 20C38 20 39 25 36 30', .55, 2) };
  const DEFS = '<defs><linearGradient id="kbv-i" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#f7eed6"/><stop offset=".45" stop-color="#dcc798"/><stop offset="1" stop-color="#8d7148"/></linearGradient><linearGradient id="kbv-g" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#f3d9a0"/><stop offset=".5" stop-color="#c99f5b"/><stop offset="1" stop-color="#704f26"/></linearGradient><linearGradient id="kbv-d" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#3a3d43"/><stop offset="1" stop-color="#1b1d21"/></linearGradient>'
    + `<clipPath id="kbv-3"><path d="${BROAD}"/></clipPath><clipPath id="kbv-1"><path d="${NARROW}"/></clipPath></defs>`;
  const HATCH = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `M${38 + i * 3.6} ${90 - i * 4}L${62 + i * 1.6} ${50 - i * 7}`).join('');
  // side: 1, 3, 4, 6 or 'split' (both narrow sides at once: a crack runs through it)
  function pic(side, o = {}) { const sp = side === 'split', broad = side === 3 || side === 4, d = broad ? BROAD : NARROW;
    return `<svg viewBox="0 0 70 88" aria-hidden="true">${DEFS}<path d="${d}" fill="#000" opacity=".5" transform="translate(3 5)"/><path class="bd" d="${d}" fill="url(#kbv-${o.spent ? 'd' : sp ? 'g' : 'i'})" stroke="#08090b" stroke-width="2.800"/>${o.spent ? '' : `<g clip-path="url(#kbv-${broad ? 3 : 1})">${sp ? SIDE[1] + line('M14 40L26 46 33 38 41 47 54 41', .95, 3) : SIDE[side] || ''}<path d="${HATCH}" fill="none" stroke="#4a3517" stroke-opacity=".5" stroke-width="1.300"/></g>`}<path class="ed" d="${d}" fill="none" stroke="${o.spent ? '#454b54' : '#fff6dc'}" stroke-opacity=".4" stroke-width="1.200"/></svg>`; }
  const cls = b => ['kb-bone', b.spent && 'off', b.lit && 'lit', b.can && 'can', b.sel && 'sel', b.keep && 'keep', b.split && 'split', b.temp && 'temp', b.hid && 'hid'].filter(Boolean).join(' ');
  const lies = b => b.split ? 'split' : b.sides ? b.sides[0] : b.n, shows = b => b.hid ? '' : b.split ? b.sides.slice().sort((x, y) => x - y).join('<i>/</i>') : lies(b);
  const bone = b => `<button type="button" class="${cls(b)}" data-kb="${b.id}"${b.can ? '' : ' tabindex="-1"'} aria-label="${b.hid ? 'A bone' : b.spent ? 'A bone you have spent' : `A bone that shows ${b.split ? b.sides.join(' and ') : b.n}`}"${b.attrs || ''}>${pic(lies(b), b)}<b>${shows(b)}</b></button>`;
  const html = o => { const t = o.tips || {}, slim = o.bones.length > WIDE; return `<div class="kb-row${slim ? ' slim' : ''}${o.choose ? ' choose' : ''}"><span class="t-label kb-nm${o.name ? ' ' + o.name.toLowerCase() : ''}"${t.name || ''}>${o.name || 'Bones'}</span><span class="kb-line">${o.bones.map(bone).join('')}</span>${o.sum == null ? '' : `<span class="sum"${t.sum || ''}>${o.sum}</span>`}${o.count == null ? '' : `<span class="cnt"${t.count || ''}><b>${o.count}</b>/${o.of}</span>`}${o.stake ? `<span class="stake${o.stake.won == null ? '' : o.stake.won ? ' won' : ' lost'}">${o.stake.text}</span>` : ''}</div>`; };
  const size = o => { const m = o.bones.length > WIDE ? SLIM : W; return { w: m.name + o.bones.reduce((w, b) => w + m.bone + (b.split ? m.two : m.num) + m.gap, 0) + (o.sum == null ? 0 : m.sum) + (o.count == null ? 0 : m.count), h: m.h }; };
  const dice = l => `<span class="kb-dice">${l.map(n => `<i>${pic(n)}<b>${n}</b></i>`).join('')}</span>`;
  // ---- how it moves. A throw: the bones fly out of the hand in a low arc, tumble, strike the board one after another, spring up once and lie still; only then does each number stand beside its bone.
  // A bone that is turned hops and lands on its other side; a spent one is lifted and put down dark ----
  const pop = (R, n, delay) => R.anim(n, [{ opacity: 0, transform: 'scale(1.500)' }, { opacity: 1, transform: 'none' }], { duration: 130, delay, fill: 'backwards', easing: 'ease-out' });
  const FLY = [620, 560, 600, 540, 610, 570, 590, 550], HIGH = [64, 50, 72, 56, 60, 68, 52, 62], SPIN = [-560, 470, -430, 590, -500, 440, -610, 480], STEP = 75;   // no two bones fly alike, and the same place always flies the same way
  function cast(R, n, i, place) { const s = n.querySelector('svg'), t = n.querySelector('b'), from = -(150 + place * 46), h = HIGH[i % 8], r = SPIN[i % 8], ms = FLY[i % 8], at = i * STEP, lean = r > 0 ? 1 : -1;
    R.anim(s, [{ transform: `translate(${from}px, 44px) rotate(${r}deg) scale(.800)`, opacity: 0, easing: 'cubic-bezier(.2,.7,.5,1)' },
      { transform: `translate(${from * .62}px, ${-h * .75}px) rotate(${r * .66}deg) scale(1.120, .500)`, opacity: 1, offset: .2 },
      { transform: `translate(${from * .34}px, ${-h}px) rotate(${r * .4}deg) scale(1.140, 1.080)`, offset: .36, easing: 'cubic-bezier(.5,0,.9,.6)' },
      { transform: `translate(${from * .12}px, ${-h * .45}px) rotate(${r * .17}deg) scale(1.060, .480)`, offset: .5 },
      { transform: `translate(-9px, 2px) rotate(${lean * 26}deg) scale(1.080, .900)`, offset: .62, easing: 'ease-out' },
      { transform: `translate(-3px, -13px) rotate(${lean * -14}deg)`, offset: .76, easing: 'ease-in' },
      { transform: `translate(1px, 1px) rotate(${lean * 5}deg) scale(1.040, .960)`, offset: .9 }, { transform: 'none', opacity: 1 }], { duration: ms, delay: at, fill: 'backwards' });
    pop(R, t, at + ms * .88); return at + ms; }
  async function move(row, e, R) { const at = id => row && row.querySelector(`[data-kb="${id}"]`), some = l => l.map(x => at(x.id)).filter(Boolean); if (!row) return;
    const place = n => Array.prototype.indexOf.call(n.parentNode.children, n);
    if (e.t === 'bones' && (e.how === 'round' || e.how === 'again' || e.how === 'more')) { const l = some(e.l), ends = l.map((n, i) => cast(R, n, i, place(n))); return R.wait(l.length ? Math.max(...ends) + 40 : 0); }
    if (e.t === 'boneturn') { some(e.l).forEach((n, i) => { R.anim(n.querySelector('svg'), [{ transform: 'translateY(-3px) scale(1, .060)' }, { transform: 'translateY(-15px) scale(1.060, .700) rotate(9deg)', offset: .35 }, { transform: 'translateY(0) scale(1.040, .950) rotate(-4deg)', offset: .75 }, { transform: 'none' }], { duration: 250, delay: i * 50, fill: 'backwards' }); pop(R, n.querySelector('b'), i * 50 + 140); }); return R.wait(260 + 50 * (e.l.length - 1)); }
    if (e.t === 'boneoff') { const n = at(e.id); if (n) R.anim(n.querySelector('svg'), [{ transform: 'translateY(-9px) scale(1.080)' }, { transform: 'none' }], { duration: 150, easing: 'ease-in' }); return R.wait(90); }
    if (e.t === 'bonekeep' || e.t === 'bonesplit') { const n = at(e.id); if (n) R.anim(n.querySelector('svg'), [{ transform: 'none' }, { transform: 'scale(1.140)', offset: .4 }, { transform: 'none' }], { duration: 180 }); return R.wait(150); }
    if (e.t === 'venus' || e.t === 'dogs') { const n = row.querySelector('.kb-nm'); if (n) R.anim(n, [{ transform: 'scale(1.200)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); return R.wait(180); } }
  const api = { html, size, dice, move, pic, WIDE, MOST };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BonesView = api;
})(typeof self !== 'undefined' ? self : this);
