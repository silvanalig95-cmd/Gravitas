// Gravitas Art Studio: spare pictures. The shelf, one spare picture open, and the sheet that gives a picture to
// another thing. app.js holds the rest of the page; what is asked and answered here goes through its tick() and press().
'use strict';

const SHELF = 'spares';      // the shelf stands in the address and in the list on the left as a group does
let shelf = null;            // all spares and the last moves (/api/spares)
let shelfText = '';
let spare = null;            // the open spare in full (/api/spare)
let noteDirty = false;       // the designer has typed a note and not saved it
let give = null;             // the sheet "Give it to": what is given, what it may go to, what was chosen

// "Give it to another card": what a thing of a class is called in a sentence.
const ANOTHER = { card: 'another card', item: 'another piece of gear', follower: 'another follower', figure: 'another character or enemy', place: 'another place', background: 'another fight ground' };
const another = cls => ANOTHER[cls] || 'another thing';
const KINDS = { card: 'Cards', item: 'Gear', follower: 'Followers', figure: 'Characters and enemies', place: 'Places', background: 'Fight grounds' };
const kindOf = cls => KINDS[cls] || ((A && A.classes[cls]) || {}).label || cls;
const FLAGS = [['all', 'All'], ['card', 'Make a card'], ['note', 'With a note'], ['told', 'With a suggestion']];
const flagged = (s, flag) => flag === 'card' ? s.makeCard : flag === 'note' ? s.note || s.makeCardNote : flag === 'told' ? s.suggested : true;

const spareSrc = s => `/picture?kind=spare&key=${enc(s.key)}&t=${s.t}`;
const COMPARED = 'Found by comparing words: what the picture was painted from, and your note on it, against names, prompts and rules. The program cannot see the picture.';

// ------------------------------------------------------------------ reading

async function readShelf() {
  try {
    const text = await (await fetch('/api/spares', { cache: 'no-store' })).text();
    if (text === shelfText) return;
    shelf = JSON.parse(text);
    shelfText = text;
    if (view.group === SHELF) drawWork();
  } catch { /* the next round tries again */ }
}

async function readSpare(first) {
  const key = view.spare;
  if (!key) return;
  try {
    const r = await fetch('/api/spare?key=' + enc(key), { cache: 'no-store' });
    if (view.spare !== key) return;
    if (!r.ok) { closeSpare(); return; }
    spare = await r.json();
    drawSpare(first);
  } catch { /* the next round tries again */ }
}

// Called by tick() whenever the state changed.
async function sparesMoved() {
  if (view.group === SHELF || view.spare) await readShelf();
  if (view.spare && shelf && !shelf.spares.some(s => s.key === view.spare)) closeSpare();   // it was given away, or a sync took it
  if (view.spare) await readSpare(!spare);
}

// ------------------------------------------------------------------ the shelf

function shelfButton() {
  return `<button class="shelfbtn ${view.group === SHELF ? 'on' : ''}" type="button" data-act="shelf"><span class="gl">Spare pictures</span><span class="gc">${S.spare.count}</span></button>`;
}

const onShelf = () => (shelf ? shelf.spares : []).filter(s => (!view.kind || s.class === view.kind) && flagged(s, view.flag));

