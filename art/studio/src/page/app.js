// Gravitas Art Studio: the page. It asks the program once a second where things stand (/api/state) and draws that;
// a button tells the program what was pressed (/api/<button>) and shows the sentence it answers.
'use strict';

const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const count = (n, one, many) => (n === 1 ? '1 ' + one : n + ' ' + many);
const enc = encodeURIComponent;

// How large the game shows each kind of picture (in pixels of the game's own screen).
const SHOWN = {
  card: [{ w: 230, h: 230, cap: 'On a card, 230 by 230' }],
  item: [{ w: 96, h: 96, cap: 'In the game, 96 by 96' }],
  follower: [{ w: 96, h: 96, cap: 'In the game, 96 by 96' }],
  figure: [{ w: 192, h: 256, cap: 'In a fight, 192 by 256' }],
  place: [{ w: 364, h: 150, cap: 'As a banner, 364 by 150' }],
  background: [{ w: 576, h: 240, cap: 'Behind a fight, here at 576 by 240' }],
};
const STATE_WORD = { finished: 'finished', missing: 'missing', waiting: 'waiting', painting: 'being painted', noprompt: 'no prompt yet' };
const FILTERS = [['all', 'All'], ['missing', 'Missing'], ['finished', 'Finished'], ['new', 'New since I last looked']];

let A = null;            // the list of pictures and groups (/api/assets)
let S = null;            // where everything stands (/api/state)
let stateText = '';
let view = { group: '', filter: 'all', open: '', list: [] };
let detail = null;       // the open picture in full (/api/asset)
let detailRow = '';      // its row of the state when the detail was read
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
  if (said.message && !(quiet && said.ok)) toast(said.message, !said.ok);
  await tick(true);
  return said;
}

function toast(text, bad) {
  const t = $('#toast');
  t.textContent = text;
  t.className = 'toast' + (bad ? ' bad' : '');
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, bad ? 12000 : 6000);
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
const rowText = id => JSON.stringify([S.assets[id] || null, S.data]);

