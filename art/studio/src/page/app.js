// Gravitas Art Studio: the page. It asks the program once a second where things stand (/api/state) and draws that;
// a button tells the program what was pressed (/api/<button>) and shows the sentence it answers.
'use strict';

const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const count = (n, one, many) => (n === 1 ? '1 ' + one : n + ' ' + many);
const enc = encodeURIComponent;

// How large the game shows each kind of picture (in pixels of the game's own screen).
const SHOWN = {
  item: [{ w: 96, h: 96, cap: 'In the game, 96 by 96' }],
  follower: [{ w: 96, h: 96, cap: 'In the game, 96 by 96' }],
  figure: [{ w: 192, h: 256, cap: 'In a fight, 192 by 256' }],
  place: [{ w: 364, h: 150, cap: 'As a banner, 364 by 150' }],
  background: [{ w: 576, h: 240, cap: 'Behind a fight, here at 576 by 240' }],
  person: [{ w: 110, h: 142, cap: 'In the game, 110 by 142' }],
  scene: [{ w: 380, h: 260, cap: 'Above the words of an event, here at 380 by 260' }],
  screen: [{ w: 512, h: 288, cap: 'The whole screen, here at 512 by 288' }],
};
const STATE_WORD = { finished: 'finished', missing: 'missing', waiting: 'waiting', painting: 'being painted', noprompt: 'no prompt yet' };
// The filters of a group. "one" is offered where a thing may have several pictures; "changed" and "strength" where they find something.
const FILTERS = [['all', 'All'], ['missing', 'Missing'], ['finished', 'Finished'], ['new', 'New since I last looked'], ['choose', 'With pictures to choose from'],
  ['one', 'With one picture only'], ['changed', 'Prompt changed since painted'], ['shape', 'Painted in the old shape'], ['strength', 'Painted at another strength']];
