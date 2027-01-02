// The small, strict converter of the book's Markdown: marks for writers become marks for readers, blocks are parsed, words are counted.
'use strict';
// private letters that stand for the four marks while a text is cleaned, and for what the reader sees in their place
const K = '\uE001', T = '\uE002', Q = '\uE003', O = '\uE004', TOLD = '\uE010', OPEN = '\uE011', SRC = '\uE012', END = '\uE01F';
const MARK = { known: K, true: T, told: Q, open: O };

// ---- counting words: links count as one word, marks and signs of Markdown as none
function words(s) {
  return (s.replace(/\uE012[^\uE01F]*\uE01F/g, ' ').replace(/`\[(known|true|told|open)\]`/g, ' ').replace(/\[\[[^\]]*\]\]/g, 'LINK').replace(/^\s*(?:[-*]|\d+\.)\s+/gm, ' ').replace(/[\uE000-\uE0FF]/g, ' ').replace(/[*`|#>]/g, ' ').match(/\S+/g) || []).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
}

// ---- the end of the sentence that runs at i: the index after its full stop
function sentenceEnd(s, i) {
  for (let p = i; p < s.length; p++) {
    if (s[p] === '[' && s[p + 1] === '[') { const q = s.indexOf(']]', p); if (q > 0) { p = q + 1; continue; } }
    if (/[.!?]/.test(s[p]) && (p + 1 >= s.length || /[\s”’)|]/.test(s[p + 1]))) { let e = p + 1; while (e < s.length && /[”’)]/.test(s[e])) e++; return e; }
  }
  return s.length;
}
const STARTS = /(^|[.!?…][”’)\]*]*|[:·|]|\*\*|\uE01F|\]\])\s*$/;   // what stands before a mark that is a sentence of its own

// Marks out, reader's marks in. cut(kind, text) is told of every word that goes; add(text) of every word that comes.
function cleanMarks(s, cut, add) {
  s = s.replace(/`\[(known|true|told|open)\]`/g, (m, k) => MARK[k]);
  // “Do not settle: why they walk.” is an order to a writer; to a reader it is a question without an answer.
  s = s.replace(/\*\*Do not settle:\*\*\s+([^\uE001-\uE004]*?)\s*\uE004?(?=\s|$)/g, (m, x) => { cut('“Do not settle”', 'Do not settle:'); add('Nobody knows'); return '**Nobody knows** ' + x; });
  for (let guard = 0; guard < 400; guard++) {
    const i = s.search(/[\uE001\uE002]/); if (i < 0) break;
    const before = s.slice(0, i), after = s.slice(i + 1), start = STARTS.test(before); let m;
    if (start && (m = after.match(/^\s+(?:that|as to|as such|as a|as far as|as one|as with|in sense|in kind|in detail|whoever)\b/))) {
      const e = sentenceEnd(after, 0); let c = after.slice(0, e), rest = after.slice(e); const q = c.search(/;\s*[\uE003\uE004]/); if (q >= 0) { rest = c.slice(q + 1) + rest; c = c.slice(0, q); }
      cut('comment on a mark', c.trim()); s = before.replace(/\s+$/, '') + (rest && !/^\s/.test(rest) ? ' ' : '') + rest; continue;
    }
    if ((m = after.match(/^\s*;\s*(?:the (?:rest|number|numbers|figure)\b[^.]*?\b(?:is|are) [\uE001\uE002])\s*\./))) { cut('comment on a mark', m[0].replace(/^\s*;/, '').trim()); s = before.replace(/\s+$/, '') + after.slice(m[0].length); continue; }
    if (start && (m = after.match(/^\s*[;.,:]/))) { const r = after.slice(m[0].length); s = before.replace(/\s+$/, '') + (before.trim() ? ' ' : '') + r.replace(/^\s+/, ''); continue; }
    s = (/^\s*($|[.,;:!?|)])/.test(after) ? before.replace(/\s+$/, '') : before.replace(/\s+$/, before.trim() ? ' ' : '')) + after.replace(/^\s+(?=[.,;:!?)])/, '').replace(/^ +/, before.trim() || !after.trim() ? (/^\s*($|[.,;:!?|)])/.test(after) ? '' : '') : '');
  }
  for (let guard = 0; guard < 200; guard++) {
    const i = s.indexOf(Q); if (i < 0) break; const before = s.slice(0, i), after = s.slice(i + 1); let m;
    if ((m = after.match(/^\s+((?:by|at|in|from)\s)/))) { const e = sentenceEnd(after, 0), c = after.slice(0, e).trim().replace(/\.$/, ''); add('told'); s = before.replace(/\s+$/, '') + ' ' + TOLD + 'told ' + c + END + after.slice(e); continue; }
    if ((m = after.match(/^\s+that\s/))) { add('It is told'); s = before + 'It is told' + after; continue; }
    if ((m = after.match(/^\s+(all|both)\./))) { cut('comment on a mark', m[1]); s = before.replace(/\s+$/, '') + ' ' + TOLD + END + after.slice(m[0].length); continue; }
    s = before.replace(/\s+$/, '') + ' ' + TOLD + END + after;
  }
  for (let guard = 0; guard < 200; guard++) {
    const i = s.indexOf(O); if (i < 0) break; const before = s.slice(0, i), after = s.slice(i + 1); let m;
    if ((m = after.match(/^\s+(?:from )?(?:who|whom|whose|what|where|why|whether|how|when|which)\b/))) { const low = /[;,]\s*$/.test(before); add('Nobody knows'); s = before + (low ? 'nobody knows' : 'Nobody knows') + after; continue; }
    if (/\*\*\s*$/.test(before)) { add('Nobody knows.'); s = before + 'Nobody knows.' + after.replace(/^\./, ''); continue; }
    if (/[Nn]obody knows[^.]*\.\s*$/.test(before)) { s = before.replace(/\s+$/, '') + after; continue; }   // it has just been said in words
    s = before.replace(/\s+$/, '') + ' ' + OPEN + END + after;
  }
  return s.replace(/ {2,}/g, ' ').replace(/ +([.,;:!?)])/g, '$1').replace(/\s+$/, '').replace(/^\s+/, '');
}

// ---- real sources of quotations: out of the line, into a mark that shows them when one points at it
const CITE = /(?:(?:Chaucer|Tacitus), )?(?:\*[\p{Lu}][^*]+\*(?: ii)?|William of Newburgh)(?:, (?:the Pardoner|under \d+|from \*[^*]+\*))*, (?:tr|ed)\. (?:[^.()]|\b\p{Lu}\.|\b(?:tr|ed)\.)*?\(\d{4}(?:–\d\d)?\)(?:, shortened)?\.?|\*A Collection of Scotch Proverbs\*, by Pappity Stampoy \(1663\)\.?|English proverbs, collected by Thomas Preston\.?/gu;
function cleanSources(s, state, cut) {
  s = s.replace(CITE, m => { const t = m.replace(/\*/g, '').replace(/\.$/, ''); state.last = t; cut('source of a quotation, now a mark to point at', m); return SRC + t + END; });
  if (state.last) s = s.replace(/(^|[”’.)] |\uE01F )The same(?: book)?\.(?=\s|$)/g, (m, a) => { cut('source of a quotation, now a mark to point at', 'The same.'); return a + SRC + state.last + END; });
  return s.replace(/\s+(?=\uE012)/g, '');
}

// ---- blocks
function splitRow(l) { const out = []; let cur = '', d = 0; l = l.trim().replace(/^\|/, '').replace(/\|$/, ''); for (let i = 0; i < l.length; i++) { if (l.startsWith('[[', i)) { d++; cur += '[['; i++; continue; } if (l.startsWith(']]', i)) { d--; cur += ']]'; i++; continue; } if (l[i] === '|' && !d) { out.push(cur.trim()); cur = ''; } else cur += l[i]; } out.push(cur.trim()); return out; }
function parse(src) {
  const L = src.split('\n'), B = []; let i = 0;
  while (i < L.length) { const l = L[i]; let m;
    if (!l.trim()) { i++; continue; }
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { B.push({ t: 'h', l: m[1].length, s: m[2].trim(), line: i + 1 }); i++; continue; }
    if (/^---+\s*$/.test(l)) { i++; continue; }
    if (/^\|/.test(l)) { const line = i + 1, R = []; while (i < L.length && /^\|/.test(L[i])) { if (!/^\|[\s:|-]+\|\s*$/.test(L[i])) R.push(splitRow(L[i])); i++; } B.push({ t: 'table', head: R[0], rows: R.slice(1), line }); continue; }
    if (/^>/.test(l)) { const line = i + 1, q = []; while (i < L.length && /^>/.test(L[i])) q.push(L[i++].replace(/^>\s?/, '')); B.push({ t: 'quote', lines: q, line }); continue; }
    if (/^\s*(?:-|\d+\.)\s+/.test(l)) { const line = i + 1, root = { kids: [], ind: -1 }, st = [root], ord = /^\s*\d+\./.test(l), from = ord ? +l.match(/\d+/)[0] : 1;
      while (i < L.length && (m = L[i].match(/^(\s*)(?:-|\d+\.)\s+(.*)$/))) { const it = { s: m[2].trim(), kids: [], ind: m[1].length, line: i + 1 }; while (st[st.length - 1].ind >= it.ind) st.pop(); st[st.length - 1].kids.push(it); st.push(it); i++; }
      B.push({ t: ord ? 'ol' : 'ul', from, items: root.kids, line }); continue; }
    const line = i + 1, p = [l]; i++; while (i < L.length && L[i].trim() && !/^(#|\||>|\s*-\s|\d+\.\s|---)/.test(L[i])) p.push(L[i++]); B.push({ t: 'p', s: p.join(' ').trim(), line });
  }
  return B;
}
// every piece of text of a block, as [get, set]
function eachText(b, f) {
  if (b.s != null) b.s = f(b.s, b);
  if (b.lines) b.lines = b.lines.map(x => f(x, b));
  if (b.head) b.head = b.head.map(x => f(x, b));
  if (b.rows) b.rows = b.rows.map(r => r.map(x => f(x, b)));
  if (b.items) { const go = its => { for (const it of its) { it.s = f(it.s, b); go(it.kids); } }; go(b.items); }
}
function textOf(b) { const o = []; if (b.s != null) o.push(b.s); if (b.lines) o.push(...b.lines); if (b.head) o.push(...b.head); if (b.rows) for (const r of b.rows) o.push(...r); if (b.items) { const go = its => { for (const it of its) { o.push(it.s); go(it.kids); } }; go(b.items); } return o.join('\n'); }

// ---- sentences: a reader's mark stays with the sentence it belongs to
function sentences(s) { const out = []; let i = 0; while (i < s.length) { let e = sentenceEnd(s, i); let m; while ((m = s.slice(e).match(/^\s*[\uE010\uE011\uE012][^\uE01F]*\uE01F/))) e += m[0].length; if (e < s.length && !/^\s+(?:[\p{Lu}“‘*\[(…]|\d)/u.test(s.slice(e))) { const e2 = sentenceEnd(s, e); let j = e; e = e2; while ((m = s.slice(e).match(/^\s*[\uE010\uE011\uE012][^\uE01F]*\uE01F/))) e += m[0].length; if (e <= j) e = s.length; } out.push(s.slice(i, e).trim()); i = e; } return out.filter(Boolean); }

module.exports = { K, T, Q, O, TOLD, OPEN, SRC, END, words, cleanMarks, cleanSources, parse, eachText, textOf, sentences, sentenceEnd };