function drawShelf(work) {
  if (!shelf) { work.dataset.kind = SHELF; put(work, '<div class="empty">Reading the shelf.</div>'); readShelf(); return; }
  const all = shelf.spares, kinds = Object.keys(A.classes).filter(c => all.some(s => s.class === c)), list = onShelf();
  const seg = (act, id, on, label, n) => `<button type="button" data-act="${act}" data-id="${esc(id)}" class="${on ? 'on' : ''}">${esc(label)}${n == null ? '' : ' (' + n + ')'}</button>`;
  let html = `<div class="head"><div><h2>Spare pictures</h2><div class="counts">Pictures that were set aside and may suit something else. ${all.length ? `${count(all.length, 'picture', 'pictures')}, ${mb(all.reduce((n, s) => n + s.bytes, 0))} in art/spare. They reach GitHub with your next commit.` : ''}</div></div></div>`;
  if (all.length) {
    html += `<div class="tools"><div class="filters" id="kinds">${seg('shelfKind', '', !view.kind, 'All kinds')}${kinds.map(c => seg('shelfKind', c, view.kind === c, kindOf(c), all.filter(s => s.class === c).length)).join('')}</div>
      <div class="filters" id="flags">${FLAGS.map(([id, label]) => seg('shelfFlag', id, view.flag === id, label, id === 'all' ? null : all.filter(s => (!view.kind || s.class === view.kind) && flagged(s, id)).length)).join('')}</div></div>`;
    for (const c of kinds) {
      const some = list.filter(s => s.class === c), [kw, kh] = A.classes[c].keep;
      if (!some.length) continue;
      html += `${view.kind ? '' : `<h3 class="kindhead">${esc(kindOf(c))}</h3>`}<div class="grid ${kw / kh > 1.6 ? 'wide' : ''}">${some.map(s => spareTile(s, kw, kh)).join('')}</div>`;
    }
    if (!list.length) html += '<div class="empty">No spare picture is like that.</div>';
  } else {
    html += '<div class="empty">No picture has been set aside yet.<br>Open a picture and press "Set aside as spare" under it. It leaves its place and comes here.</div>';
  }
  if (shelf.moves.length) {
    html += `<section class="moves" id="moves"><h3>The last moves</h3><ul>${shelf.moves.map(m => `<li><span class="grow">${esc(m.said)}. <span class="quiet small">${when(m.when)}</span>${m.not ? `<span class="quiet small not">${esc(m.not)}</span>` : ''}</span>
      <button class="btn small" type="button" data-act="undoMove" data-n="${m.n}" ${m.not ? 'disabled' : ''}>Undo</button></li>`).join('')}</ul></section>`;
  }
  work.dataset.kind = SHELF;
  put(work, html);
}

function spareTile(s, kw, kh) {
  const lines = [];
  if (s.note) lines.push(['note', s.note]);
  if (s.makeCard && s.makeCardNote) lines.push(['look', s.makeCardNote]);
  if (s.suggested) lines.push(['look', count(s.suggested, 'suggestion', 'suggestions') + ' by your assistant']);
  if (!lines.length) lines.push(['', 'no note yet']);
  return `<button type="button" class="tile s-finished" data-act="openSpare" data-key="${esc(s.key)}"><div class="pic" style="aspect-ratio:${kw}/${kh}"><img loading="lazy" alt="" src="${spareSrc(s)}">${s.makeCard ? '<span class="badge">make a card</span>' : ''}</div>
    <div class="cap"><span class="name">Painted for ${esc(s.name)}</span>${lines.slice(0, 2).map(([c, t]) => `<span class="st one ${c}">${esc(t)}</span>`).join('')}</div></button>`;
}

// ------------------------------------------------------------------ one spare picture, open

// A note that was typed and not saved is saved when the picture is left.
async function keepNote() {
  if (!noteDirty || !view.spare || !$('#sNote')) return;
  noteDirty = false;
  const said = await post('spare-note', { key: view.spare, ...noted() });
  if (!said.ok) toast('Your note was not saved. ' + said.message, true);
}

const noted = () => ({ note: $('#sNote').value, makeCard: $('#sMake').checked, makeCardNote: $('#sMakeNote').value });

function openSpare(key, first) {
  keepNote();
  if (view.open) { view.open = ''; detail = null; }
  view.spare = key;
  view.spares = onShelf().map(s => s.key);
  if (!view.spares.includes(key)) view.spares = (shelf ? shelf.spares : []).map(s => s.key);
  spare = null;
  noteDirty = false;
  $('#viewer').hidden = false;
  $('#viewer').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  saveHash();
  readSpare(true);
  if (first) draw();
}

