// Gravitas: whose words these are. A line that comes from a real work carries a small open book behind it: rest the pointer on it, and the work is named,
// with the original where the line was modernised. Where a text has room (an event, the head of an open place, a passage of an Ordeal) the work is written
// below it. In the box that opens on a hover there is nothing to rest the pointer on, so there it is always written. A line without any of this is ours.
// Which words are borrowed stands in the data (D.from, made by data/build.js: the words → [the number of the work in D.works, the original where it differs,
// the verse]). It is found on the page by the words themselves, after a screen is drawn, so no screen has to know of it.
(function (root) { 'use strict';
const K = root.Kit, doc = root.document; if (!K || !doc) return;
const D = () => (root.GameData && root.GameData.DATA) || {}, esc = K.esc;
const SVG = '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M12 4.6C9.7 2.7 6.4 2 2 2.2v13.4c4.4-.2 7.7.5 10 2.4 2.3-1.9 5.6-2.6 10-2.4V2.2C17.6 2 14.3 2.7 12 4.6zM12 4.6V18"/></svg>', sign = `<span class="srcm">${SVG}</span>`;
const BELOW = '.rv-sheet.event .ehead p.text, .rv-sheet.event > p.text, .rv-sheet .pl-open .fl, .rv-sheet .pl-open p.text';   // where the work is written below the text
const bare = t => t.replace(/\s+/g, ' ').trim().replace(/^[“"*]+|[”"*]+$/g, '').trim();
let of = null, by = null;
function find(t) { const f = D().from; if (!f) return null; if (by !== f) { by = f; of = new Map(); for (const k in f) of.set(bare(k), f[k]); } return of.get(bare(t)) || null; }
const work = e => D().works[e[0]] || {}, short = t => String(t || '').split(/,? (?:re)?(?:translated|edited|told|selected|collected) by /)[0].replace(/^(unknown|anonymous)\b.*/, ''), title = e => work(e).title + (e[2] ? `, ${e[2]}` : '');
const told = (h, by, original, same) => K.tip({ h, k: 'From a real work', foot: by && by !== 'unknown' ? by : null, src: original ? ['In the original', `“${original}”`] : same ? ['Word for word as in the original'] : null });
const tipOf = e => told(title(e), work(e).by, e[1], true);
const node = html => { const t = doc.createElement('template'); t.innerHTML = html; return t.content.firstChild; };
// one text of the page: the mark behind it, or the work below it
function put(n, e) { const p = n.parentElement; if (!p || p.closest('.srcm, .srcb, svg, textarea')) return;
  if (p.closest('.kit-tip')) { const at = p.closest('p, li') || p; if (!at.querySelector('.srcb')) at.appendChild(node(`<span class="srcb">${SVG}${esc(title(e))}${short(work(e).by) ? `<i>${esc(short(work(e).by))}</i>` : ''}</span>`)); return; }
  if (p.matches(BELOW)) { if (!p.querySelector('.srcb')) p.appendChild(node(`<span class="srcb"${tipOf(e)}>${SVG}${esc(title(e))}${short(work(e).by) ? `<i>${esc(short(work(e).by))}</i>` : ''}</span>`)); return; }
  const next = n.nextSibling, is = x => !!(x && x.classList && x.classList.contains('srcm')); if (is(next) || is(next && next.nextSibling)) return; const s = n.nodeValue, end = s.trimEnd(); if (end !== s) { n.nodeValue = end; p.insertBefore(doc.createTextNode(' '), next); }
  // the last word and the mark stay on one line
  p.insertBefore(node(`<span class="srcm"${tipOf(e)}>${SVG}</span>`), n.nextSibling); p.insertBefore(doc.createTextNode('\u2060'), n.nextSibling); }
function mark(el) { if (!el || !D().from) return; const l = [], w = doc.createTreeWalker(el, 4); for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.length > 7) { const e = find(n.nodeValue); if (e) l.push([n, e]); } for (const [n, e] of l) put(n, e); }
// the work of a passage, whose source is a whole sentence: "Title by Author, year, Project Gutenberg 123, chapter II"
const below = (source, text, original) => { const s = source.replace(/,? Project Gutenberg \d+/, ''), i = s.search(/ by |, translated|, retold|, edited|, \d{4}/), h = i > 0 ? s.slice(0, i) : s, rest = i > 0 ? s.slice(i).replace(/^,? /, '') : ''; return `<span class="srcb"${told(h, rest, original, true)}>${SVG}${esc(h)}${rest ? `<i>${esc(rest)}</i>` : ''}</span>`; };
const paint = K.paint; K.paint = el => { if (el && el.nodeType === 1) mark(el); return paint(el); };   // before a screen is measured
if (root.MutationObserver) new root.MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1 && n.isConnected && !n.closest('.srcm, .srcb')) mark(n); }).observe(doc.documentElement, { childList: true, subtree: true });   // and whatever is drawn by itself (the map's panel)
root.Sources = { mark, find, below, sign };
})(typeof self !== 'undefined' ? self : this);
