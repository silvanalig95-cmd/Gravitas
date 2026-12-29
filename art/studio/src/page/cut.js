// Gravitas Art Studio: the edges of a picture, set by hand. The painted original lies large with a box over it: what
// is inside the box is what the game gets. The box always has the shape of its kind of picture, so nothing is
// stretched and nothing more is cut afterwards. app.js holds the rest of the page.
'use strict';

const LEAST_CUT = 64;        // the program takes no smaller part (Frames.LeastByHand)
let cutting = null;          // { id, n, ow, oh, ratio, box: [x, y, w, h], first } while the sheet is open; numbers in pixels of the original

// The largest box of the right shape that lies inside a part of the picture, around the middle of that part.
function boxInside(ratio, x, y, w, h) {
  const bw = Math.min(w, h * ratio), bh = bw / ratio;
  return [x + (w - bw) / 2, y + (h - bh) / 2, bw, bh];
}

// Where a box may lie: inside the picture, and not smaller than the program takes.
function heldInside(c, [x, y, w]) {
  const least = Math.max(LEAST_CUT, LEAST_CUT * c.ratio), most = Math.min(c.ow, c.oh * c.ratio);
  const bw = Math.min(most, Math.max(least, w)), bh = bw / c.ratio;
  return [Math.min(c.ow - bw, Math.max(0, x)), Math.min(c.oh - bh, Math.max(0, y)), bw, bh];
}

// The box in whole pixels, as it is sent: never past the edge of the picture.
function wholeBox(c) {
  const [x, y, w, h] = c.box, l = Math.round(x), t = Math.round(y);
  return [l, t, Math.min(c.ow - l, Math.round(w)), Math.min(c.oh - t, Math.round(h))];
}

// One side or corner is pulled to a point, and the side across stays where it is. For a side, the box grows around the
// middle of the other direction; for a corner, the opposite corner stays.
function pulled(c, from, side, dx, dy) {
  const [x, y, w, h] = from, r = c.ratio, W = side.includes('w'), E = side.includes('e'), N = side.includes('n'), Z = side.includes('s');
  const byWidth = W ? w - dx : E ? w + dx : 0, byHeight = (N ? h - dy : Z ? h + dy : 0) * r;
  let nw = (W || E) && (N || Z) ? Math.max(byWidth, byHeight) : W || E ? byWidth : byHeight;
  // As far as the picture reaches from the side that stays.
  const roomX = W ? x + w : E ? c.ow - x : 2 * Math.min(x + w / 2, c.ow - x - w / 2), roomY = N ? y + h : Z ? c.oh - y : 2 * Math.min(y + h / 2, c.oh - y - h / 2);
  // A side pulled alone may push the box along the other direction, as long as the picture has room there at all.
  const wideX = N || Z ? (W || E ? roomX : c.ow) : roomX, highY = W || E ? (N || Z ? roomY : c.oh) : roomY;
  nw = Math.max(Math.max(LEAST_CUT, LEAST_CUT * r), Math.min(nw, wideX, highY * r));
  const nh = nw / r;
  return heldInside(c, [W ? x + w - nw : E ? x : x + (w - nw) / 2, N ? y + h - nh : Z ? y : y + (h - nh) / 2, nw, nh]);
}

function drawCut() {
  const c = cutting, [x, y, w, h] = wholeBox(c), pc = (n, of) => (100 * n / of) + '%', el = $('#cut');
  const set = (name, l, t, bw, bh) => { const s = $(name, el).style; s.left = pc(l, c.ow); s.top = pc(t, c.oh); s.width = pc(bw, c.ow); s.height = pc(bh, c.oh); };
  set('.cutbox', x, y, w, h);
  set('.o1', 0, 0, c.ow, y); set('.o2', 0, y + h, c.ow, c.oh - y - h); set('.o3', 0, y, x, h); set('.o4', x + w, y, c.ow - x - w, h);
  for (const p of el.querySelectorAll('.cutshow .field')) {
    const img = $('img', p), fw = p.clientWidth, fh = p.clientHeight, k = Math.max(fw / w, fh / h);
    img.style.width = c.ow * k + 'px'; img.style.height = c.oh * k + 'px';
    img.style.left = (fw - w * k) / 2 - x * k + 'px'; img.style.top = (fh - h * k) / 2 - y * k + 'px';
  }
  const off = [['left', x, c.ow], ['right', c.ow - x - w, c.ow], ['top', y, c.oh], ['bottom', c.oh - y - h, c.oh]].filter(o => o[1] > 0).map(o => `${(100 * o[1] / o[2]).toFixed(1).replace('.0', '')}% ${o[0]}`);
  $('#cutsays').innerHTML = `${off.length ? 'Cut off: ' + off.join(', ') + '.' : 'Nothing is cut off.'} The game gets <b>${w} by ${h}</b> pixels of the original's ${c.ow} by ${c.oh}${w < c.shape[0] ? `, brought up to ${c.shape[0]} by ${c.shape[1]}. <span class="look">The smaller the part, the softer the picture.</span>` : w > c.shape[0] ? `, brought down to ${c.shape[0]} by ${c.shape[1]}.` : '.'}`;
  $('#cutYes').disabled = c.set && wholeBox(c).join() === c.first;
}