function closeSpare() {
  keepNote();
  view.spare = '';
  spare = null;
  noteDirty = false;
  $('#viewer').hidden = true;
  $('#viewer').innerHTML = '';
  document.body.style.overflow = '';
  saveHash();
  draw();
}

function stepSpare(by) {
  const next = view.spares[view.spares.indexOf(view.spare) + by];
  if (next) openSpare(next);
}

function drawSpare(first) {
  const v = $('#viewer'), s = spare;
  if (!s) return;
  if (first || !$('#sbig')) {
    v.innerHTML = `<div class="vtop" id="vtop"></div><div class="vbody" id="sparebody"><div><div class="big" id="sbig"></div><div class="acts" id="sacts"></div><div class="meta" id="smeta"></div></div>
      <div class="side"><section id="snote"></section><section id="stold" hidden></section><section id="sfits"></section><section id="sprompt"></section></div></div>`;
  }
  const at = view.spares.indexOf(s.key), n = view.spares.length;
  put($('#vtop'), `<button class="btn" type="button" data-act="close">Back to the spare pictures</button>${FIND_BUTTON}
    <div class="grow"><h2>Painted for ${esc(s.name)}</h2></div><span class="kind">${esc(kindOf(s.class))}, spare</span>
    <button class="btn" type="button" data-act="prev" ${at > 0 ? '' : 'disabled'} title="Left arrow key">&#8592; Before</button>
    <span class="pos">${at + 1} of ${n}</span>
    <button class="btn" type="button" data-act="next" ${at >= 0 && at < n - 1 ? '' : 'disabled'} title="Right arrow key">Next &#8594;</button>`);
  // The whole painting where it is on this computer: another thing may take another part of it.
  const whole = s.hasOriginal && s.original, src = whole ? `/picture?kind=spare-original&key=${enc(s.key)}&t=${s.t}` : spareSrc(s), [w, h] = whole ? s.original : [s.w, s.h];
  put($('#sbig'), `<div class="frame" style="--w:${w};--h:${h}" data-act="zoom" data-src="${esc(src)}" title="Click to see it as large as it is"><img alt="" src="${esc(src)}"></div>`);
  put($('#sacts'), `<button class="btn main" type="button" data-act="giveSpare">Give it to ${another(s.class)}</button>
    ${s.known && rowOf(s.for).s !== 'finished' ? `<button class="btn" type="button" data-act="giveBack">Give it back to ${esc(s.name)}</button>` : ''}
    <button class="btn danger" type="button" data-act="spareRemove">Move to the removed folder</button>`);
  let meta = `Painted for ${esc(s.name)}${s.painted ? ' on ' + esc(when(s.painted)) : ''}${s.seed == null ? '' : ' with seed ' + s.seed}${s.strength == null ? '' : ', at style strength ' + strength(s.strength)}.`;
  if (s.setAside) meta += ` Set aside on ${esc(when(s.setAside))}${s.fromName ? `, when ${esc(s.fromName)} had it` : ''}.`;
  if (!s.hasOriginal) meta += ' Its painted original is not on this computer, so it goes to another thing as it is.';
  meta += ` <span class="quiet small">Its file: ${esc(s.file)}</span>`;
  put($('#smeta'), meta);

  // The box stays as it stands while it says what the file says: drawn anew just after "Save", it would lose the cursor and the first words typed next.
  const same = !first && $('#sNote') && $('#sNote').value === s.note && $('#sMake').checked === !!s.makeCard && $('#sMakeNote').value === (s.makeCardNote || '');
  if (first || (!noteDirty && !same)) {
    put($('#snote'), `<h3>Your note</h3><textarea id="sNote" rows="2" spellcheck="true" placeholder="What is on it, or what it could be good for">${esc(s.note)}</textarea>
      <label class="switch"><input type="checkbox" id="sMake" ${s.makeCard ? 'checked' : ''}><span><span class="t">Make a card for this picture</span>
        <span class="d">Your assistant finds this wish after the next sync and can design a card for it.</span></span></label>
      <textarea id="sMakeNote" rows="2" spellcheck="true" placeholder="A word on the card you have in mind" ${s.makeCard ? '' : 'hidden'}>${esc(s.makeCardNote)}</textarea>
      <div class="row" style="margin-top:10px"><button class="btn" type="button" data-act="spareSave">Save</button></div>`);
  }

  // what others wrote into the file, apart from what the program found
  $('#stold').hidden = !s.suggestions.length;
  put($('#stold'), s.suggestions.length ? `<h3>Suggested by your assistant</h3><div class="fits">${s.suggestions.map(x => x.newCard
    ? `<div class="fit new"><div class="fw"><span class="t">A new card: ${esc(x.newCard)}</span>${x.does ? `<span class="d">${esc(x.does)}</span>` : ''}<span class="d">${esc(x.why)}</span></div></div>`
    : fitRow(x)).join('')}</div>` : '');
  put($('#sfits'), `<h3>Where it could fit</h3><div class="quiet small">${COMPARED}</div>
    ${s.fits.length ? `<div class="fits">${s.fits.map(fitRow).join('')}</div>` : '<div class="quiet" style="margin-top:8px">Nothing has enough words in common with it. Search by name with the button under the picture.</div>'}`);
  put($('#sprompt'), `<h3>What it was painted from</h3>${s.subject ? `<dl class="facts">${[['kind of picture', s.shot], ['subject', s.subject], ['setting', s.setting], ['mood', s.mood]].filter(([, x]) => x).map(([k, x]) => `<dt>${k}</dt><dd>${esc(x)}</dd>`).join('')}</dl>` : '<div class="quiet">No prompt is noted for this picture.</div>'}`);
}