const several = cls => ((A && A.classes[cls]) || {}).variants > 1;
const most = cls => ((A && A.classes[cls]) || {}).variants || 1;
const strength = v => (v == null ? '' : Number(v).toFixed(Math.round(v * 10) === v * 10 ? 1 : 2));
// The size of files in plain words: "640 KB", "1.5 MB", "96 MB".
const mb = b => (b >= 1e7 ? Math.round(b / 1e6) + ' MB' : b >= 1e5 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB');

let A = null;            // the list of pictures and groups (/api/assets)
let S = null;            // where everything stands (/api/state)
let stateText = '';
// "spare", "kind" and "flag" belong to the shelf of spare pictures (spares.js). "q", "at", "all" and "before" belong to
// the search (search.js): the words in the field, the row the arrow keys chose, whether every row is shown, and where
// the page was before the search.
let view = { group: '', filter: 'all', open: '', list: [], spare: '', spares: [], kind: '', flag: 'all', q: '', at: 0, all: false, before: null };
let detail = null;       // the open picture in full (/api/asset)
let detailRow = '';      // its row of the state when the detail was read
let pick = 0;            // which of its pictures is shown large: the number in its file name, 0 for the main one
let asked = null;        // what the question sheet does when the designer agrees
let dirty = false;       // the designer has typed in the prompt and not saved
let addrOpen = false;
let toastTimer = 0, previewTimer = 0;

// ------------------------------------------------------------------ talking to the program

async function post(name, body) {
  try {
    const r = await fetch('/api/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
    return await r.json();
  } catch {
    return { ok: false, message: 'The program did not answer. Is its window still open?' };
  }
}

async function press(name, body, quiet) {
  const said = await post(name, body);
  if (said.message && !(quiet && said.ok)) toast(said.message, !said.ok, said.move);
  await tick(true);
  return said;
}

// "move": the number of a move of a picture. The answer then has a button beside it that takes the move back.
function toast(text, bad, move) {
  const t = $('#toast');
  t.textContent = text;
  if (move) t.insertAdjacentHTML('beforeend', ` <button class="btn small" type="button" data-act="undoMove" data-n="${move}">Undo</button>`);
  t.className = 'toast' + (bad ? ' bad' : '');
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, bad || move ? 12000 : 6000);
}

let ticking = false;
async function tick(now) {
  if (ticking && !now) return;
  ticking = true;
  try {
    const text = await (await fetch('/api/state', { cache: 'no-store' })).text();
    $('#offline').hidden = true;
    if (text !== stateText) {
      const next = JSON.parse(text);
      if (!A || A.version !== next.data) A = await (await fetch('/api/assets', { cache: 'no-store' })).json();
      S = next;
      stateText = text;
      draw();
      await sparesMoved();
    }
    if (view.open && S && rowText(view.open) !== detailRow) await readDetail();
  } catch {
    $('#offline').hidden = false;
  } finally {
    ticking = false;
  }
}

async function readDetail() {
  const id = view.open;
  if (!id) return;
  try {
    const r = await fetch('/api/asset?id=' + enc(id), { cache: 'no-store' });
    if (view.open !== id) return;
    if (!r.ok) { closeViewer(); return; }
    const fresh = await r.json();
    const first = !detail || detail.id !== fresh.id;
    detail = fresh;
    detailRow = rowText(id);
    drawViewer(first);
  } catch { /* the next round tries again */ }
}

// ------------------------------------------------------------------ counting

const rowOf = id => (S && S.assets[id]) || { s: 'missing' };
// What the open picture is read anew for: its own row, or a change to the prompts and the list.
const rowText = id => JSON.stringify([S.assets[id] || null, S.data, S.spare.v]);

function tally(ids) {
  // Things are counted, not pictures: a thing with three pictures is one finished thing. "room": things that can
  // get one more picture; "changed": pictures painted from a prompt that has changed since; "other": things with a
  // picture painted at another style strength than the one set now.
  // "remake": pictures that can be made again from their originals; "remakeNo": pictures that would need it and whose originals are elsewhere.
  const t = { all: ids.length, finished: 0, missing: 0, waiting: 0, noprompt: 0, fresh: 0, one: 0, room: 0, changed: 0, changedThings: 0, shape: 0, shapeThings: 0, other: 0, remake: 0, remakeNo: 0, choose: 0, each: 0, fine: 0 };
  for (const id of ids) {
    const r = rowOf(id);
    if (r.c) t.choose++;   // "choose": there are pictures beside it to choose from; "each": finished and not marked as good
    if (r.s === 'finished') {
      t.finished++;
      if (r.fine) t.fine++; else t.each++;
      if (r.n) t.fresh++;
      if (!r.k) t.one++;
      if (r.r) t.room++;
      // "changed": painted from a prompt that has changed since. "shape": the prompt is as it was, only the shape of the class is another.
      if (r.x > (r.xs || 0)) { t.changed += r.x - (r.xs || 0); t.changedThings++; }
      if (r.xs) { t.shape += r.xs; t.shapeThings++; }
      if (r.o) t.other++;
      t.remake += r.m || 0;
      t.remakeNo += r.mo || 0;
    }
    else if (r.s === 'waiting' || r.s === 'painting') t.waiting++;
    else if (r.s === 'noprompt') t.noprompt++;
    else t.missing++;
  }
  return t;
}

function bar(t) {
  const pc = n => (t.all ? (100 * n / t.all).toFixed(2) : 0) + '%';
  return `<div class="bar"><i class="f" style="width:${pc(t.finished)}"></i><i class="w" style="width:${pc(t.waiting)}"></i><i class="n" style="width:${pc(t.noprompt)}"></i></div>`;
}

function countsOf(t) {
  const parts = [count(t.finished, 'finished', 'finished'), t.missing + ' missing'];
  if (t.waiting) parts.push(t.waiting + ' waiting');
  if (t.noprompt) parts.push(t.noprompt + ' with no prompt yet');
  return parts;
}

const countsLine = t => `${count(t.all, 'picture', 'pictures')}: ${countsOf(t).join(', ')}.`;

const secs = n => (n < 1.5 ? 'a second' : n < 100 ? Math.round(n) + ' seconds' : Math.round(n / 60) + ' minutes');

function timeLeft(seconds) {
  if (seconds < 90) return 'about a minute';
  const minutes = Math.round(seconds / 60);
  if (minutes < 90) return `about ${minutes} minutes`;
  const h = Math.floor(minutes / 60), m = Math.round((minutes % 60) / 5) * 5;
  return `about ${count(h, 'hour', 'hours')}${m ? ' and ' + m + ' minutes' : ''}`;
}

function put(el, html) {
  if (el && el.__html !== html) { el.innerHTML = html; el.__html = html; }
}

// ------------------------------------------------------------------ the page

function draw() {
  if (!A || !S) return;
  drawComfy();
  drawPaint();
  drawBands();
  drawGroups();
  drawWork();
  put($('#foot'), `Gravitas Art Studio, build ${esc(A.build)}. The repository: ${esc(A.repo)}`);
  if (view.open && detail) drawViewer(false);
}

function drawComfy() {
  const c = S.comfy;
  let html = '<h3>ComfyUI</h3>';
  const about = [c.version && 'version ' + esc(c.version), esc(c.device)].filter(Boolean).join(', ');
  const there = `It answers at ${esc(c.address)}${about ? ' (' + about + ')' : ''}.`;
  if (c.state === 'ready' && c.late) {
    // Slow is not away: what ComfyUI last said about itself stays on show, and the box says that answers are late.
    html += `<div class="say"><span class="dot warn"></span><span>${c.busy ? 'ComfyUI is busy painting and answers slowly. That is normal.' : 'ComfyUI did not answer just now. The program asks again.'}</span></div>
      <div class="quiet">${there} The model ${esc(c.model)} and the LoRA ${esc(c.lora)} are there.${c.silent ? ` Its last answer came ${c.silent} seconds ago.` : ''}</div>`;
  } else if (c.state === 'ready') {
    html += `<div class="say"><span class="dot good"></span><span>ComfyUI is ready to paint.</span></div>
      <div class="quiet">${there} The model ${esc(c.model)} and the LoRA ${esc(c.lora)} are there.</div>`;
  } else if (c.state === 'notready') {
    html += `<div class="say"><span class="dot warn"></span><span>ComfyUI answers, but it cannot paint the pictures yet.</span></div>
      <div class="quiet">${there} What is not there:</div>
      <ul>${c.problems.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
  } else if (c.state === 'away' && c.since) {
    html += `<div class="say"><span class="dot bad"></span><span>ComfyUI has not answered since ${clock(c.since)}.</span></div>
      <div class="quiet">It answered before at ${esc(c.address || c.tried[0] || '')}. If ComfyUI was closed, start it and wait until its own window is ready.
      This page finds it by itself within a few seconds, and the pictures that wait are painted then.</div>`;
  } else if (c.state === 'away') {
    html += `<div class="say"><span class="dot bad"></span><span>ComfyUI does not answer.</span></div>
      <div class="quiet">Start ComfyUI and wait until its own window is ready. This page finds it by itself within a few seconds.
      ${c.tried.length ? 'Tried: ' + c.tried.map(esc).join(', ') + '.' : ''}</div>`;
  } else {
    html += '<div class="say"><span class="dot busy"></span><span>Looking for ComfyUI.</span></div>';
  }
  if (c.state !== 'ready' || addrOpen) {
    html += `<div class="row"><button class="btn small" type="button" data-act="check">Check again</button>
      ${addrOpen ? '' : '<button class="linkbtn small" type="button" data-act="addr">ComfyUI is at another address</button>'}</div>`;
  }
  if (addrOpen) {
    html += `<div class="addr"><input id="addrIn" type="text" spellcheck="false" placeholder="http://127.0.0.1:8188" value="${esc(c.named)}">
      <button class="btn small" type="button" data-act="addrSave">Use this address</button>
      <button class="btn small" type="button" data-act="addrClose">Close</button></div>
      <div class="quiet small">The address is what the browser shows when ComfyUI is open. Left empty, the program tries the usual ones.</div>`;
  }
  const el = $('#comfy');
  if (addrOpen && el.__html && el.contains(document.activeElement) && document.activeElement.id === 'addrIn') return;  // not while an address is typed
  put(el, html);
}

function drawPaint() {
  const l = S.line, c = S.comfy;
  const all = tally(Object.keys(A.assets));
  const running = l.handed.filter(h => h.running), handedOn = l.handed.filter(h => !h.quiet);
  const inLine = l.waiting + handedOn.length;
  // What is said here comes from the program in one piece with what the ComfyUI box says (line.now), so the two
  // boxes cannot contradict each other: while ComfyUI counts as away, nothing is said to be painted.
  let say, dot = '';
  if (l.now === 'painting') { say = `ComfyUI is painting: ${esc(l.name)}.`; dot = 'busy'; }
  else if (l.now === 'about') { say = 'ComfyUI is about to paint.'; dot = 'busy'; }
  else if (l.now === 'sounds') { say = 'ComfyUI is making sounds.'; dot = 'busy'; }
  else if (l.now === 'others') { say = 'ComfyUI is busy with other work.'; dot = 'busy'; }
  else if (l.now === 'waiting') { say = c.state === 'away' ? 'The pictures wait until ComfyUI answers again.' : c.state === 'notready' ? 'The pictures wait until ComfyUI is ready.' : 'The pictures wait until ComfyUI is found.'; dot = 'warn'; }
  else say = 'Nothing is being painted.';

  const notes = [], painting = l.now === 'painting';
  const behind = inLine - (running.some(h => !h.quiet) ? 1 : 0);
  if (inLine && painting && behind > 0) notes.push(`${count(behind, 'picture waits', 'pictures wait')} behind it.`);
  else if (inLine && !painting) notes.push(`${count(inLine, 'picture waits', 'pictures wait')} in the line.`);
  if (l.left && inLine && c.state === 'ready') notes.push(`Time left: ${timeLeft(l.left)}, at ${secs(l.average)} a picture.`);
  else if (!inLine && l.average) notes.push(`A picture took ${secs(l.average)} on average.`);
  if (l.warming && inLine && c.state === 'ready') notes.push('The first picture after ComfyUI starts can take a few minutes, because ComfyUI loads the model first.');
  else if (l.first && !l.average) notes.push(`The first picture took ${secs(l.first)}. It is slower than the rest, because ComfyUI loads the model for it. The time left is shown from the second picture on.`);
  if (l.now === 'sounds') notes.push('The pictures go on by themselves when the sounds are done.');
  if (l.now === 'others') notes.push('That work did not come from this program. The pictures wait behind it.');
  const slow = l.handed.find(h => h.slow);
  if (slow && c.state === 'ready') notes.push(`${esc(slow.name)} takes far longer than usual. Look at ComfyUI's own window.`);
  if (painting && running.some(h => h.quiet)) notes.push('Painting was stopped. ComfyUI finishes the picture it had begun, and it is kept.');

  const st = S.strength;
  const html = `<h3>Painting</h3>
    <div class="say">${dot ? `<span class="dot ${dot}"></span>` : ''}<span>${say}</span></div>
    <div class="quiet">${notes.join(' ') || 'Press a button to have every missing picture painted, one after the other: group by group, or in random order, so that every group fills up bit by bit.'}</div>
    <div class="row">
      <button class="btn main" type="button" data-act="paintAll" ${all.missing ? '' : 'disabled'}>Paint everything that is missing${all.missing ? ' (' + all.missing + ')' : ''}</button>
      <button class="btn" type="button" data-act="paintAllMixed" ${all.missing || l.waiting > 1 ? '' : 'disabled'} title="Every missing picture goes into the line, and everything that waits is put into random order. Cards, places, and people are then painted mixed, so every group fills up bit by bit. A picture you asked for with a button of its own keeps its place at the front.">Paint the missing ones in random order</button>
      <button class="btn" type="button" data-act="stop" ${inLine ? '' : 'disabled'}>Stop painting</button>
    </div>
    <div class="strength" id="strength"><span class="sl">Style strength: <b>${strength(st.now)}</b></span>
      <span class="seg">${st.choices.map(v => `<button type="button" data-act="strength" data-v="${v}" class="${Math.abs(v - st.now) < 0.0001 ? 'on' : ''}" title="Paint the next pictures at style strength ${strength(v)}">${strength(v)}</button>`).join('')}</span>
      <span class="quiet small">How strongly the style is laid over a picture. Lower can give cleaner hands and weapons, and less of the look. It holds for the pictures painted from now on.</span></div>
    <div class="total">${bar(all)}<span>${all.finished} of ${all.all} pictures are finished</span>${S.disk.bytes ? `<span class="quiet small" id="disk">Their files take ${mb(S.disk.bytes)} in art/final.</span>` : ''}
      ${S.spare.count ? `<span class="quiet small" id="spareline">${count(S.spare.count, 'spare picture takes', 'spare pictures take')} ${mb(S.spare.bytes)} in art/spare.</span>` : ''}</div>`;
  put($('#paint'), html);
}

function drawBands() {
  let html = '';
  for (const p of [...S.problems, S.spare.problem, S.spare.unfinished]) if (p) html += `<div class="band bad">${esc(p)}</div>`;
  // Finished pictures the first version saved as JPEGs, or at another size than their class keeps now.
  const all = tally(Object.keys(A.assets)), k = S.disk;
  const elsewhere = all.remakeNo ? ` ${count(all.remakeNo, 'more picture would need it, and its painted original is', 'more pictures would need it, and their painted originals are')} not on this computer: ${all.remakeNo === 1 ? 'it stays as it is' : 'they stay as they are'}.` : '';
  // Pictures that are to be painted again anyway need no making again first.
  const again = !k.remakeRepaint ? '' : k.remakeRepaint === all.remake
    ? ` ${all.remake === 1 ? 'It is' : 'All of them are'} also marked "the prompt has changed" or "old shape". If you mean to paint ${all.remake === 1 ? 'it' : 'them'} again, do that instead: a picture that is painted anew is saved without loss from the start.`
    : ` ${k.remakeRepaint} of them ${k.remakeRepaint === 1 ? 'is' : 'are'} also marked "the prompt has changed" or "old shape". If you mean to paint ${k.remakeRepaint === 1 ? 'it' : 'those'} again, do that first: a picture that is painted anew is saved without loss from the start.`;
  if (k.making) {
    html += `<div class="band warn" id="sharper"><div class="row"><span class="grow"><b>Finished pictures are being made again from their originals. ${k.making === 1 ? '1 is' : k.making + ' are'} left.</b>
      Nothing is painted. This takes about a second for each picture, and the page can be used meanwhile.</span>
      <button class="btn" type="button" disabled>Making them again</button></div></div>`;
  } else if (all.remake) {
    html += `<div class="band warn" id="sharper"><div class="row"><span class="grow"><b>${count(all.remake, 'finished picture', 'finished pictures')} can be made sharper from ${all.remake === 1 ? 'its original' : 'their originals'}.</b>
      Nothing is painted: each is cut as before and saved again without loss, at the size the game keeps now.
      ${all.remake === 1 ? 'Its file takes' : 'Their files take'} ${mb(k.remakeNow)} now and will take about ${mb(k.remakeThen)}. That is the price of pictures that lose nothing, and it is what GitHub Desktop will send.${elsewhere}${again}</span>
      <button class="btn main" type="button" data-act="remakeAll">Make them again</button></div></div>`;
  } else if (k.said) {
    html += `<div class="band" id="sharper">${esc(k.said)}${k.bytes ? ` All finished pictures together take ${mb(k.bytes)} now.` : ''}</div>`;
  } else if (all.remakeNo) {
    html += `<div class="band" id="sharper">${count(all.remakeNo, 'finished picture is', 'finished pictures are')} saved the older way, as ${all.remakeNo === 1 ? 'a JPEG' : 'JPEGs'} or at a smaller size, and ${all.remakeNo === 1 ? 'its painted original is' : 'their painted originals are'} not on this computer.
      ${all.remakeNo === 1 ? 'It stays as it is' : 'They stay as they are'} until ${all.remakeNo === 1 ? 'it is' : 'they are'} painted again, or made again on the computer that painted ${all.remakeNo === 1 ? 'it' : 'them'}.</div>`;
  }
  const l = S.line;
  if (l.notice || l.failures.length) {
    html += `<div class="band bad" id="failures">${l.notice ? `<div>${esc(l.notice)}</div>` : `<div>${l.failures.length === 1 ? 'A picture could not be painted. The program went on with the next one.' : 'Some pictures could not be painted. The program went on with the next ones.'}</div>`}
      <ul>${l.failures.map(f => `<li><button class="linkbtn" type="button" data-act="open" data-id="${esc(f.id)}">${esc(f.name)}</button>: ${esc(f.why)}</li>`).join('')}</ul>
      <button class="btn small" type="button" data-act="clear">Clear this list</button></div>`;
  }
  put($('#bands'), html);
}

function drawGroups() {
  const all = tally(Object.keys(A.assets));
  let html = `<button class="grp all ${view.group ? '' : 'on'}" type="button" data-act="overview"><span class="gl">All pictures</span><span class="gc">${all.finished} of ${all.all}</span>${bar(all)}</button>${shelfButton()}`;
  let cards = false, after = false;
  for (const g of A.groups) {
    // The groups of cards stand under a line of their own, and so do the groups that follow them: they are no schools of cards.
    if (!cards && g.id.startsWith('cards-')) { cards = true; html += '<div class="gsep">Cards, by school</div>'; }
    else if (cards && !after && !g.id.startsWith('cards-')) { cards = false; after = true; html += '<div class="gsep">People, scenes, and screens</div>'; }
    const t = tally(g.ids);
    const label = cards ? g.label.replace(/^Cards: /, '') : g.label;
    html += `<button class="grp ${view.group === g.id ? 'on' : ''}" type="button" data-act="group" data-id="${esc(g.id)}" title="${esc(countsLine(t))}">
      <span class="gl">${esc(label[0].toUpperCase() + label.slice(1))}</span><span class="gc">${t.finished} of ${t.all}</span>${bar(t)}</button>`;
  }
  put($('#groups'), html);
}

function listed(group) {
  return group.ids.filter(id => {
    const r = rowOf(id);
    if (view.filter === 'missing') return r.s !== 'finished';
    if (view.filter === 'finished') return r.s === 'finished';
    if (view.filter === 'choose') return r.c;
    if (view.filter === 'new') return r.s === 'finished' && r.n;
    if (view.filter === 'one') return r.s === 'finished' && !r.k;
    if (view.filter === 'changed') return r.s === 'finished' && r.x > (r.xs || 0);
    if (view.filter === 'shape') return r.s === 'finished' && r.xs;
    if (view.filter === 'strength') return r.s === 'finished' && r.o;
    return true;
  });
}

// The filters a group offers, each with the number it would show where that helps.
function filtersOf(group, t) {
  const on = id => view.filter === id;
  return FILTERS.filter(([id]) => id === 'one' ? several(group.class) : id === 'changed' ? t.changedThings || on(id) : id === 'shape' ? t.shapeThings || on(id) : id === 'strength' ? t.other || on(id) : id === 'choose' ? t.choose || on(id) : true)
    .map(([id, label]) => {
      const n = { new: t.fresh, choose: t.choose, changed: t.changedThings, shape: t.shapeThings, strength: t.other }[id];
      const title = id === 'strength' ? `Pictures painted at another style strength than the one set now (${strength(S.strength.now)})`
        : id === 'changed' ? 'Pictures painted from a prompt that has been changed since' : id === 'shape' ? 'Pictures in a shape their class no longer has, painted from a prompt that is still the same. The game cuts them to fit' : id === 'one' ? 'Things that have exactly one picture in the game' : id === 'choose' ? 'Beside the picture in the game there are others you have painted and not decided on. Open one: "Use this one" takes a new picture, "Keep this one" keeps the old' : '';
      return `<button type="button" data-act="filter" data-id="${id}" class="${on(id) ? 'on' : ''}" ${title ? `title="${esc(title)}"` : ''}>${label}${n ? ' (' + n + ')' : ''}</button>`;
    }).join('');
}

function drawWork() {
  const work = $('#work');
  leftSearch();
  if (view.group === SEARCH) { drawSearch(work); return; }
  if (view.group === SHELF) { drawShelf(work); return; }
  const group = A.groups.find(g => g.id === view.group);
  if (!group) { drawOverview(work); return; }
  if (work.dataset.kind !== 'group') { work.innerHTML = '<div id="ghead"></div><div class="grid" id="grid"></div><div id="gnone"></div>'; work.dataset.kind = 'group'; work.__html = null; }
  const t = tally(group.ids), many = several(group.class);
  put($('#ghead'), `<div class="head"><div><h2>${esc(group.label)}</h2><div class="counts">${esc(countsLine(t))}${many ? ` A thing of this group may have up to ${most(group.class)} pictures in the game.` : ''}</div></div>
      <div class="filters">${filtersOf(group, t)}</div></div>
    <div class="tools"><button class="btn main" type="button" data-act="paintGroup" ${t.missing ? '' : 'disabled'}>Paint the missing ones of this group${t.missing ? ' (' + t.missing + ')' : ''}</button>
      ${many ? `<button class="btn" type="button" data-act="askMore" ${t.room ? '' : 'disabled'} title="One further picture for each thing of this group that has a picture already">Paint one more picture of each${t.room ? ' (' + t.room + ')' : ''}</button>` : ''}
      ${t.each ? `<button class="btn" type="button" data-act="askEach" title="One new picture for each finished one of this group, to compare. Nothing is replaced, and pictures you marked as good are left out">Paint a new one of each to choose from (${t.each})</button>` : ''}
      ${t.changed ? `<button class="btn" type="button" data-act="askChanged" title="The pictures of this group that were painted from a prompt that has changed since">Paint these again (${t.changed})</button>` : ''}
      ${t.shape ? `<button class="btn" type="button" data-act="askShape" title="The pictures of this group that are in a shape their class no longer has. Their prompt is as it was and the game cuts them to fit, so they need no new painting">Paint the old shapes again (${t.shape})</button>` : ''}
      ${t.fresh ? '<button class="btn" type="button" data-act="lookedGroup">Mark all as looked at</button>' : ''}
      <span class="quiet small">Click a picture to open it. The arrow keys then go to the one before and the next.</span></div>`);

  const ids = listed(group), grid = $('#grid');
  const [kw, kh] = (A.classes[group.class] || {}).keep || [1, 1];
  grid.className = 'grid' + (kw / kh > 1.6 ? ' wide' : '');
  const have = new Map([...grid.children].map(el => [el.dataset.id, el]));
  let before = null;
  for (const id of ids) {
    let el = have.get(id);
    if (!el) { el = document.createElement('button'); el.type = 'button'; el.dataset.act = 'open'; el.dataset.id = id; }
    have.delete(id);
    const r = rowOf(id), html = tileHtml(id, r, kw, kh);
    if (el.__html !== html) { el.innerHTML = html; el.__html = html; el.className = 'tile s-' + r.s; }
    const place = before ? before.nextSibling : grid.firstChild;
    if (place !== el) grid.insertBefore(el, place);
    before = el;
  }
  for (const el of have.values()) el.remove();
  const none = { all: 'This group has no pictures.', missing: 'No picture of this group is missing.', finished: 'No picture of this group is finished yet.',
    new: 'There is no finished picture here that you have not looked at.', choose: 'No thing of this group has pictures to choose from.', one: 'No thing of this group has exactly one picture.',
    changed: 'No picture of this group was painted from an older prompt.', shape: 'No picture of this group is in an older shape with its prompt as it was.', strength: `Every picture of this group was painted at the style strength set now (${strength(S.strength.now)}).` }[view.filter];
  put($('#gnone'), ids.length ? '' : `<div class="empty">${none}</div>`);
}

// What a tile says about its picture, the most pressing first. A row of the search says the same (search.js).
function tileLines(r) {
  const lines = [];
  if (r.s === 'finished') {
    if (r.slow) lines.push(['err', 'the new one takes far longer than usual']);
    else if (r.e) lines.push(['err', 'the new one could not be painted']);
    else if (r.b) lines.push(['note', r.cj ? 'a new one to choose from is on its way' : 'another is on its way']);
    if (r.fine) lines.push(['', 'marked as good']);
    if (r.g) lines.push(['note', `painted for ${r.g}`]);
    if (r.pc) lines.push(['look', r.k && r.pc < r.k ? `the prompt has changed since ${r.pc} of these were painted` : r.k ? 'the prompt has changed since these were painted' : 'the prompt has changed since this was painted']);
    if (r.sh) lines.push(['look', 'painted in the old shape']);
    // The strength a picture was painted at, where it is another than the one set now: first, where the group is looked at for it.
    if (r.o) lines[view.filter === 'strength' ? 'unshift' : 'push'](['note', `painted at strength ${strength(r.ov)}`]);
    if (r.look) lines.push(['look', 'much was cut off: have a look']);
    else if (r.cut) lines.push(['note', r.cut]);
    if (r.whole) lines.push(['note', 'kept whole']);
    if (!lines.length) lines.push(['', 'finished']);
  } else lines.push(r.slow ? ['err', 'takes far longer than usual'] : r.e ? ['err', 'could not be painted'] : ['', STATE_WORD[r.s] || r.s]);
  return lines;
}

function tileHtml(id, r, kw, kh) {
  const a = A.assets[id], lines = tileLines(r);
  let pic = r.s === 'finished' ? `<img loading="lazy" alt="" src="/picture?kind=final&id=${enc(id)}&t=${r.t}">${r.n ? '<span class="badge">new</span>' : ''}`
    : `<span class="none">${STATE_WORD[r.s] || r.s}</span>`;
  if (r.c) pic += `<span class="badge right" title="Painted, and not in the game: open it to choose">+${r.c} to choose</span>`;
  if (r.k) pic += `<span class="badge low">${r.k} pictures</span>`;
  return `<div class="pic" style="aspect-ratio:${kw}/${kh}">${pic}</div>
    <div class="cap"><span class="name">${esc(a.name)}</span>${lines.slice(0, 2).map(([c, t]) => `<span class="st ${c}">${esc(t)}</span>`).join('')}</div>`;
}

function drawOverview(work) {
  work.dataset.kind = 'overview';
  const all = tally(Object.keys(A.assets));
  let html = `<div class="head"><div><h2>All pictures</h2><div class="counts">${esc(countsLine(all))} Choose a group to see its pictures.</div></div></div><div class="cards">`;
  for (const g of A.groups) {
    const t = tally(g.ids);
    const some = g.ids.filter(id => rowOf(id).s === 'finished').slice(0, 6);
    const num = (n, word, cls) => `<div class="num ${cls} ${n ? '' : 'zero'}"><b>${n}</b><span>${word}</span></div>`;
    html += `<div class="gcard" data-act="group" data-id="${esc(g.id)}" role="button" tabindex="0">
      <div class="gt"><h3>${esc(g.label)}</h3><span class="of">${t.finished} of ${t.all}</span></div>
      ${bar(t)}
      <div class="nums">${num(t.finished, 'finished', 'f')}${num(t.missing, 'missing', 'm')}${num(t.waiting, 'waiting', 'w')}${num(t.noprompt, 'no prompt yet', 'n')}</div>
      ${t.choose ? `<div class="tochoose">${count(t.choose, 'has', 'have')} pictures to choose from</div>` : ''}
      <div class="strip">${[0, 1, 2, 3, 4, 5].map(i => `<div>${some[i] ? `<img loading="lazy" alt="" src="/picture?kind=final&id=${enc(some[i])}&t=${rowOf(some[i]).t}">` : ''}</div>`).join('')}</div>
    </div>`;
  }
  put(work, html + '</div>');
}

// ------------------------------------------------------------------ one picture, open

function openAsset(id, list) {
  if (!A || !A.assets[id]) return;
  if (view.spare) { keepNote(); view.spare = ''; }
  const group = A.groups.find(g => g.id === A.assets[id].group);
  if (list) view.list = list;
  else if (!view.list.includes(id)) view.list = group ? (view.group === group.id ? listed(group) : group.ids) : [id];
  if (!view.list.includes(id)) view.list = group ? group.ids : [id];
  // A picture that the search found stays with what was found: "Back" goes there, not to its group.
  if (group && view.group !== group.id && !(list && view.group === SEARCH)) { view.group = group.id; view.filter = 'all'; }
  view.open = id;
  detail = null;
  dirty = false;
  detailRow = '';
  pick = 0;
  if ($('#viewer').hidden) $('#viewer').replaceChildren();   // or the picture that was open last would stand there until this one has been read
  $('#viewer').hidden = false;
  $('#viewer').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  saveHash();
  draw();
  readDetail();
  if (rowOf(id).n) post('looked', { ids: [id] }).then(() => tick(true));
}

function closeViewer() {
  if (view.spare) { closeSpare(); return; }
  const was = view.open;
  view.open = '';
  detail = null;
  dirty = false;           // what was typed into its prompt and not saved went with the picture
  $('#viewer').hidden = true;
  document.body.style.overflow = '';
  saveHash();
  draw();
  if (view.group === SEARCH) backToHits(was);
}

function step(by) {
  if (view.spare) { stepSpare(by); return; }
  const at = view.list.indexOf(view.open);
  const next = view.list[at + by];
  if (next) openAsset(next, view.list);
}

// The picture of the open thing that is shown large: the one that was clicked, or else its main picture. Where the
// clicked one is being painted again, there is no picture in its place for the moment, and "job" says so.
function chosen(d) {
  const picked = pick ? d.pictures.find(p => p.n === pick) : null;
  const job = pick && !picked ? d.jobs.find(j => !j.candidate && j.slot === pick) : null;
  return { f: picked || (job ? null : d.final) || null, job, n: picked ? picked.n : job ? pick : d.final ? d.final.n : 0 };
}

const finalSrc = (id, f) => `/picture?kind=final&id=${enc(id)}&n=${f.n}&t=${f.t}`;

function drawViewer(first) {
  const v = $('#viewer'), d = detail;
  if (!d) return;
  if (first || !v.firstChild) {
    v.innerHTML = `<div class="vtop" id="vtop"></div><div class="vbody"><div><div id="vstrip"></div><div id="vbig"></div><div class="acts" id="vacts"></div><div class="row moverow" id="vmove"></div><div class="sparesfor" id="vspares"></div><div class="meta" id="vmeta"></div><div id="vswitch"></div></div>
      <div class="side"><section><h3>As the game shows it</h3><div class="shows"><div id="vshows"></div><div class="about" id="vfacts"></div></div><div class="how" id="vhow"></div></section>
        <section id="vprompt"></section>
        <section><h3>The whole prompt, as it is sent to ComfyUI</h3><div class="full" id="vfull"></div><div class="problem" id="vproblem"></div></section></div></div>`;
    for (const el of v.querySelectorAll('[id]')) el.__html = null;
  }
  const r = rowOf(d.id), at = view.list.indexOf(d.id), group = A.groups.find(g => g.id === d.group);
  put($('#vtop'), `<button class="btn" type="button" data-act="close">Back to ${view.group === SEARCH ? 'the search' : esc(group ? group.label : 'the pictures')}</button>${view.group === SEARCH ? '' : FIND_BUTTON}
    <div class="grow"><h2>${esc(d.name)}</h2></div><span class="kind">${esc(d.classLabel)}</span>
    <button class="btn" type="button" data-act="prev" ${at > 0 ? '' : 'disabled'} title="Left arrow key">&#8592; Before</button>
    <span class="pos">${at + 1} of ${view.list.length}</span>
    <button class="btn" type="button" data-act="next" ${at < view.list.length - 1 ? '' : 'disabled'} title="Right arrow key">Next &#8594;</button>`);

  const many = d.variants > 1, pictures = d.pictures || [];
  const { f, job: repainting, n: shown } = chosen(d);
  const [pw, ph] = d.paint || [1, 1], [kw, kh] = d.keep || [1, 1];
  const src = f ? finalSrc(d.id, f) : '';
  const mine = d.jobs.filter(j => !j.candidate), here = mine.filter(j => !f && !repainting ? true : j.slot === shown), further = mine.filter(j => j.slot !== shown);
  const waitingNow = here.some(j => j.state === 'waiting'), paintingNow = here.some(j => j.state === 'painting');

  // in the game: every picture the thing has, the main one first; a click shows one large
  let strip = '';
  if (many && (pictures.length || mine.length)) {
    const cells = pictures.map(p => ({ n: p.n, p })).concat(mine.filter(j => !pictures.some(p => p.n === j.slot)).map(j => ({ n: j.slot, j })))
      .sort((a, b) => (b.p && b.p.main ? 1 : 0) - (a.p && a.p.main ? 1 : 0) || a.n - b.n);
    strip = `<div class="strip2"><div class="sh"><h3>In the game</h3><span class="quiet">${pictures.length ? count(pictures.length, 'picture', 'pictures') : 'no picture yet'}${pictures.length > 1 ? '. Click one to see it large.' : '.'}
        A thing of this kind may have up to ${d.variants}.</span></div><div class="thumbs">`;
    for (const c of cells) {
      const on = c.n === shown ? ' on' : '';
      strip += c.p
        ? `<button type="button" class="thumb${on}" data-act="pick" data-n="${c.n}" title="art/final/${esc(c.p.file)}" style="aspect-ratio:${kw}/${kh}"><img alt="" src="${finalSrc(d.id, c.p)}">${c.p.main ? '<span class="mark">main picture</span>' : ''}${c.p.promptChanged ? '<span class="mark warn">older prompt</span>' : c.p.oldShape ? '<span class="mark warn">old shape</span>' : ''}</button>`
        : `<button type="button" class="thumb wait${on}${c.j.state === 'painting' ? ' painting' : ''}" data-act="pick" data-n="${c.n}" style="aspect-ratio:${kw}/${kh}">${c.j.state === 'painting' ? 'being painted' : 'waiting'}</button>`;
    }
    strip += '</div></div>';
  }
  put($('#vstrip'), strip);
  $('.vbody').classList.toggle('hasstrip', !!strip);

  // the picture, large; with others to choose from, they stand beside it
  const cjobs = d.jobs.filter(j => j.candidate), comparing = d.candidates.length + cjobs.length > 0;
  let now;
  if (f && f.hasOriginal && f.original && f.kept) {
    const [ow, oh] = f.original, [x, y, w, h] = f.kept, pc = (n, of) => (100 * n / of).toFixed(3) + '%';
    const cutAway = x > 0 || y > 0 || w < ow || h < oh, osrc = `/picture?kind=original&id=${enc(d.id)}&n=${f.n}&t=${f.t}`;
    now = `<div class="frame" style="--w:${ow};--h:${oh}" data-act="zoom" data-src="${osrc}" title="Click to see it as large as it was painted"><img alt="" src="${osrc}">
      ${cutAway ? `<div class="off" style="left:0;top:0;width:${pc(x, ow)};height:100%"></div><div class="off" style="right:0;top:0;width:${pc(ow - x - w, ow)};height:100%"></div>
        <div class="off" style="left:${pc(x, ow)};top:0;width:${pc(w, ow)};height:${pc(y, oh)}"></div><div class="off" style="left:${pc(x, ow)};bottom:0;width:${pc(w, ow)};height:${pc(oh - y - h, oh)}"></div>
        <div class="keepbox" style="left:${pc(x, ow)};top:${pc(y, oh)};width:${pc(w, ow)};height:${pc(h, oh)}"></div>` : ''}</div>`;
  } else if (f) {
    now = `<div class="frame" style="--w:${f.w};--h:${f.h}" data-act="zoom" data-src="${src}"><img alt="" src="${src}"></div>`;
  } else {
    const word = paintingNow ? 'being painted' : waitingNow ? 'waiting' : STATE_WORD[r.s] || 'missing';
    const why = paintingNow ? 'ComfyUI is painting this picture now. It appears here when it is done.'
      : waitingNow ? 'This picture waits in the line. It appears here when it is painted.'
      : d.problem ? esc(d.problem)
      : 'There is no picture yet. The game shows its placeholder in this place.';
    now = `<div class="nothing ${paintingNow ? 'painting' : ''}" style="--w:${pw};--h:${ph}"><div class="word">${word}</div><div class="quiet">${why}</div></div>`;
  }
  let big;
  if (!comparing) big = `<div class="big">${now}</div>`;
  else {
    const made = c => (c.strength == null ? '' : `<span class="made ${c.otherStrength ? '' : 'same'}">strength ${strength(c.strength)}</span>`);
    big = `<div class="compare ${pw / ph > 1.6 ? 'wide' : ''}"><div class="cell now"><div class="cp">${now}</div>
      <div class="cb"><span class="t">${f ? (pictures.length > 1 ? 'A picture of the game now' : 'The picture of the game now') : repainting && pictures.length ? 'Its new picture is on the way' : 'The game has no picture of it yet'}</span>${f ? made(f) + (f.seed == null ? '' : `<span class="seed">seed ${f.seed}</span>`) : ''}</div></div>`;
    for (const c of d.candidates) {
      const csrc = `/picture?kind=candidate&id=${enc(d.id)}&seed=${c.seed}`;
      big += `<div class="cell"><div class="cp"><div class="frame" style="--w:${pw};--h:${ph}" data-act="zoom" data-src="${csrc}" title="Click to see it as large as it was painted"><img alt="" src="${csrc}"></div></div>
        <div class="cb"><button class="btn main small" type="button" data-act="use" data-seed="${c.seed}">Use this one</button>
        ${many ? `<button class="btn small" type="button" data-act="add" data-seed="${c.seed}">Add to the game as another picture</button>` : ''}
        <button class="btn small" type="button" data-act="removeCand" data-seed="${c.seed}">Remove</button>${made(c)}<span class="seed">seed ${c.seed}</span>
        <span class="cellmove"><button class="linkbtn small" type="button" data-act="asideCand" data-seed="${c.seed}">Set aside as spare</button><button class="linkbtn small" type="button" data-act="giveCand" data-seed="${c.seed}">Give it to ${another(d.class)}</button>${c.paintedFor ? `<span class="quiet small">painted for ${esc(c.paintedFor)}</span>` : ''}</span></div></div>`;
    }
    for (const j of cjobs) big += `<div class="cell"><div class="cp"><div class="frame wait ${j.state === 'painting' ? 'painting' : ''}" style="--w:${pw};--h:${ph}">${j.state === 'painting' ? 'being painted' : 'waiting'}</div></div>
      <div class="cb"><span class="seed">seed ${j.seed}</span></div></div>`;
    const useNote = !f ? '"Use this one" makes that picture the picture of the game.'
      : pictures.length > 1 ? '"Use this one" puts that picture in the place of the one shown here. The one it replaces is then kept here to choose from.'
      : '"Use this one" makes that picture the picture of the game. The one it replaces is then kept here to choose from.';
    big += `</div><div class="quiet comparenote">${useNote}${many && f ? ' "Add to the game as another picture" keeps the pictures the game has and adds that one.' : ''} The pictures to choose from stay on this computer.</div>`;
  }
  put($('#vbig'), big);

  // the buttons: on a card as they always were; where a thing may have several pictures, they act on the one shown large
  const cannot = d.problem ? 'disabled' : '';
  let acts;
  if (f) {
    acts = `<button class="btn main" type="button" data-act="repaint" ${cannot}>Delete and paint again</button>
      <button class="btn" type="button" data-act="more" ${cannot}>Paint two more to choose from</button>
      ${!f.fine && (d.candidates.length || f.promptChanged || f.oldShape) ? `<button class="btn" type="button" data-act="keep" title="It is good as it is: its older prompt or shape is no longer pointed out, and painting the group again leaves it alone.${d.candidates.length ? ' The pictures to choose from go to the removed folder' : ''}">Keep this one</button>` : ''}
      ${many ? `<button class="btn" type="button" data-act="another" ${cannot}>Paint another picture of this</button>` : ''}
      ${many && !f.main ? '<button class="btn" type="button" data-act="main">Make this the main picture</button>' : ''}
      <button class="btn danger" type="button" data-act="delete">${many ? 'Remove from the game' : 'Delete'}</button>`;
  } else if (repainting && pictures.length) {
    acts = `<button class="btn" type="button" data-act="more" ${cannot}>Paint two more to choose from</button>
      ${many ? `<button class="btn" type="button" data-act="another" ${cannot}>Paint another picture of this</button>` : ''}`;
  } else {
    acts = `<button class="btn main" type="button" data-act="paint" ${cannot || (mine.length ? 'disabled' : '')}>Paint</button>
      <button class="btn" type="button" data-act="more" ${cannot}>Paint two more to choose from</button>`;
  }
  put($('#vacts'), acts);
  put($('#vmove'), moveRow(d, f));
  put($('#vspares'), f || pictures.length ? '' : sparesFor(d));

  // what is known about it
  let meta = '';
  if (d.error) meta += `<span class="err">${esc(d.error)}</span>`;
  if (f) {
    let told = f.paintedFor ? 'Painted for ' + f.paintedFor : 'Painted';
    if (f.painted) told += ' on ' + when(f.painted);
    if (f.seed != null) told += ' with seed ' + f.seed;
    if (f.original) told += `, at ${f.original[0]} by ${f.original[1]}`;
    meta += esc(`${told}. The game gets it at ${f.w} by ${f.h}.`);
    if (f.strength != null) meta += ` Its style strength is ${strength(f.strength)}${f.otherStrength ? `; the strength set now is ${strength(S.strength.now)}` : ''}.`;
    if (f.cut) meta += ` <span class="${f.look ? 'look' : ''}">${esc(f.cut[0].toUpperCase() + f.cut.slice(1))}.${f.look ? ' That is much: have a look whether it was a frame.' : ''}</span>`;
    if (f.hasOriginal && f.kept && (f.kept[2] < f.original[0] || f.kept[3] < f.original[1])) meta += ' The shaded part is not in the game\'s picture.';
    if (!f.hasOriginal) meta += ' Its painted original is not on this computer, so it is shown as the game gets it.';
    if (f.promptChanged) meta += ' <span class="look" id="vchanged">The prompt has changed since this was painted.</span>';
    if (f.oldShape) meta += ` <span class="look" id="voldshape">It was painted in the old shape of this class${f.original ? ` (${f.original[0]} by ${f.original[1]})` : ''}. It keeps that shape, and the game cuts it to fit. Only a new painting has the shape the class has now (${pw} by ${ph}).</span>`;
    if (f.fine) meta += ' <span id="vfine">You marked this picture as good. Painting the group again leaves it alone. <button class="linkbtn" type="button" data-act="unkeep">Take the mark back</button></span>';
    if (f.canRemake) meta += `<span class="remake" id="vremake"><span>This picture can be made sharper from its original. Nothing is painted: it is cut as before and saved again without loss, at ${f.sizeThen[0]} by ${f.sizeThen[1]}. Its file takes ${mb(f.bytes)} now and will take about ${mb(f.bytesThen)}.</span>
      <button class="btn small" type="button" data-act="remake">Make it again</button></span>`;
    else if (f.noOriginalToRemake) meta += ` <span id="vremake">It is saved the older way${f.jpeg ? ', as a JPEG' : ''}, and its painted original is not on this computer, so it cannot be made again here. It stays as it is.</span>`;
    if (here.length) meta += ' A new one is on its way and will take its place.';
  }
  if (many && further.length && (f || repainting)) meta += ` ${count(further.length, 'further picture of it is', 'further pictures of it are')} on the way.`;
  if (d.removed) meta += ` ${count(d.removed, 'earlier picture of it is', 'earlier pictures of it are')} in the removed folder.`;
  put($('#vmeta'), meta);

  put($('#vswitch'), f && f.hasOriginal ? `<label class="switch"><input type="checkbox" data-act="whole" ${f.whole ? 'checked' : ''}>
      <span><span class="t">Keep the whole picture</span><span class="d">${f.whole ? 'The search for a frame is off for this picture. Nothing is cut off.'
        : f.cut && !f.hand ? 'The painter added a frame, and the program cut it off. Turn this on if that was no frame.'
        : f.hand ? 'You set the edges of this picture by hand. Turning this on takes them back.'
        : 'The program found no frame the painter added, so nothing was cut off.'}</span></span></label>
      <div class="byhand"><button class="btn small" type="button" data-act="cutOpen">${f.hand ? 'Change the edges' : 'Set the edges by hand'}</button>${f.hand ? '<button class="linkbtn" type="button" data-act="cutBack">Let the program find the frame again</button>' : '<span class="quiet">When the program left a piece of a frame, or cut too much.</span>'}</div>` : '');

  // as the game shows it
  // A card shows its picture 230 wide, in the shape the class keeps; a picture in another shape is cut to fit, as in the game. Drawn over it is what the
  // game lays there: the dark plate with the words at the foot, and the marks of the cost and the kind in the two upper corners.
  const onCard = Math.round(230 * kh / kw);
  put($('#vshows'), (d.class === 'card' ? [{ w: 230, h: onCard, cap: `On a card, 230 by ${onCard}. The words lie on the dark foot; a card with many words covers more.`, over: '<i class="plate"></i><i class="mark"></i><i class="mark r"></i>' }] : SHOWN[d.class] || [{ w: kw, h: kh, cap: `${kw} by ${kh}` }]).map(s =>
    `<div class="show"><div class="field" style="width:${s.w}px;height:${s.h}px">${f ? `<img alt="" src="${src}">${s.over || ''}` : 'placeholder'}</div><div class="cap" style="max-width:${Math.max(s.w, 180)}px">${s.cap}</div></div>`).join(''));
  put($('#vhow'), pictures.length > 1 ? `The game shows one of these ${pictures.length} pictures. Which one is fixed for a whole run, so a thing looks the same from the start of a run to its end, and can look different in the next run.` : '');

  // the prompt: drawn anew only when the designer is not in the middle of writing
  if (first || !dirty) {
    const p = d.prompt, fromFile = p.from && p.from !== 'edited', shots = d.shots || [];
    // The kind of picture chooses the sentence the subject and the setting are set into. A prompt that names none,
    // or one the class does not have, is shown as it is: the usual sentence of the class is used for it.
    let kinds = '';
    if (shots.length) {
      const known = shots.some(x => x.id === p.shot), wrote = p.from === 'edited' ? d.written && d.written.shot : p.shot;
      kinds = `<label for="pShot"><b>Kind of picture</b>: how the subject is shown</label><select id="pShot">
        ${p.shot && !known ? `<option value="${esc(p.shot)}" selected>${esc(p.shot)} (not a kind this class has)</option>` : ''}
        ${!p.shot ? '<option value="" selected>Not chosen: the usual view of this class</option>' : ''}
        ${shots.map(x => `<option value="${esc(x.id)}" ${x.id === p.shot ? 'selected' : ''}>${esc(x.label)}${x.id === wrote ? ' (recommended for this picture)' : ''}</option>`).join('')}</select>
        <div class="shotnote" id="vshotnote"></div>`;
    }
    put($('#vprompt'), `<h3>The prompt</h3>${kinds}
      <label for="pSubject"><b>Subject</b>: what is seen</label><textarea id="pSubject" rows="4" spellcheck="true">${esc(p.subject)}</textarea>
      ${d.needsSetting ? `<label for="pSetting"><b>Setting</b>: where it is</label><textarea id="pSetting" rows="3" spellcheck="true">${esc(p.setting)}</textarea><div class="shotnote" id="vsettingnote"></div>` : ''}
      <label for="pMood"><b>Mood</b>: one sentence on the feeling and the light</label><textarea id="pMood" rows="2" spellcheck="true">${esc(p.mood)}</textarea>
      <div class="row" style="margin-top:12px"><button class="btn" type="button" data-act="save">Save</button>
        <button class="btn main" type="button" data-act="savePaint">Save and paint again</button></div>
      <div class="from">${p.from === 'edited' ? `This prompt was changed on this page.${d.written ? ' <button class="linkbtn" type="button" data-act="written">Put back the one that was written for it</button>' : ''}`
        : fromFile ? `Written in prompts/${esc(p.from)}.` : 'No prompt has been written for this picture yet. Write one here, or wait for it to arrive with the next sync.'}</div>`);
    showFull(d.full, d.problem, d.shotNote);
  }

  put($('#vfacts'), factsHtml(d, f));
}

function showFull(full, problem, shotNote) {
  put($('#vfull'), full ? esc(full) : '<span class="quiet">There is no prompt to send yet.</span>');
  put($('#vproblem'), problem ? esc(problem) : '');
  put($('#vshotnote'), shotNote ? esc(shotNote) : '');
  // A kind of picture whose sentence has no place for a setting: the text is kept, and it is not sent.
  const d = detail, sel = $('#pShot');
  if (d && $('#vsettingnote')) {
    const shot = sel ? (d.shots || []).find(x => x.id === sel.value) : null;
    const takes = shot ? shot.setting : d.shots ? d.usualSetting : true;
    put($('#vsettingnote'), takes ? '' : 'This kind of picture has no setting. The text is kept, and it is not sent.');
  }
}

// The hour and the minute of a moment, as the clock of this computer shows them.
function clock(stamp) {
  const t = new Date(stamp);
  return isNaN(t) ? esc(stamp) : `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
}

function when(stamp) {
  const t = new Date(stamp);
  if (isNaN(t)) return stamp;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${t.getDate()} ${months[t.getMonth()]} ${t.getFullYear()} at ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
}

function factsHtml(d, f) {
  const words = key => key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  const show = v => Array.isArray(v) ? v.map(show).join(', ') : v && typeof v === 'object' ? Object.entries(v).map(([k, x]) => `${words(k)}: ${show(x)}`).join('; ') : String(v);
  let html = '<dl class="facts">';
  for (const [k, v] of Object.entries(d.facts || {})) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
    html += `<dt>${esc(words(k))}</dt><dd>${esc(show(v))}</dd>`;
  }
  html += `<dt>its file</dt><dd>art/final/${esc(f ? f.file : d.id + '.png')}</dd>`;
  return html + '</dl>';
}

function typed() {
  const t = { id: view.open, subject: $('#pSubject').value, setting: $('#pSetting') ? $('#pSetting').value : '', mood: $('#pMood').value };
  if ($('#pShot')) t.shot = $('#pShot').value;   // without the choice on the page, the kind of picture stays as it is
  return t;
}

async function preview() {
  const id = view.open;
  if (!id || !$('#pSubject')) return;
  const said = await post('preview', typed());
  if (view.open === id && dirty) showFull(said.full, said.problem, said.shotNote);
}

// The number of the picture a button acts on: the one shown large.
const shownNow = () => (detail ? chosen(detail).n : 0);

// A question before a button that starts many pictures at once: what it does, how many, and about how long.
function ask(title, html, yes, then) {
  asked = then;
  $('#askTitle').textContent = title;
  $('#askBody').innerHTML = html;
  $('#askYes').textContent = yes;
  $('#ask').hidden = false;
  $('#askYes').focus();
}

// What becomes of the pictures there are when many are painted again: they stay beside the new ones, unless the designer wants them replaced.
const oldOnes = n => `<div class="oldones"><label><input type="radio" name="oldones" value="beside" checked><span><b>${n === 1 ? 'It stays' : 'They stay'} in the game.</b> The new ${n === 1 ? 'one lies' : 'ones lie'} beside ${n === 1 ? 'it' : 'them'}, and you choose.</span></label>
  <label><input type="radio" name="oldones" value="replace"><span><b>${n === 1 ? 'It is' : 'They are'} replaced.</b> ${n === 1 ? 'It goes' : 'They go'} to the folder art/originals/removed on this computer, and until a new picture arrives the game shows its placeholder.</span></label></div>`;
const beside = () => { const r = $('#askBody input[value="replace"]'); return !(r && r.checked); };

function howLong(n) {
  const each = S.line.average;
  return each ? `${count(n, 'picture', 'pictures')} at ${secs(each)} each ${n === 1 ? 'takes' : 'take'} ${timeLeft(n * each)}.` : 'How long a picture takes has not been measured yet.';
}

function behindWhat() {
  const inLine = S.line.waiting + S.line.handed.filter(h => !h.quiet).length;
  return inLine ? ` They go behind the ${count(inLine, 'picture that waits', 'pictures that wait')} now.` : '';
}

// ------------------------------------------------------------------ where the page is, kept in the address

function saveHash() {
  const p = new URLSearchParams();
  if (view.group) p.set('g', view.group);
  if (view.filter !== 'all') p.set('f', view.filter);
  if (view.group === SEARCH && view.q.trim()) p.set('q', view.q.trim());
  if (view.group === SHELF && view.kind) p.set('k', view.kind);
  if (view.group === SHELF && view.flag !== 'all') p.set('w', view.flag);
  if (view.open) p.set('a', view.open);
  if (view.spare) p.set('s', view.spare);
  const hash = p.toString().replace(/%2F/g, '/');
  if (location.hash.slice(1) !== hash) history.replaceState(null, '', hash ? '#' + hash : location.pathname);
}

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  view.group = p.get('g') || '';
  view.filter = FILTERS.some(([id]) => id === p.get('f')) ? p.get('f') : 'all';
  view.kind = /^[a-z]+$/.test(p.get('k')) ? p.get('k') : '';
  view.flag = FLAGS.some(([id]) => id === p.get('w')) ? p.get('w') : 'all';
  view.q = view.group === SEARCH ? p.get('q') || '' : '';
  return { asset: p.get('a') || '', spare: p.get('s') || '' };
}

// ------------------------------------------------------------------ the buttons

const ACTS = {
  overview() { view.group = ''; view.filter = 'all'; if (view.open || view.spare) closeViewer(); saveHash(); draw(); scrollTo(0, 0); },
  group(el) { view.group = el.dataset.id; view.filter = 'all'; view.list = []; saveHash(); draw(); scrollTo(0, 0); },
  filter(el) { view.filter = el.dataset.id; saveHash(); draw(); },
  open(el) { const g = A.groups.find(x => x.id === view.group); openAsset(el.dataset.id, g && g.ids.includes(el.dataset.id) ? listed(g) : null); },
  close: closeViewer,
  prev() { step(-1); },
  next() { step(1); },
  how() { $('#how').hidden = false; },
  closeHow() { $('#how').hidden = true; },
  askNo() { $('#ask').hidden = true; asked = null; },
  askYes() { const then = asked; $('#ask').hidden = true; asked = null; if (then) then(); },
  askMore() {
    const g = A.groups.find(x => x.id === view.group), n = g ? tally(g.ids).room : 0;
    if (!n) return;
    ask('Paint one more picture of each', `<p>${n === 1 ? '1 thing of this group has a picture and can get a further one. It' : n + ' things of this group have a picture and can get a further one. Each of them'} gets one more picture, with a new seed. The pictures there are already are kept.</p>
      <p>${howLong(n)}${behindWhat()} "Stop painting" ends it at any time.</p>`, n === 1 ? 'Paint 1 picture' : `Paint ${n} pictures`, () => press('paint-more', { group: view.group }));
  },
  askChanged() {
    const g = A.groups.find(x => x.id === view.group), n = g ? tally(g.ids).changed : 0;
    if (!n) return;
    ask('Paint these again', `<p>${n === 1 ? '1 picture of this group was painted from a prompt that has changed since. It is' : n + ' pictures of this group were painted from a prompt that has changed since. Each of them is'} painted again from the prompt as it is now. What becomes of the old ${n === 1 ? 'one' : 'ones'}?</p>${oldOnes(n)}
      <p>${howLong(n)}${behindWhat()}</p>`, n === 1 ? 'Paint 1 picture again' : `Paint ${n} pictures again`, () => press('paint-changed', { group: view.group, beside: beside() }));
  },
  askShape() {
    const g = A.groups.find(x => x.id === view.group), n = g ? tally(g.ids).shape : 0;
    if (!n) return;
    ask('Paint the old shapes again', `<p>${n === 1 ? '1 picture of this group is in a shape its class no longer has. Its prompt is as it was, and the game cuts it to fit, so it needs no new painting. If you want it in the new shape, it is' : n + ' pictures of this group are in a shape their class no longer has. Their prompts are as they were, and the game cuts them to fit, so they need no new painting. If you want them in the new shape, each of them is'} painted again from the same prompt. A new picture will not look like the old one. What becomes of the old ${n === 1 ? 'one' : 'ones'}?</p>${oldOnes(n)}
      <p>${howLong(n)}${behindWhat()}</p>`, n === 1 ? 'Paint 1 picture again' : `Paint ${n} pictures again`, () => press('paint-changed', { group: view.group, shapes: true, beside: beside() }));
  },
  askEach() {
    const g = A.groups.find(x => x.id === view.group), t = g ? tally(g.ids) : { each: 0 }, n = t.each;
    if (!n) return;
    ask('Paint a new one of each', `<p>${n === 1 ? '1 finished thing of this group gets' : n + ' finished things of this group get'} one new picture, painted from the prompt as it is now. It lies beside the picture there is, and nothing is replaced. The filter "With pictures to choose from" then shows them: "Use this one" takes the new picture, "Keep this one" keeps the old.</p>
      ${t.fine ? `<p>${t.fine === 1 ? '1 picture you marked as good is' : t.fine + ' pictures you marked as good are'} left out.</p>` : ''}
      <p>${howLong(n)}${behindWhat()}</p>`, n === 1 ? 'Paint 1 picture' : `Paint ${n} pictures`, () => press('paint-each', { group: view.group }));
  },
  keep() { press('keep', { id: view.open, n: shownNow(), fine: true }); },
  unkeep() { press('keep', { id: view.open, n: shownNow(), fine: false }); },
  strength(el) { press('strength', { value: Number(el.dataset.v) }); },
  remakeAll() { press('remake', {}); },
  async remake() { await press('remake', { id: view.open, n: shownNow() }); },
  pick(el) { pick = Number(el.dataset.n) || 0; drawViewer(false); },
  check() { press('check', {}, true); },
  addr() { addrOpen = true; draw(); const i = $('#addrIn'); if (i) i.focus(); },
  addrClose() { addrOpen = false; $('#comfy').__html = null; draw(); },
  async addrSave() { const said = await press('comfy', { address: $('#addrIn').value }); if (said.ok) { addrOpen = false; $('#comfy').__html = null; draw(); } },
  paintAll() { press('paint-missing', {}); },
  paintAllMixed() { press('paint-missing', { mixed: true }); },
  paintGroup() { press('paint-missing', { group: view.group }); },
  lookedGroup() { press('looked', { group: view.group }, true); },
  stop() { press('stop', {}); },
  clear() { press('clear', {}, true); },
  paint() { press('paint', { id: view.open }); },
  // "Delete and paint again" keeps the place of the picture, so the new one is shown large when it arrives.
  repaint() { const n = shownNow(); if (n) pick = n; press('repaint', { id: view.open, n }); },
  more() { press('more', { id: view.open, count: 2 }); },
  another() { press('another', { id: view.open }); },
  // After a picture left the game, or changed places with the main one, the main picture is the one shown large.
  async delete() { const said = await press('delete', { id: view.open, n: shownNow() }); if (said.ok) { pick = 0; if (detail) drawViewer(false); } },
  async main() { const said = await press('main', { id: view.open, n: shownNow() }); if (said.ok) { pick = 0; await readDetail(); } },
  use(el) { press('use', { id: view.open, seed: Number(el.dataset.seed), n: shownNow() }); },
  add(el) { press('add', { id: view.open, seed: Number(el.dataset.seed) }); },
  removeCand(el) { press('remove-candidate', { id: view.open, seed: Number(el.dataset.seed) }); },
  whole(el) { press('whole', { id: view.open, whole: el.checked, n: shownNow() }); },
  async save() { const said = await press('prompt', { ...typed(), paint: false }); if (said.ok) { dirty = false; await readDetail(); } },
  async savePaint() { const n = shownNow(); if (n) pick = n; const said = await press('prompt', { ...typed(), paint: true, n }); if (said.ok) { dirty = false; await readDetail(); } },
  written() {
    const w = detail && detail.written;
    if (!w) return;
    $('#pSubject').value = w.subject; if ($('#pSetting')) $('#pSetting').value = w.setting; $('#pMood').value = w.mood;
    const sel = $('#pShot');
    if (sel) {
      // The kind of picture that was written goes back with the texts; one the choice does not list yet is added to it.
      if (![...sel.options].some(o => o.value === w.shot)) sel.add(new Option(w.shot ? w.shot + ' (not a kind this class has)' : 'Not chosen: the usual view of this class', w.shot));
      sel.value = w.shot;
    }
    dirty = true;
    preview();
    toast('The written prompt is back in the fields. Press "Save" to keep it.');
  },
  zoom(el) {
    const z = document.createElement('div');
    z.className = 'zoom';
    z.innerHTML = `<img alt="" src="${esc(el.dataset.src)}">`;
    z.addEventListener('click', () => z.remove());
    document.body.appendChild(z);
  },
};
Object.assign(ACTS, SPARE_ACTS, SEARCH_ACTS, CUT_ACTS);

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el && !el.disabled && ACTS[el.dataset.act] && el.type !== 'checkbox') { ACTS[el.dataset.act](el); return; }
  if (e.target.id === 'how') $('#how').hidden = true;
  if (e.target.id === 'ask') ACTS.askNo();
  if (e.target.id === 'give') closeGive();
});
document.addEventListener('change', e => {
  if (e.target.matches('input[type=checkbox][data-act]')) ACTS[e.target.dataset.act](e.target);
  if (e.target.id === 'pShot') { dirty = true; preview(); }
});
document.addEventListener('input', e => {
  if (e.target.matches('#vprompt textarea')) {
    dirty = true;
    clearTimeout(previewTimer);
    previewTimer = setTimeout(preview, 250);
  }
});
document.addEventListener('keydown', e => {
  const zoom = $('.zoom');
  if (e.key === 'Escape') {
    if (zoom) zoom.remove();
    else if (!$('#ask').hidden) ACTS.askNo();
    else if (!$('#give').hidden) closeGive();
    else if (!$('#how').hidden) $('#how').hidden = true;
    else if (view.open || view.spare) closeViewer();
    else if (view.group === SEARCH || $('#findIn').value) endSearch();
    else if (e.target.id === 'findIn') e.target.blur();
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'addrIn') { ACTS.addrSave(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.gcard')) { e.preventDefault(); ACTS.group(e.target); return; }
  if (!(view.open || view.spare) || zoom || !$('#ask').hidden || !$('#give').hidden || e.target.matches('textarea, input, select') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
});
addEventListener('beforeunload', e => { if (dirty || noteDirty) e.preventDefault(); });

// ------------------------------------------------------------------ the start

(async function start() {
  const open = readHash();
  $('#findIn').value = view.q;
  await tick(true);
  const hits = A && view.group === SEARCH ? search(view.q.trim()) : [];
  if (open.asset && A && A.assets[open.asset]) openAsset(open.asset, hits.includes(open.asset) ? hits : null);
  else if (view.group === SHELF) { await readShelf(); if (open.spare && shelf && shelf.spares.some(s => s.key === open.spare)) openSpare(open.spare, true); }
  setInterval(tick, 1000);
})();