function closeCut() { const el = $('#cut'); if (el) el.remove(); cutting = null; }

const CUT_ACTS = {
  cutOpen() {
    const f = detail && chosen(detail).f;
    if (!f || !f.hasOriginal || !f.original || !f.kept) return;
    const [ow, oh] = f.original, shape = f.shape || detail.keep, ratio = shape[0] / shape[1];
    cutting = { id: detail.id, n: f.n, ow, oh, shape, ratio, set: f.hand };
    cutting.box = heldInside(cutting, boxInside(ratio, ...f.kept));
    cutting.first = wholeBox(cutting).join();
    const src = `/picture?kind=original&id=${enc(detail.id)}&n=${f.n}&t=${f.t}`;
    const shows = detail.class === 'card' ? [{ w: 230, h: Math.round(230 / ratio), cap: 'On a card' }] : (SHOWN[detail.class] || [{ w: 230, h: Math.round(230 / ratio), cap: 'In the game' }]);
    const el = document.createElement('div');
    el.className = 'cut'; el.id = 'cut';
    el.innerHTML = `<div class="cutstage"><div class="cutpic" style="--w:${ow};--h:${oh}"><img alt="" draggable="false" src="${src}">
        <div class="off o1"></div><div class="off o2"></div><div class="off o3"></div><div class="off o4"></div>
        <div class="cutbox" data-side="move">${['n', 'e', 's', 'w', 'nw', 'ne', 'se', 'sw'].map(s => `<i class="h ${s}" data-side="${s}"></i>`).join('')}</div></div></div>
      <div class="cutside"><h2>${esc(detail.name)}</h2><p>Pull a side or a corner of the box, or move the whole box. What is inside is what the game gets. The box keeps the shape this kind of picture has.</p>
        <p class="quiet">Arrow keys move the box by 1 pixel, with Shift by 10. The plus and minus keys make it larger and smaller. Escape closes this without a change.</p>
        ${shows.map(s => `<div class="cutshow"><div class="field" style="width:${s.w}px;height:${s.h}px"><img alt="" src="${src}"></div><div class="cap">${s.cap}</div></div>`).join('')}
        <p id="cutsays"></p>
        <div class="acts"><button class="btn main" type="button" id="cutYes" data-act="cutYes">Use this part</button><button class="btn" type="button" data-act="cutNo">Cancel</button></div>
        <div class="acts"><button class="linkbtn" type="button" data-act="cutAll">As much of the picture as fits</button></div></div>`;
    document.body.appendChild(el);
    drawCut();
    $('#cutYes').focus({ preventScroll: true });
  },
  cutNo() { closeCut(); },
  cutAll() { cutting.box = boxInside(cutting.ratio, 0, 0, cutting.ow, cutting.oh); drawCut(); },
  async cutYes() {
    const c = cutting;
    $('#cutYes').disabled = true;
    const said = await press('cut', { id: c.id, n: c.n, box: wholeBox(c) });
    if (said.ok) { closeCut(); await readDetail(); } else if (cutting === c) $('#cutYes').disabled = false;
  },
  // The program looks for a frame again, and the edges set by hand are over.
  cutBack() { press('whole', { id: view.open, whole: false, n: shownNow() }); },
};

document.addEventListener('pointerdown', e => {
  const grip = cutting && e.button === 0 && e.target.closest('#cut [data-side]');
  if (!grip) return;
  e.preventDefault();
  const c = cutting, side = grip.dataset.side, from = c.box.slice(), k = c.ow / $('.cutpic').getBoundingClientRect().width, x0 = e.clientX, y0 = e.clientY;
  const move = m => {
    if (cutting !== c) return stop();
    const dx = (m.clientX - x0) * k, dy = (m.clientY - y0) * k;
    c.box = side === 'move' ? heldInside(c, [from[0] + dx, from[1] + dy, from[2]]) : pulled(c, from, side, dx, dy);
    drawCut();
  };
  const stop = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); };
  addEventListener('pointermove', move); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
});

// Before the keys of the page: while the sheet is open, the arrows belong to the box and Escape closes the sheet alone.
document.addEventListener('keydown', e => {
  const c = cutting;
  if (!c || e.altKey || e.ctrlKey || e.metaKey) return;
  const by = e.shiftKey ? 10 : 1, [x, y, w] = c.box, on = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[e.key];
  if (e.key === 'Escape') closeCut();
  else if (on) c.box = heldInside(c, [Math.round(x) + on[0], Math.round(y) + on[1], w]);
  else if (e.key === '+' || e.key === '-') { const nw = w + (e.key === '+' ? 8 : -8); c.box = heldInside(c, [x + (w - nw) / 2, y + (w - nw) / 2 / c.ratio, nw]); }
  else { if (e.key === '/') e.stopImmediatePropagation(); return; }
  e.preventDefault(); e.stopImmediatePropagation();
  if (cutting) drawCut();
}, true);