const has = id => rowOf(id).s === 'finished';
const thumb = id => (has(id) ? `<img loading="lazy" alt="" src="/picture?kind=final&id=${enc(id)}&t=${rowOf(id).t}">` : '');
const standing = id => { const r = rowOf(id), cls = (A.assets[id] || {}).class; return !has(id) ? 'no picture yet' : several(cls) ? `${r.k || 1} of ${most(cls)} pictures` : 'has a picture'; };

function fitRow(x) {
  if (!x.id) return `<div class="fit"><div class="fw"><span class="t">${esc(x.name)}</span><span class="d">${esc(x.why)}</span><span class="d">${esc(x.not)}</span></div></div>`;
  return `<div class="fit"><div class="ft">${thumb(x.id)}</div><div class="fw"><span class="t">${esc(x.name)}</span> <span class="st ${has(x.id) ? '' : 'open'}">${standing(x.id)}</span><span class="d">${esc(x.why)}</span>${x.not ? `<span class="d">${esc(x.not)}</span>` : ''}</div>
    ${x.not ? '' : `<button class="btn small" type="button" data-act="giveTo" data-id="${esc(x.id)}">Give it</button>`}</div>`;
}

// ------------------------------------------------------------------ on an open picture of the game

function moveRow(d, f) {
  return f ? `<button class="btn small" type="button" data-act="giveShown">Give it to ${another(d.class)}</button>
    <button class="btn small" type="button" data-act="aside">Set aside as spare</button>` : '';
}

