// Gravitas — the Kettle of The Alembic on the fight screen: the pot seen from above, the places of its ingredients around the button that pours it, the rounds it has stood as a ring of embers outside.
//   KettleView.kettleHtml(o)   the plate as HTML, from one plain object and nothing else
//   KettleView.kettleSize(W, alone)   how wide it is on a screen W wide: { w }. alone: no Rite, no Ally, no form, no companion with cards stands in the same column
// o = { places: [{ k: 'herb' | 'salt' | 'ash', now: 7 } or null, ..]   4, 5, or 6 places; now: what that ingredient counts for if it were poured now
//       stood: 2, most: 4           the rounds the brew has stood, as far as they count, and the most that counts
//       out: { guard: 7, hit: 7, hex: 4 }   what a Pour would do now (0 is left out)
//       cost: 1, can: true, why: ''         the Pour beside your character: what it costs, whether it can be done, and why not
//       key: 'P', wait: false               the key that pours; wait: something else plays, the button is quiet
//       notes: [{ i: 'pour', t: 'Next round: 14' }]   short lines under the totals: what is bound to happen (a brew that takes effect again, a pot that pours by itself)
//       tips: { head, stood, places: [..], out, pour }   what the pointer says over each part, as finished attributes (Kit.tip), each may be missing }
// The view that hands it in is ui/fight-view.js, the block EXPANSION 5b. What is pressed is data-do="pour". Classes that the view sets on the plate: would (the pointer is on a Pour), act and no (something happened).
(function (root) { 'use strict';
const K = () => root.Kit, NAME = { herb: 'Herb', salt: 'Salt', ash: 'Ash' };
const DEEP = { herb: '#35482a', salt: '#4c4a45', ash: '#372d4d' }, RIM = { herb: '#9fc07a', salt: '#f1eadb', ash: '#b9a3e0' };
function kettleSize(W, alone) { return { w: alone ? 140 : (W < 1700 ? 262 : 286) }; }
// the pot in a square of 140: the ring of embers at 64, the iron to 58, the places from 54 to 25, the button within 23
const C = 70, at = (a, q) => `${(C + q * Math.cos(a)).toFixed(2)} ${(C + q * Math.sin(a)).toFixed(2)}`, arc = (a, b, q) => `M${at(a, q)}A${q} ${q} 0 0 1 ${at(b, q)}`, TOP = -Math.PI / 2;
const ring = (a, b, R, r) => `M${at(a, R)}A${R} ${R} 0 0 1 ${at(b, R)}L${at(b, r)}A${r} ${r} 0 0 0 ${at(a, r)}Z`;
const DEFS = `<defs><linearGradient id="kvEmber" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8b2a14"/><stop offset=".5" stop-color="#d9651f"/><stop offset="1" stop-color="#f6b04a"/></linearGradient>
<linearGradient id="kvIron" x1="0" x2="1" y2=".5"><stop offset="0" stop-color="#6a727d"/><stop offset=".3" stop-color="#3c434d"/><stop offset=".72" stop-color="#1d2127"/><stop offset="1" stop-color="#0d0f12"/></linearGradient>
<linearGradient id="kvBronze" x1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0dba6"/><stop offset=".5" stop-color="#c9a467"/><stop offset="1" stop-color="#7a6238"/></linearGradient>
<pattern id="kvLines" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><rect width=".8" height="3" fill="#000" opacity=".34"/></pattern></defs>`;
function pot(o, up) { const n = o.places.length, step = 2 * Math.PI / n, gap = .05;
  const places = o.places.map((p, i) => { const a = TOP + i * step + gap, b = a + step - 2 * gap, d = ring(a, b, 53, 26); return p ? `<path d="${d}" fill="${DEEP[p.k]}" stroke="#08090b" stroke-width="1.2"/><path d="${d}" fill="url(#kvLines)"/><path d="${arc(a + .05, b - .05, 50)}" fill="none" stroke="${RIM[p.k]}" stroke-opacity=".5" stroke-width="1.5"/>` : `<path d="${d}" fill="#0d0f12" stroke="#2a2f38" stroke-width="1"/>`; }).join('');
  const m = Math.max(1, o.most), q = 2 * Math.PI / m, embers = Array.from({ length: m }, (_, i) => `<path d="${arc(TOP + i * q + .07, TOP + (i + 1) * q - .07, 64)}" fill="none" stroke="${i < up ? 'url(#kvEmber)' : '#2b3038'}" stroke-width="4.5" stroke-linecap="round"/>`).join('');
  return `<svg class="pot" viewBox="0 0 140 140" aria-hidden="true">${DEFS}<circle cx="70" cy="70" r="68" fill="#0a0c0f"/>${embers}<circle cx="70" cy="70" r="58.5" fill="url(#kvIron)" stroke="#08090b" stroke-width="1.5"/><circle class="rim" cx="70" cy="70" r="56" fill="none" stroke="url(#kvBronze)" stroke-width="1.3"/>${places}<circle cx="70" cy="70" r="24.5" fill="#08090b"/></svg>`; }
function kettleHtml(o) { const Kit = K(), T = o.tips || {}, tp = T.places || [], n = o.places.length, full = o.places.every(Boolean), any = o.places.some(Boolean), up = Math.min(o.stood, o.most), on = o.can && !o.wait;
  const mid = i => { const a = TOP + (i + .5) * 2 * Math.PI / n, q = n > 4 ? 40.5 : 39.5; return `left:${((C + q * Math.cos(a)) / 1.4).toFixed(2)}%;top:${((C + q * Math.sin(a)) / 1.4).toFixed(2)}%`; };
  const place = (p, i) => p ? `<span class="pl ${p.k}" style="${mid(i)}"${tp[i] || ''}>${Kit.icon(p.k)}<b class="bnum">${p.now}</b></span>` : `<span class="pl none" style="${mid(i)}"${tp[i] || ''}></span>`;
  const sum = [['guard', o.out.guard], ['fight', o.out.hit], ['hex', o.out.hex]].filter(x => x[1]).map(([i, v]) => `<span class="o">${Kit.icon(i)}<b class="bnum">${v}</b></span>`).join('');
  return `<div class="gv-kettle law${full ? ' full' : ''}${any ? '' : ' empty'}"><div class="bowl n${n}"${T.head || ''}>${pot(o, up)}<span class="stood"${T.stood || ''} data-stood="${up}"></span>${o.places.map(place).join('')}
    <span class="relw"${T.pour || ''}><button type="button" class="rel" data-do="pour" aria-label="Pour for ${o.cost} Effort"${on ? '' : ' disabled'}><b>Pour</b><i class="eff${o.cost ? '' : ' free'}">${o.cost}</i></button></span></div>
    <div class="foot"><div class="out"${T.out || ''}>${sum || '<span class="t-label none">Empty</span>'}</div>${(o.notes || []).map(x => `<div class="note"${x.tip || ''}>${Kit.icon(x.i)}<span>${x.t}</span></div>`).join('')}</div></div>`; }
const api = { kettleHtml, kettleSize, NAME };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KettleView = api;
})(typeof self !== 'undefined' ? self : this);
