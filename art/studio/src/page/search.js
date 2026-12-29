// Gravitas Art Studio: the search. One field at the top of the page finds a picture by its name, in all groups at
// once: also by its id and by the name of its group. The page holds the whole list already (/api/assets), so nothing
// is asked of the program while the designer types. app.js holds the rest of the page.
'use strict';

const SEARCH = 'search';     // what was found stands in the address and in the work area as a group does
const MOST_HITS = 60;        // as many are shown at first; "show them all" shows the rest
let sought = null;           // the list made ready for comparing: built once for each list the program sends
let found = null;            // what the last words found, kept while the list and the words are the same
const LETTER = /[\p{L}\p{N}]/u;
// In the bar of an open picture, beside "Back": the field itself lies under the open picture. A picture that was
// opened from the search has "Back to the search" instead.
const FIND_BUTTON = '<button class="btn" type="button" data-act="find" title="Search all pictures by name. Keys: / or Ctrl+K">Search</button>';

// How texts are compared: without capitals, accents and apostrophes, and with every other sign taken as a space, so
// "headsmans" and "Headsman's" are the same. "at" says where each letter of the result stood in the text, so the
// place of a find can be marked in the text as it is written.
function fold(text) {
  let out = '';
  const at = [];
  for (let i = 0; i < text.length; i++) {
    if ('\'\u2019\u2018\u02bc`\u00b4'.includes(text[i])) continue;
    for (const c of text[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()) { out += LETTER.test(c) ? c : ' '; at.push(i); }
  }
  return { text: out, at };
}
const folded = text => fold(text).text.replace(/ +/g, ' ').trim();

// What was typed, as words. A file as GitHub Desktop names it ("art\final\card\hew.png") is read as the id in it.
function wordsOf(q) {
  const id = q.trim().toLowerCase().replace(/\\/g, '/')
    .replace(/^.*\bart\/(?:final|originals\/removed|originals\/spare\/[a-z]+|originals|spare\/[a-z]+)\//, '')
    .replace(/(?:__[a-z0-9-]+)?(?:\.final)?(?:\.\d+)?\.(?:png|jpe?g)$/, '');
  return { id, words: folded(id).split(' ').filter(Boolean) };
}

// Every picture of the list with what is compared: its name, its id and the name of its group.
function readyToSearch() {
  if (sought && sought.of === A) return sought.rows;
  const rows = [];
  for (const g of A.groups) {
    const group = folded(g.label);
    for (const id of g.ids) { const name = folded(A.assets[id].name); rows.push({ id, name, starts: name.split(' '), ident: folded(id), group }); }
  }
  sought = { of: A, rows };
  return rows;
}

// The pictures that have every word that was typed in their name, their id or the name of their group. A part of a
// word is enough. First those whose name it is, then those whose name begins with it, those with it in their name,
// those found by their id, and last those found by their group; within each, in the order of the list.
function search(q) {
  if (found && found.of === A && found.q === q) return found.ids;
  const { id, words } = wordsOf(q), hits = [];
  if (words.length) {
    const phrase = words.join(' ');
    readyToSearch().forEach((r, i) => {
      let named = 0;
      for (const w of words) {
        if (r.name.includes(w)) named++;
        else if (!r.ident.includes(w) && !r.group.includes(w)) return;
      }
      const rank = r.id === id || r.id.endsWith('/' + id) || r.name === phrase ? 0
        : named < words.length ? (words.every(w => r.name.includes(w) || r.ident.includes(w)) ? 4 : 5)
        : r.name.startsWith(phrase) ? 1
        : words.every(w => r.starts.some(s => s.startsWith(w))) ? 2 : 3;
      hits.push([rank, i, r.id]);
    });
    hits.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }
  found = { of: A, q, ids: hits.map(h => h[2]) };
  return found.ids;
}

// A text with the places marked where the words that were typed stand in it. A single letter is marked only when
// it is all that was typed.
function marked(text, words) {
  const f = fold(text), spans = [];
  for (const w of words) {
    if (w.length < 2 && words.length > 1) continue;
    for (let i = f.text.indexOf(w); i >= 0; i = f.text.indexOf(w, i + 1)) spans.push([f.at[i], f.at[i + w.length - 1] + 1]);
  }
  spans.sort((a, b) => a[0] - b[0]);
  let html = '', done = 0;
  for (const [from, to] of spans) {
    if (to <= done) continue;
    const start = Math.max(from, done);
    html += esc(text.slice(done, start)) + '<mark>' + esc(text.slice(start, to)) + '</mark>';
    done = to;
  }
  return html + esc(text.slice(done));
}

// ------------------------------------------------------------------ what was found

// Where a picture stands, in the words its tile uses: its state first, then what its tile would say about it.
function hitLines(r) {
  const lines = [['s-' + r.s, STATE_WORD[r.s] || r.s]];
  if (r.c) lines.push(['choose', count(r.c, 'picture to choose from', 'pictures to choose from')]);
  if (r.k) lines.push(['', r.k + ' pictures in the game']);
  for (const [c, t] of tileLines(r)) if (t !== lines[0][1]) lines.push([c, t]);
  if (r.n) lines.push(['', 'new']);
  return lines;
}

function hitHtml(id, r, words) {
  const a = A.assets[id], g = A.groups.find(x => x.id === a.group);
  // The buttons an open picture has, for what a row can do without a question: paint a missing one, or lay two new ones beside the one there is.
  const act = r.s === 'finished' ? `<button class="btn small" type="button" data-act="hitMore" data-id="${esc(id)}" title="Two new pictures of it are painted and laid beside the one it has. Nothing is replaced. Open it to choose">Paint two more to choose from</button>`
    : r.s === 'missing' ? `<button class="btn small" type="button" data-act="hitPaint" data-id="${esc(id)}" title="Paint this picture now, before everything that waits">Paint</button>` : '';
  return `<span class="ht">${r.s === 'finished' ? `<img loading="lazy" alt="" src="/picture?kind=final&id=${enc(id)}&t=${r.t}">` : ''}</span>
    <span class="hw"><span class="t">${marked(a.name, words)}</span><span class="d">${marked(id, words)}</span></span>
    <span class="hg">${marked(g ? g.label : '', words)}</span>
    <span class="hs">${hitLines(r).map(([c, t]) => `<span class="st ${c}">${esc(t)}</span>`).join('')}</span>
    <span class="ha">${act}</span>`;
}

function drawSearch(work) {
  if (work.dataset.kind !== SEARCH) { work.innerHTML = '<div id="shead"></div><div class="hits" id="hits"></div><div id="smore"></div>'; work.dataset.kind = SEARCH; work.__html = null; }
  const q = view.q.trim(), ids = search(q), words = wordsOf(q).words, shown = view.all ? ids : ids.slice(0, MOST_HITS), rest = ids.length - shown.length;
  const t = tally(ids), all = Object.keys(A.assets).length, what = `\u201c${esc(q)}\u201d`;
  const says = !q ? `Type a part of a name into the field at the top. All ${all} pictures of the ${A.groups.length} groups are looked through.`
    : ids.length ? `${count(t.all, 'picture', 'pictures')} found for ${what}: ${countsOf(t).join(', ')}.` : `No picture found for ${what}.`;
  const how = 'A part of a word is enough, and capitals and apostrophes do not matter.';
  put($('#shead'), `<div class="head"><div><h2>Search</h2><div class="counts" id="scounts">${says}</div></div></div>
    <div class="tools"><span class="quiet small">${ids.length ? 'Click a picture to open it, or choose one with the arrow keys and Enter. ' : q ? '' : `A picture is found by its name, its id or the name of its group. ${how} `}Escape ends the search.</span></div>`);

  const box = $('#hits'), have = new Map([...box.children].map(el => [el.dataset.id, el]));
  view.at = Math.max(0, Math.min(shown.length - 1, view.at));
  let before = null;
  shown.forEach((id, i) => {
    let el = have.get(id);
    if (!el) { el = document.createElement('div'); el.dataset.act = 'openHit'; el.dataset.id = id; el.setAttribute('role', 'button'); el.tabIndex = 0; }
    have.delete(id);
    const html = hitHtml(id, rowOf(id), words);
    if (el.__html !== html) { el.innerHTML = html; el.__html = html; }
    el.className = 'hit' + (i === view.at ? ' on' : '');
    const place = before ? before.nextSibling : box.firstChild;
    if (place !== el) box.insertBefore(el, place);
    before = el;
  });
  for (const el of have.values()) el.remove();
  box.hidden = !shown.length;
  put($('#smore'), q && !ids.length ? `<div class="empty" id="snone">No picture has ${what} in its name, in its id or in the name of its group.<br>${how} Try a shorter part of the name.</div>`
    : rest ? `<div class="quiet hitsmore">${rest} more. Type more of the name to find them, or <button class="linkbtn" type="button" data-act="hitsAll">show them all</button>.</div>` : '');
}

// ------------------------------------------------------------------ the field

// The field says what is searched for: where the page shows something else than what was found, it is empty.
// Beside the words stands "Clear", beside an empty field the key that leads to it.
function leftSearch() {
  const f = $('#findIn');
  if (view.group !== SEARCH && (view.q || f.value.trim())) { view.q = ''; f.value = ''; view.before = null; }
  $('#findClear').hidden = !f.value;
  $('#findKey').hidden = !!f.value;
}

function searchTyped(value) {
  view.q = value;
  if (!A || !S) return;
  if (view.group !== SEARCH) {
    if (!value.trim()) { view.q = ''; leftSearch(); return; }
    view.before = { group: view.group, filter: view.filter, y: scrollY };   // where the designer was: Escape goes back there
    view.group = SEARCH;
  }
  view.at = 0;
  view.all = false;
  saveHash();
  drawGroups();
  drawWork();
  // What was found begins at the top of the work area. Where that is not in view (the page was scrolled past it, or
  // in a narrow window it lies below the list of groups), the page is brought there.
  const under = $('.top').offsetHeight + 14, y = $('#work').getBoundingClientRect().top;
  if (y < under - 1 || y > innerHeight - 240) scrollTo(0, Math.max(0, y + scrollY - under));
}

// Escape, and "Clear": the field is emptied, and the page shows what it showed before the search.
function endSearch() {
  const b = view.before || { group: '', filter: 'all', y: 0 };
  $('#findIn').value = '';
  view.q = '';
  if (view.group !== SEARCH) { leftSearch(); return; }
  view.group = b.group;
  view.filter = b.filter;
  view.before = null;
  saveHash();
  draw();
  if (view.group === SHELF) readShelf();
  scrollTo(0, b.y);
}

function focusFind() {
  if (view.open || view.spare) closeViewer();
  const f = $('#findIn');
  f.focus();
  f.select();
}

// The arrow keys in the field: the row that Enter opens.
function moveHit(by) {
  const rows = view.group === SEARCH && $('#hits') ? [...$('#hits').children] : [];
  if (!rows.length) return;
  view.at = Math.max(0, Math.min(rows.length - 1, view.at + by));
  rows.forEach((el, i) => el.classList.toggle('on', i === view.at));
  rows[view.at].scrollIntoView({ block: 'nearest' });
}

// A picture that was found is opened as one of a group is: "Before" and "Next" then go through what was found.
function openHit(id) {
  const ids = search(view.q.trim());
  view.at = Math.max(0, ids.indexOf(id));
  $('#findIn').blur();
  openAsset(id, ids);
}

// Back from an open picture: the row of the picture that was open last is the chosen one, and the field has the
// words again, selected, so that typing begins a new search.
function backToHits(last) {
  const at = search(view.q.trim()).indexOf(last);
  if (at >= 0) { view.at = at; if (at >= MOST_HITS) view.all = true; }
  drawWork();
  const f = $('#findIn'), row = $('#hits .hit.on');
  f.focus({ preventScroll: true });
  f.select();
  if (row) row.scrollIntoView({ block: 'nearest' });
}

const SEARCH_ACTS = {
  find: focusFind,
  findClear() { endSearch(); $('#findIn').focus(); },
  openHit(el) { openHit(el.dataset.id); },
  hitPaint(el) { press('paint', { id: el.dataset.id }); },
  hitMore(el) { press('more', { id: el.dataset.id, count: 2 }); },
  hitsAll() { view.all = true; drawWork(); },
};

document.addEventListener('input', e => { if (e.target.id === 'findIn') searchTyped(e.target.value); });
document.addEventListener('keydown', e => {
  const sheet = $('.zoom') || !$('#ask').hidden || !$('#give').hidden || !$('#how').hidden;
  // "/" and Ctrl+K lead to the field from anywhere on the page, also from an open picture.
  const on = what => e.target.matches && e.target.matches(what);
  const slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !on('input, textarea, select');
  const ctrlK = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k';
  if ((slash || ctrlK) && !sheet) { e.preventDefault(); focusFind(); return; }
  if (e.target.id === 'findIn') {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); moveHit(e.key === 'ArrowDown' ? 1 : -1); }
    else if (e.key === 'Enter') { const row = view.group === SEARCH && $('#hits .hit.on'); if (row) openHit(row.dataset.id); }
  } else if ((e.key === 'Enter' || e.key === ' ') && on('.hit')) { e.preventDefault(); openHit(e.target.dataset.id); }
});