// The spares that could suit a thing without a picture.
function sparesFor(d) {
  if (!d.sparesOfKind) return '';
  const rows = d.spares.map(s => `<div class="fit"><div class="ft" data-act="openSpare" data-key="${esc(s.key)}" title="Open this spare picture"><img loading="lazy" alt="" src="${spareSrc(s)}"></div>
    <div class="fw"><span class="t">Painted for ${esc(s.name)}</span>${s.told != null ? `<span class="d"><b>Suggested by your assistant</b>${s.told ? ': ' + esc(s.told) : ''}</span>` : ''}${s.why ? `<span class="d">${esc(s.why)}</span>` : ''}${s.note ? `<span class="d">Your note: ${esc(s.note)}</span>` : ''}</div>
    <button class="btn small" type="button" data-act="takeSpare" data-key="${esc(s.key)}">Use this one</button></div>`).join('');
  return `<h3>Spare pictures that could fit</h3><div class="quiet small">${rows ? COMPARED : `${count(d.sparesOfKind, 'spare picture has', 'spare pictures have')} the right shape, and none has enough words in common with this.`}
    <button class="linkbtn" type="button" data-act="shelfOf" data-id="${esc(d.class)}">Look at all spare pictures</button></div>${rows ? `<div class="fits">${rows}</div>` : ''}`;
}

// ------------------------------------------------------------------ the sheet: give a picture to another thing

// "what" names the picture as the program knows it: { key } a spare, { id, n } of the game, { id, seed } one to choose from.
async function openGive(what, src, to) {
  const r = await fetch('/api/give?' + new URLSearchParams(what), { cache: 'no-store' }).catch(() => null);
  if (!r || !r.ok) { toast('That picture is no longer there.', true); return; }
  give = { what, src, q: '', to: '', pictures: [], place: 0, old: 'spare', ...await r.json() };
  $('#give').hidden = false;
  if (to) await giveChoose(to);
  else giveAgain();
}

function closeGive() { give = null; $('#give').hidden = true; $('#giveBody').innerHTML = ''; }

function giveList() {
  const q = give.q.trim().toLowerCase(), own = give.what.id;
  const ids = Object.keys(A.assets).filter(id => give.classes.includes(A.assets[id].class) && id !== own && (!q || A.assets[id].name.toLowerCase().includes(q)));
  const place = id => (has(id) ? 1 : 0) * 10 + give.classes.indexOf(A.assets[id].class);
  return ids.sort((a, b) => place(a) - place(b) || A.assets[a].name.localeCompare(A.assets[b].name));
}