function tally(ids) {
  const t = { all: ids.length, finished: 0, missing: 0, waiting: 0, noprompt: 0, fresh: 0 };
  for (const id of ids) {
    const r = rowOf(id);
    if (r.s === 'finished') { t.finished++; if (r.n) t.fresh++; }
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

function countsLine(t) {
  const parts = [count(t.finished, 'finished', 'finished'), t.missing + ' missing'];
  if (t.waiting) parts.push(t.waiting + ' waiting');
  if (t.noprompt) parts.push(t.noprompt + ' with no prompt yet');
  return `${count(t.all, 'picture', 'pictures')}: ${parts.join(', ')}.`;
}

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
  if (c.state === 'ready') {
    html += `<div class="say"><span class="dot good"></span><span>ComfyUI is ready to paint.</span></div>
      <div class="quiet">It answers at ${esc(c.address)}${about ? ' (' + about + ')' : ''}. The model ${esc(c.model)} and the LoRA ${esc(c.lora)} are there.</div>`;
  } else if (c.state === 'notready') {
    html += `<div class="say"><span class="dot warn"></span><span>ComfyUI answers, but it cannot paint the pictures yet.</span></div>
      <div class="quiet">It answers at ${esc(c.address)}${about ? ' (' + about + ')' : ''}. What is not there:</div>
      <ul>${c.problems.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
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
  let say, dot = '';
  if (running.length) { say = `ComfyUI is painting: ${esc(running[0].name)}.`; dot = 'busy'; }
  else if (inLine && c.state === 'ready') { say = l.others ? 'ComfyUI is busy with other work.' : 'ComfyUI is about to paint.'; dot = 'busy'; }
  else if (inLine) { say = 'The pictures wait until ComfyUI is ready.'; dot = 'warn'; }
  else say = 'Nothing is being painted.';

  const notes = [];
  const behind = inLine - (running.some(h => !h.quiet) ? 1 : 0);
  if (inLine && running.length && behind > 0) notes.push(`${count(behind, 'picture waits', 'pictures wait')} behind it.`);
  else if (inLine && !running.length) notes.push(`${count(inLine, 'picture waits', 'pictures wait')} in the line.`);
  if (l.left && inLine && c.state === 'ready') notes.push(`Time left: ${timeLeft(l.left)}, at ${secs(l.average)} a picture.`);
  else if (!inLine && l.average) notes.push(`A picture took ${secs(l.average)} on average.`);
  if (l.others && running.length === 0 && inLine) notes.push('That work did not come from this program. The pictures wait behind it.');
  const slow = l.handed.find(h => h.slow);
  if (slow) notes.push(`${esc(slow.name)} takes far longer than usual. Look at ComfyUI's own window.`);
  if (running.some(h => h.quiet)) notes.push('Painting was stopped. ComfyUI finishes the picture it had begun, and it is kept.');

  const html = `<h3>Painting</h3>
    <div class="say">${dot ? `<span class="dot ${dot}"></span>` : ''}<span>${say}</span></div>
    <div class="quiet">${notes.join(' ') || 'Press the button to have every missing picture painted, one after the other.'}</div>
    <div class="row">
      <button class="btn main" type="button" data-act="paintAll" ${all.missing ? '' : 'disabled'}>Paint everything that is missing${all.missing ? ' (' + all.missing + ')' : ''}</button>
      <button class="btn" type="button" data-act="stop" ${inLine ? '' : 'disabled'}>Stop painting</button>
    </div>
    <div class="total">${bar(all)}<span>${all.finished} of ${all.all} pictures are finished</span></div>`;
  put($('#paint'), html);
}

function drawBands() {
  let html = '';
  for (const p of S.problems) html += `<div class="band bad">${esc(p)}</div>`;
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
  let html = `<button class="grp all ${view.group ? '' : 'on'}" type="button" data-act="overview"><span class="gl">All pictures</span><span class="gc">${all.finished} of ${all.all}</span>${bar(all)}</button>`;
  let cards = false;
  for (const g of A.groups) {
    if (!cards && g.id.startsWith('cards-')) { cards = true; html += '<div class="gsep">Cards, by school</div>'; }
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
    if (view.filter === 'new') return r.s === 'finished' && r.n;
    return true;
  });
}

function drawWork() {
  const work = $('#work');
  const group = A.groups.find(g => g.id === view.group);
  if (!group) { drawOverview(work); return; }
  if (work.dataset.kind !== 'group') { work.innerHTML = '<div id="ghead"></div><div class="grid" id="grid"></div><div id="gnone"></div>'; work.dataset.kind = 'group'; work.__html = null; }
  const t = tally(group.ids);
  put($('#ghead'), `<div class="head"><div><h2>${esc(group.label)}</h2><div class="counts">${esc(countsLine(t))}</div></div>
      <div class="filters">${FILTERS.map(([id, label]) => `<button type="button" data-act="filter" data-id="${id}" class="${view.filter === id ? 'on' : ''}">${label}${id === 'new' && t.fresh ? ' (' + t.fresh + ')' : ''}</button>`).join('')}</div></div>
    <div class="tools"><button class="btn main" type="button" data-act="paintGroup" ${t.missing ? '' : 'disabled'}>Paint the missing ones of this group${t.missing ? ' (' + t.missing + ')' : ''}</button>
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
  const none = { all: 'This group has no pictures.', missing: 'No picture of this group is missing.', finished: 'No picture of this group is finished yet.', new: 'There is no finished picture here that you have not looked at.' }[view.filter];
  put($('#gnone'), ids.length ? '' : `<div class="empty">${none}</div>`);
}

function tileHtml(id, r, kw, kh) {
  const a = A.assets[id];
  let pic, lines = [];
  if (r.s === 'finished') {
    pic = `<img loading="lazy" alt="" src="/picture?kind=final&id=${enc(id)}&t=${r.t}">${r.n ? '<span class="badge">new</span>' : ''}`;
    if (r.slow) lines.push(['err', 'the new one takes far longer than usual']);
    else if (r.e) lines.push(['err', 'the new one could not be painted']);
    else if (r.b) lines.push(['note', 'another is on its way']);
    if (r.look) lines.push(['look', 'much was cut off: have a look']);
    else if (r.cut) lines.push(['note', r.cut]);
    if (r.whole) lines.push(['note', 'kept whole']);
    if (!lines.length) lines.push(['', 'finished']);
  } else {
    pic = `<span class="none">${STATE_WORD[r.s] || r.s}</span>`;
    lines.push(r.slow ? ['err', 'takes far longer than usual'] : r.e ? ['err', 'could not be painted'] : ['', STATE_WORD[r.s] || r.s]);
  }
  if (r.c) pic += `<span class="badge right">${r.c} to choose from</span>`;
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
      <div class="strip">${[0, 1, 2, 3, 4, 5].map(i => `<div>${some[i] ? `<img loading="lazy" alt="" src="/picture?kind=final&id=${enc(some[i])}&t=${rowOf(some[i]).t}">` : ''}</div>`).join('')}</div>
    </div>`;
  }
  put(work, html + '</div>');
}

// ------------------------------------------------------------------ one picture, open

function openAsset(id, list) {
  if (!A || !A.assets[id]) return;
  const group = A.groups.find(g => g.id === A.assets[id].group);
  if (list) view.list = list;
  else if (!view.list.includes(id)) view.list = group ? (view.group === group.id ? listed(group) : group.ids) : [id];
  if (!view.list.includes(id)) view.list = group ? group.ids : [id];
  if (group && view.group !== group.id) { view.group = group.id; view.filter = 'all'; }
  view.open = id;
  detail = null;
  dirty = false;
  detailRow = '';
  $('#viewer').hidden = false;
  $('#viewer').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  saveHash();
  draw();
  readDetail();
  if (rowOf(id).n) post('looked', { ids: [id] }).then(() => tick(true));
}

function closeViewer() {
  view.open = '';
  detail = null;
  $('#viewer').hidden = true;
  document.body.style.overflow = '';
  saveHash();
  draw();
}

function step(by) {
  const at = view.list.indexOf(view.open);
  const next = view.list[at + by];
  if (next) openAsset(next, view.list);
}

function drawViewer(first) {
  const v = $('#viewer'), d = detail;
  if (!d) return;
  if (first || !v.firstChild) {
    v.innerHTML = `<div class="vtop" id="vtop"></div><div class="vbody"><div><div id="vbig"></div><div class="acts" id="vacts"></div><div class="meta" id="vmeta"></div><div id="vswitch"></div></div>
      <div class="side"><section><h3>As the game shows it</h3><div class="shows"><div id="vshows"></div><div class="about" id="vfacts"></div></div></section>
        <section id="vprompt"></section>
        <section><h3>The whole prompt, as it is sent to ComfyUI</h3><div class="full" id="vfull"></div><div class="problem" id="vproblem"></div></section></div></div>`;
    for (const el of v.querySelectorAll('[id]')) el.__html = null;
  }
  const r = rowOf(d.id), at = view.list.indexOf(d.id), group = A.groups.find(g => g.id === d.group);
  put($('#vtop'), `<button class="btn" type="button" data-act="close">Back to ${esc(group ? group.label : 'the pictures')}</button>
    <div class="grow"><h2>${esc(d.name)}</h2></div><span class="kind">${esc(d.classLabel)}</span>
    <button class="btn" type="button" data-act="prev" ${at > 0 ? '' : 'disabled'} title="Left arrow key">&#8592; Before</button>
    <span class="pos">${at + 1} of ${view.list.length}</span>
    <button class="btn" type="button" data-act="next" ${at < view.list.length - 1 ? '' : 'disabled'} title="Right arrow key">Next &#8594;</button>`);

  const f = d.final, [pw, ph] = d.paint || [1, 1], [kw, kh] = d.keep || [1, 1];
  const finalSrc = f ? `/picture?kind=final&id=${enc(d.id)}&t=${f.t}` : '';
  const mine = d.jobs.filter(j => !j.candidate), waitingNow = mine.some(j => j.state === 'waiting'), paintingNow = mine.some(j => j.state === 'painting');

  // the picture, large; with others to choose from, they stand beside it
  const cjobs = d.jobs.filter(j => j.candidate), comparing = d.candidates.length + cjobs.length > 0;
  let now;
  if (f && f.hasOriginal && f.original && f.kept) {
    const [ow, oh] = f.original, [x, y, w, h] = f.kept, pc = (n, of) => (100 * n / of).toFixed(3) + '%';
    const cutAway = x > 0 || y > 0 || w < ow || h < oh, src = `/picture?kind=original&id=${enc(d.id)}&t=${f.t}`;
    now = `<div class="frame" style="--w:${ow};--h:${oh}" data-act="zoom" data-src="${src}" title="Click to see it as large as it was painted"><img alt="" src="${src}">
      ${cutAway ? `<div class="off" style="left:0;top:0;width:${pc(x, ow)};height:100%"></div><div class="off" style="right:0;top:0;width:${pc(ow - x - w, ow)};height:100%"></div>
        <div class="off" style="left:${pc(x, ow)};top:0;width:${pc(w, ow)};height:${pc(y, oh)}"></div><div class="off" style="left:${pc(x, ow)};bottom:0;width:${pc(w, ow)};height:${pc(oh - y - h, oh)}"></div>
        <div class="keepbox" style="left:${pc(x, ow)};top:${pc(y, oh)};width:${pc(w, ow)};height:${pc(h, oh)}"></div>` : ''}</div>`;
  } else if (f) {
    now = `<div class="frame" style="--w:${f.w};--h:${f.h}" data-act="zoom" data-src="${finalSrc}"><img alt="" src="${finalSrc}"></div>`;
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
    big = `<div class="compare ${pw / ph > 1.6 ? 'wide' : ''}"><div class="cell now"><div class="cp">${now}</div>
      <div class="cb"><span class="t">${f ? 'The picture of the game now' : 'The game has no picture of it yet'}</span></div></div>`;
    for (const c of d.candidates) {
      const src = `/picture?kind=candidate&id=${enc(d.id)}&seed=${c.seed}`;
      big += `<div class="cell"><div class="cp"><div class="frame" style="--w:${pw};--h:${ph}" data-act="zoom" data-src="${src}" title="Click to see it as large as it was painted"><img alt="" src="${src}"></div></div>
        <div class="cb"><button class="btn main small" type="button" data-act="use" data-seed="${c.seed}">Use this one</button>
        <button class="btn small" type="button" data-act="removeCand" data-seed="${c.seed}">Remove</button><span class="seed">seed ${c.seed}</span></div></div>`;
    }
    for (const j of cjobs) big += `<div class="cell"><div class="cp"><div class="frame wait ${j.state === 'painting' ? 'painting' : ''}" style="--w:${pw};--h:${ph}">${j.state === 'painting' ? 'being painted' : 'waiting'}</div></div>
      <div class="cb"><span class="seed">seed ${j.seed}</span></div></div>`;
    big += `</div><div class="quiet comparenote">${f ? '"Use this one" makes that picture the picture of the game. The one it replaces is then kept here to choose from.' : '"Use this one" makes that picture the picture of the game.'} The pictures to choose from stay on this computer.</div>`;
  }
  put($('#vbig'), big);

  // the buttons
  const cannot = d.problem ? 'disabled' : '';
  let acts;
  if (f) {
    acts = `<button class="btn main" type="button" data-act="repaint" ${cannot}>Delete and paint again</button>
      <button class="btn" type="button" data-act="more" ${cannot}>Paint two more to choose from</button>
      <button class="btn danger" type="button" data-act="delete">Delete</button>`;
  } else {
    acts = `<button class="btn main" type="button" data-act="paint" ${cannot || (mine.length ? 'disabled' : '')}>Paint</button>
      <button class="btn" type="button" data-act="more" ${cannot}>Paint two more to choose from</button>`;
  }
  put($('#vacts'), acts);

  // what is known about it
  let meta = '';
  if (d.error) meta += `<span class="err">${esc(d.error)}</span>`;
  if (f) {
    let told = 'Painted';
    if (f.painted) told += ' on ' + when(f.painted);
    if (f.seed != null) told += ' with seed ' + f.seed;
    if (f.original) told += `, at ${f.original[0]} by ${f.original[1]}`;
    meta += esc(`${told}. The game gets it at ${f.w} by ${f.h}.`);
    if (f.cut) meta += ` <span class="${f.look ? 'look' : ''}">${esc(f.cut[0].toUpperCase() + f.cut.slice(1))}.${f.look ? ' That is much: have a look whether it was a frame.' : ''}</span>`;
    if (f.hasOriginal && f.kept && (f.kept[2] < f.original[0] || f.kept[3] < f.original[1])) meta += ' The shaded part is not in the game\'s picture.';
    if (!f.hasOriginal) meta += ' Its painted original is not on this computer, so it is shown as the game gets it.';
    if (f.promptChanged) meta += ' The prompt has changed since this picture was painted.';
    if (mine.length) meta += ' A new one is on its way and will take its place.';
  }
  if (d.removed) meta += ` ${count(d.removed, 'earlier picture of it is', 'earlier pictures of it are')} in the removed folder.`;
  put($('#vmeta'), meta);

  put($('#vswitch'), f && f.hasOriginal ? `<label class="switch"><input type="checkbox" data-act="whole" ${f.whole ? 'checked' : ''}>
      <span><span class="t">Keep the whole picture</span><span class="d">${f.whole ? 'The search for a frame is off for this picture. Nothing is cut off.'
        : f.cut ? 'The painter added a frame, and the program cut it off. Turn this on if that was no frame.'
        : 'The program found no frame the painter added, so nothing was cut off.'}</span></span></label>` : '');

  // as the game shows it
  put($('#vshows'), (SHOWN[d.class] || [{ w: kw, h: kh, cap: `${kw} by ${kh}` }]).map(s =>
    `<div class="show"><div class="field" style="width:${s.w}px;height:${s.h}px">${f ? `<img alt="" src="${finalSrc}">` : 'placeholder'}</div><div class="cap">${s.cap}</div></div>`).join(''));

  // the prompt: drawn anew only when the designer is not in the middle of writing
  if (first || !dirty) {
    const p = d.prompt, fromFile = p.from && p.from !== 'edited';
    put($('#vprompt'), `<h3>The prompt</h3>
      <label for="pSubject"><b>Subject</b>: what is seen</label><textarea id="pSubject" rows="4" spellcheck="true">${esc(p.subject)}</textarea>
      ${d.needsSetting ? `<label for="pSetting"><b>Setting</b>: where it is</label><textarea id="pSetting" rows="3" spellcheck="true">${esc(p.setting)}</textarea>` : ''}
      <label for="pMood"><b>Mood</b>: one sentence on the feeling and the light</label><textarea id="pMood" rows="2" spellcheck="true">${esc(p.mood)}</textarea>
      <div class="row" style="margin-top:12px"><button class="btn" type="button" data-act="save">Save</button>
        <button class="btn main" type="button" data-act="savePaint">Save and paint again</button></div>
      <div class="from">${p.from === 'edited' ? `This prompt was changed on this page.${d.written ? ' <button class="linkbtn" type="button" data-act="written">Put back the one that was written for it</button>' : ''}`
        : fromFile ? `Written in prompts/${esc(p.from)}.` : 'No prompt has been written for this picture yet. Write one here, or wait for it to arrive with the next sync.'}</div>`);
    showFull(d.full, d.problem);
  }

  put($('#vfacts'), factsHtml(d));
}

function showFull(full, problem) {
  put($('#vfull'), full ? esc(full) : '<span class="quiet">There is no prompt to send yet.</span>');
  put($('#vproblem'), problem ? esc(problem) : '');
}

function when(stamp) {
  const t = new Date(stamp);
  if (isNaN(t)) return stamp;
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${t.getDate()} ${months[t.getMonth()]} ${t.getFullYear()} at ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
}

function factsHtml(d) {
  const words = key => key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  const show = v => Array.isArray(v) ? v.map(show).join(', ') : v && typeof v === 'object' ? Object.entries(v).map(([k, x]) => `${words(k)}: ${show(x)}`).join('; ') : String(v);
  let html = '<dl class="facts">';
  for (const [k, v] of Object.entries(d.facts || {})) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
    html += `<dt>${esc(words(k))}</dt><dd>${esc(show(v))}</dd>`;
  }
  html += `<dt>its file</dt><dd>art/final/${esc(d.id)}.jpg</dd>`;
  return html + '</dl>';
}