function drawGive() {
  const body = $('#giveBody');
  if (!give.to) {
    if (!$('#giveFind')) {
      body.innerHTML = `<div class="givetop"><img alt="" src="${esc(give.src)}"><div><p>Choose what is to have this picture. It was painted for ${esc(give.name)}.</p>
        <input id="giveFind" type="text" spellcheck="false" autocomplete="off" placeholder="Search by name">${give.not ? `<div class="quiet small" id="giveNot">${esc(give.not)}</div>` : ''}</div></div><div id="giveList"></div>`;
      $('#giveFind').value = give.q;
    }
    const row = (id, why) => `<button type="button" class="giverow" data-act="giveChoose" data-id="${esc(id)}"><span class="ft">${thumb(id)}</span><span class="fw"><span class="t">${esc(A.assets[id].name)}</span>${why ? `<span class="d">${esc(why)}</span>` : ''}</span>
      <span class="gs quiet small">${esc((A.groups.find(g => g.id === A.assets[id].group) || {}).label || '')}</span><span class="st ${has(id) ? '' : 'open'}">${standing(id)}</span></button>`;
    const ids = giveList(), shown = ids.slice(0, 60), rest = ids.length - shown.length;
    put($('#giveList'), `${!give.q.trim() && give.fits.length ? `<h3>Could fit</h3><div class="quiet small">${COMPARED}</div><div class="giverows">${give.fits.map(x => row(x.id, x.why)).join('')}</div><h3>All, those without a picture first</h3>` : ''}
      <div class="giverows" id="giveAll">${shown.map(id => row(id)).join('') || '<div class="empty">Nothing has that name.</div>'}</div>
      ${rest ? `<div class="quiet small">${rest} more. Type a part of the name to find them.</div>` : ''}`);
    return;
  }
  // chosen: what happens to the picture it has
  const a = A.assets[give.to], many = several(a.class), n = give.pictures.length, room = n < most(a.class), old = give.pictures.find(p => p.n === give.place);
  const opt = (name, value, on, title, text) => `<label class="opt"><input type="radio" name="${name}" value="${value}" ${on ? 'checked' : ''}><span><span class="t">${title}</span>${text ? `<span class="d">${text}</span>` : ''}</span></label>`;
  let html = `<div class="givetwo"><figure><img alt="" src="${esc(give.src)}"><figcaption>this picture</figcaption></figure><span class="arrow">&#8594;</span>
    <figure>${n ? `<img alt="" src="${finalSrc(give.to, old || give.pictures[0])}">` : '<div class="nopic">no picture</div>'}<figcaption>${esc(a.name)}${n ? ' now' : ''}</figcaption></figure></div>`;
  if (!n) html += `<p>${esc(a.name)} has no picture yet. This one becomes its picture.</p>`;
  else {
    if (many) {
      html += `<p>${esc(a.name)} has ${count(n, 'picture', 'pictures')} already, and may have up to ${most(a.class)}.</p>
        ${room ? opt('gplace', 0, !give.place, 'Add this one as a further picture', 'The pictures it has are kept.') : ''}
        ${give.pictures.map(p => opt('gplace', p.n, give.place === p.n, `Put it in the place of ${n === 1 ? 'the one it has' : p.main ? 'the main picture' : 'picture ' + p.n}`)).join('')}`;
    } else html += `<p><b>${esc(a.name)} has a picture already.</b> This one takes its place.</p>`;
    if (give.place) html += `<div class="optgroup"><p>What happens to the old one?</p>${opt('gold', 'spare', give.old === 'spare', 'It becomes a spare picture')}${opt('gold', 'removed', give.old === 'removed', 'It goes to the removed folder')}</div>`;
  }
  put(body, html);
}

async function giveChoose(id) {
  give.to = id;
  give.pictures = [];
  if (has(id)) {
    try { give.pictures = (await (await fetch('/api/asset?id=' + enc(id), { cache: 'no-store' })).json()).pictures || []; } catch { /* the program answers when it is given */ }
    if (!give) return;
  }
  const cls = A.assets[id].class, n = give.pictures.length;
  give.place = n && (!several(cls) || n >= most(cls)) ? give.pictures[0].n : 0;
  $('#giveTitle').textContent = 'Give this picture to ' + A.assets[id].name;
  $('#giveYes').hidden = false;
  $('#giveBack').hidden = false;
  $('#giveBody').__html = null;
  drawGive();
  $('#giveYes').focus();
}

function giveAgain() {
  give.to = '';
  $('#giveTitle').textContent = 'Give this picture away';
  $('#giveYes').hidden = true;
  $('#giveBack').hidden = true;
  $('#giveBody').innerHTML = '';
  $('#giveBody').__html = null;
  drawGive();
  $('#giveFind').focus();
}

// After a picture went to another thing: a spare is gone from the shelf, a picture of the game from its thing.
async function given(said, what) {
  if (!said.ok) return;
  if (what.key && view.spare === what.key) closeSpare();
  else if (view.open) { pick = 0; await readDetail(); }
}