function typed() {
  return { id: view.open, subject: $('#pSubject').value, setting: $('#pSetting') ? $('#pSetting').value : '', mood: $('#pMood').value };
}

async function preview() {
  const id = view.open;
  if (!id || !$('#pSubject')) return;
  const said = await post('preview', typed());
  if (view.open === id && dirty) showFull(said.full, said.problem);
}

// ------------------------------------------------------------------ where the page is, kept in the address

function saveHash() {
  const p = new URLSearchParams();
  if (view.group) p.set('g', view.group);
  if (view.filter !== 'all') p.set('f', view.filter);
  if (view.open) p.set('a', view.open);
  const hash = p.toString().replace(/%2F/g, '/');
  if (location.hash.slice(1) !== hash) history.replaceState(null, '', hash ? '#' + hash : location.pathname);
}

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  view.group = p.get('g') || '';
  view.filter = FILTERS.some(([id]) => id === p.get('f')) ? p.get('f') : 'all';
  return p.get('a') || '';
}

// ------------------------------------------------------------------ the buttons

const ACTS = {
  overview() { view.group = ''; view.filter = 'all'; if (view.open) closeViewer(); saveHash(); draw(); scrollTo(0, 0); },
  group(el) { view.group = el.dataset.id; view.filter = 'all'; view.list = []; saveHash(); draw(); scrollTo(0, 0); },
  filter(el) { view.filter = el.dataset.id; saveHash(); draw(); },
  open(el) { const g = A.groups.find(x => x.id === view.group); openAsset(el.dataset.id, g && g.ids.includes(el.dataset.id) ? listed(g) : null); },
  close: closeViewer,
  prev() { step(-1); },
  next() { step(1); },
  how() { $('#how').hidden = false; },
  closeHow() { $('#how').hidden = true; },
  check() { press('check', {}, true); },
  addr() { addrOpen = true; draw(); const i = $('#addrIn'); if (i) i.focus(); },
  addrClose() { addrOpen = false; $('#comfy').__html = null; draw(); },
  async addrSave() { const said = await press('comfy', { address: $('#addrIn').value }); if (said.ok) { addrOpen = false; $('#comfy').__html = null; draw(); } },
  paintAll() { press('paint-missing', {}); },
  paintGroup() { press('paint-missing', { group: view.group }); },
  lookedGroup() { press('looked', { group: view.group }, true); },
  stop() { press('stop', {}); },
  clear() { press('clear', {}, true); },
  paint() { press('paint', { id: view.open }); },
  repaint() { press('repaint', { id: view.open }); },
  more() { press('more', { id: view.open, count: 2 }); },
  delete() { press('delete', { id: view.open }); },
  use(el) { press('use', { id: view.open, seed: Number(el.dataset.seed) }); },
  removeCand(el) { press('remove-candidate', { id: view.open, seed: Number(el.dataset.seed) }); },
  whole(el) { press('whole', { id: view.open, whole: el.checked }); },
  async save() { const said = await press('prompt', { ...typed(), paint: false }); if (said.ok) { dirty = false; await readDetail(); } },
  async savePaint() { const said = await press('prompt', { ...typed(), paint: true }); if (said.ok) { dirty = false; await readDetail(); } },
  written() {
    const w = detail && detail.written;
    if (!w) return;
    $('#pSubject').value = w.subject; if ($('#pSetting')) $('#pSetting').value = w.setting; $('#pMood').value = w.mood;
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

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el && !el.disabled && ACTS[el.dataset.act] && el.type !== 'checkbox') { ACTS[el.dataset.act](el); return; }
  if (e.target.id === 'how') $('#how').hidden = true;
});
document.addEventListener('change', e => {
  if (e.target.matches('input[type=checkbox][data-act]')) ACTS[e.target.dataset.act](e.target);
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
    else if (!$('#how').hidden) $('#how').hidden = true;
    else if (view.open) closeViewer();
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'addrIn') { ACTS.addrSave(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.gcard')) { e.preventDefault(); ACTS.group(e.target); return; }
  if (!view.open || zoom || e.target.matches('textarea, input') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
});
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

// ------------------------------------------------------------------ the start

(async function start() {
  const open = readHash();
  await tick(true);
  if (open && A && A.assets[open]) openAsset(open);
  setInterval(tick, 1000);
})();