const SPARE_ACTS = {
  shelf() { if (view.spare) closeSpare(); view.group = SHELF; view.filter = 'all'; saveHash(); draw(); readShelf(); scrollTo(0, 0); },
  shelfOf(el) { const c = el.dataset.id; if (view.open) closeViewer(); view.flag = 'all'; view.kind = shelf && !shelf.spares.some(s => s.class === c) ? '' : S.spare.count ? c : ''; SPARE_ACTS.shelf(); readShelf().then(() => { if (!onShelf().length) { view.kind = ''; saveHash(); draw(); } }); },
  shelfKind(el) { view.kind = el.dataset.id; saveHash(); draw(); },
  shelfFlag(el) { view.flag = el.dataset.id; saveHash(); draw(); },
  async openSpare(el) { const key = el.dataset.key; if (view.group !== SHELF) { view.group = SHELF; view.kind = ''; view.flag = 'all'; await readShelf(); } openSpare(key, true); },
  async spareSave() {
    // What is typed while the answer is on its way counts as typed anew.
    const texts = noted();
    noteDirty = false;
    const said = await press('spare-note', { key: view.spare, ...texts });
    if (said.ok) await readSpare(); else noteDirty = true;
  },
  async spareRemove() { await keepNote(); const said = await press('spare-remove', { key: view.spare }); if (said.ok) closeSpare(); },
  giveSpare() { openGive({ key: view.spare }, spareSrc(spare)); },
  giveBack() { openGive({ key: view.spare }, spareSrc(spare), spare.for); },
  giveTo(el) { openGive({ key: view.spare }, spareSrc(spare), el.dataset.id); },
  giveShown() { const { f } = chosen(detail); if (f) openGive({ id: view.open, n: f.n }, finalSrc(view.open, f)); },
  giveCand(el) { openGive({ id: view.open, seed: el.dataset.seed }, `/picture?kind=candidate&id=${enc(view.open)}&seed=${el.dataset.seed}`); },
  giveChoose(el) { giveChoose(el.dataset.id); },
  giveAgain,
  giveNo: closeGive,
  async giveYes() {
    const { what, to, place, old } = give;
    closeGive();
    await keepNote();
    await given(await press('give', { key: what.key, id: what.id, n: what.n, seed: what.seed == null ? undefined : Number(what.seed), to, place, old }), what);
  },
  // A thing without a picture takes a spare: there is nothing to ask.
  async takeSpare(el) { const what = { key: el.dataset.key }; await given(await press('give', { ...what, to: view.open }), what); },
  aside() {
    const d = detail, { f } = chosen(d), body = { id: d.id, n: f.n };
    const go = async use => { const said = await press('set-aside', use ? { ...body, use } : body); if (said.ok) { pick = 0; await readDetail(); } };
    if (!d.candidates.length) { go(); return; }
    ask('Set aside as spare', `<p>This picture goes to the shelf of spare pictures. ${esc(d.name)} has ${count(d.candidates.length, 'picture', 'pictures')} to choose from. Is one of them to take its place?</p>
      <div class="pickone"><label><input type="radio" name="use" value="" checked><span class="nopic">none</span></label>${d.candidates.map(c => `<label><input type="radio" name="use" value="${c.seed}"><img alt="" src="/picture?kind=candidate&id=${enc(d.id)}&seed=${c.seed}"></label>`).join('')}</div>`,
      'Set it aside', () => go(Number(($('#askBody input[name=use]:checked') || {}).value) || 0));
  },
  async asideCand(el) { const said = await press('set-aside', { id: view.open, seed: Number(el.dataset.seed) }); if (said.ok) await readDetail(); },
  async undoMove(el) {
    $('#toast').hidden = true;
    const said = await press('undo', { move: Number(el.dataset.n) });
    if (!said.ok) return;
    if (view.open) { pick = 0; await readDetail(); }
    if (view.group === SHELF) await readShelf();
  },
};

document.addEventListener('input', e => {
  if (e.target.id === 'giveFind') { give.q = e.target.value; drawGive(); }
  if (e.target.id === 'sNote' || e.target.id === 'sMakeNote') noteDirty = true;
});
document.addEventListener('change', e => {
  if (e.target.id === 'sMake') { noteDirty = true; $('#sMakeNote').hidden = !e.target.checked; if (e.target.checked) $('#sMakeNote').focus(); }
  if (e.target.name === 'gplace') { give.place = Number(e.target.value); drawGive(); }
  if (e.target.name === 'gold') give.old = e.target.value;
});
